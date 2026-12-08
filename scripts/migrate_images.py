import hashlib, io, os, re, sys
from pathlib import Path
from urllib.parse import urlparse
import boto3, requests
from botocore.config import Config
from PIL import Image, ImageOps, ImageSequence

BUCKET = "otkrytki-kazhdiy-den-media"
BASE = f"https://storage.yandexcloud.net/{BUCKET}"
ENDPOINT = "https://storage.yandexcloud.net"
URL_RE = re.compile(r'https://[^\s\"\'<>]+')
HTML_FILES = list(Path(".").glob("*.html"))
session = requests.Session()
s3 = boto3.client("s3", endpoint_url=ENDPOINT, region_name="ru-central1",
    aws_access_key_id=os.environ["AWS_ACCESS_KEY_ID"],
    aws_secret_access_key=os.environ["AWS_SECRET_ACCESS_KEY"],
    config=Config(signature_version="s3v4"))

urls = set()
for path in HTML_FILES:
    text = path.read_text(encoding="utf-8")
    for u in URL_RE.findall(text):
        clean = u.rstrip("),;")
        if clean.startswith(BASE + "/"): continue
        if re.search(r"\.(?:jpe?g|png|webp|gif)(?:\?|$)", clean, re.I):
            urls.add(clean)

if not urls:
    print("No external image URLs found; nothing to migrate.")
    sys.exit(0)

mapping = {}
failed = []
for n, url in enumerate(sorted(urls), 1):
    try:
        resp = session.get(url, timeout=60)
        resp.raise_for_status()
        raw = resp.content
        im = Image.open(io.BytesIO(raw))
        im.load()
        fmt = (im.format or "JPEG").upper()
        ext = {"JPEG":"jpg","JPG":"jpg","PNG":"png","WEBP":"webp","GIF":"gif"}.get(fmt, "jpg")
        digest = hashlib.sha256(raw).hexdigest()[:24]
        original_key = f"originals/{digest}.{ext}"
        s3.put_object(Bucket=BUCKET, Key=original_key, Body=raw,
                      ContentType=resp.headers.get("Content-Type", Image.MIME.get(fmt, "application/octet-stream")),
                      CacheControl="public, max-age=31536000, immutable")
        # Generate a mobile-friendly derivative; keep the original untouched.
        im2 = Image.open(io.BytesIO(raw))
        if getattr(im2, "is_animated", False):
            frames=[]
            for frame in ImageSequence.Iterator(im2):
                fr=frame.convert("RGBA")
                fr.thumbnail((1600,1600), Image.Resampling.LANCZOS)
                frames.append(fr)
            out=io.BytesIO()
            frames[0].save(out, format="WEBP", save_all=True, append_images=frames[1:],
                           duration=im2.info.get("duration",100), loop=im2.info.get("loop",0),
                           quality=86, method=6)
        else:
            im2=ImageOps.exif_transpose(im2)
            im2.thumbnail((1600,1600), Image.Resampling.LANCZOS)
            if im2.mode not in ("RGB","RGBA"): im2=im2.convert("RGB")
            out=io.BytesIO()
            im2.save(out, format="WEBP", quality=86, method=6)
        webp_key=f"images/{digest}.webp"
        s3.put_object(Bucket=BUCKET, Key=webp_key, Body=out.getvalue(),
                      ContentType="image/webp", CacheControl="public, max-age=31536000, immutable")
        for key in (original_key, webp_key):
            check = session.get(f"{BASE}/{key}", stream=True, timeout=30)
            check.raise_for_status()
            check.close()
        mapping[url]=(f"{BASE}/{original_key}", f"{BASE}/{webp_key}")
        print(f"Migrated image {n}/{len(urls)}")
    except Exception as e:
        failed.append((url, type(e).__name__, str(e)[:180]))
        print(f"Image {n}/{len(urls)} failed: {type(e).__name__}: {str(e)[:180]}")

if failed:
    print(f"WARNING: {len(failed)} image(s) unavailable; preserving their existing links.")

for path in HTML_FILES:
    text=path.read_text(encoding="utf-8")
    changed=False
    for old,(original,optimized) in mapping.items():
        # Display optimized WebP, but keep download/open links pointed at the full original.
        text2=text.replace(f'src="{old}"', f'src="{optimized}"')
        text2=text2.replace(f"src='{old}'", f"src='{optimized}'")
        text2=text2.replace(f'href="{old}"', f'href="{original}"')
        text2=text2.replace(f"href='{old}'", f"href='{original}'")
        if text2 != text: changed=True
        text=text2
    if changed:
        path.write_text(text, encoding="utf-8")
        print(f"Updated {path}")
print(f"SUCCESS: migrated {len(mapping)} unique originals plus optimized WebP derivatives.")
