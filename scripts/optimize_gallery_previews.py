#!/usr/bin/env python3
"""Build smaller gallery and editor previews from existing public media.

Original URLs, download links, canonical tags, and the image sitemap are
deliberately preserved. All derived files live in the GitHub Pages repo.
"""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from html import unescape, escape
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit, unquote
from urllib.request import Request, urlopen
import argparse
import json
import re
import time

from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = 40_000_000
BUCKET = "/otkrytki-kazhdiy-den-media/"
ROOT_HOST = "otkrytki-365.ru"
CLOUD_HOST = "storage.yandexcloud.net"
VALID_EXTS = (".webp", ".png", ".jpg", ".jpeg")
MAX_BYTES = 12 * 1024 * 1024
IMG = re.compile(r"<img\b[^>]*>", re.I)
SRC = re.compile(r'(?<![\w-])src="([^"]+)"', re.I)
DIMS = re.compile(r'\s(?:width|height)="\d+"', re.I)
SRCSET = re.compile(r'(?<![\w-])srcset="', re.I)
SIZES = re.compile(r'(?<![\w-])sizes="[^"]*"', re.I)


def normalized(raw):
    url = urlsplit(unescape(raw))
    if url.scheme not in ("", "https") or url.query or url.fragment:
        return None
    path = unquote(url.path).lstrip("/")
    if not path.lower().endswith(VALID_EXTS) or ".." in Path(path).parts:
        return None
    if url.netloc in ("", ROOT_HOST):
        if path.startswith(("images/", "constructor-backgrounds/")):
            return ("local", path)
    if (url.netloc == CLOUD_HOST and url.path.startswith(BUCKET)
            and path[len(BUCKET.lstrip("/")):].startswith(("images/", "originals/"))):
        return ("cloud", url.geturl())
    return None


def get_bytes(key, allow_cloud):
    kind, path = key
    if kind == "local":
        p = Path(path)
        if p.stat().st_size > MAX_BYTES:
            raise ValueError("source exceeds safety cap")
        return p.read_bytes()
    if not allow_cloud:
        raise ValueError("cloud disabled for test")
    for i in range(3):
        try:
            req = Request(path, headers={"User-Agent": "Otkrytki365-PreviewMaintenance/1.0", "Accept": "image/*"})
            with urlopen(req, timeout=15) as response:
                if urlsplit(response.geturl()).netloc != CLOUD_HOST:
                    raise ValueError("unexpected redirect host")
                data = response.read(MAX_BYTES + 1)
            if not data or len(data) > MAX_BYTES:
                raise ValueError("source exceeds safety cap or is empty")
            return data
        except (OSError, ValueError):
            if i == 2:
                raise
            time.sleep(1 + i)


def encode(image, width, target, quality):
    im = image.copy()
    if im.width > width:
        im.thumbnail((width, 10000), Image.Resampling.LANCZOS)
    target.parent.mkdir(parents=True, exist_ok=True)
    # Don't overwrite or truncate an existing preview while a build is in progress.
    tmp = target.with_suffix(".tmp")
    im.save(tmp, format="WEBP", quality=quality, method=4)
    tmp.replace(target)
    return im.width, target.stat().st_size


def build(key, allow_cloud):
    try:
        data = get_bytes(key, allow_cloud)
        with Image.open(BytesIO(data)) as source:
            if getattr(source, "is_animated", False):
                return key, None, "animated"
            im = ImageOps.exif_transpose(source).convert("RGB")
        w, h = im.size
        if w < 120 or h < 120:
            return key, None, "tiny"
        path = key[1]
        stem = re.sub(r'[^a-zA-Z0-9_-]', '-', Path(urlsplit(path).path).stem)[:75]
        # Digest includes image bytes, so replacing an original can't serve a stale preview.
        digest = sha256(data + b"\0" + key[1].encode()).hexdigest()[:12]
        items = {}
        previews = []
        for wanted,q in [(360,82), (600,86)]:
            width = min(w, wanted)
            if width in items:
                continue
            target = Path("images/seo-previews") / f"{stem}-{digest}-{width}.webp"
            if key[0] == "local" and width == w:
                # The source is already the right size; don't re-encode a same-size local file.
                items[width] = ("/" + path, len(data))
                continue
            ow, n = encode(im, width, target, q)
            if key[0] == "local" and n >= len(data):
                target.unlink(missing_ok=True)
                continue
            assert ow == width
            items[width] = ("/" + target.as_posix(), n)
            previews.append(target.as_posix())
        if not items or not previews:
            return key, None, "already small"
        return key, {"width": w, "height": h, "source_bytes": len(data),
                     "items": sorted((width, path, size) for width,(path,size) in items.items()),
                     "previews": previews}, None
    except Exception as e:
        return key, None, type(e).__name__ + ": " + str(e)[:160]


def sizes_for(p, tag):
    if p.name == "index.html":
        if "Живая открытка с птичкой" in tag:
            return "(max-width: 700px) 48vw, 285px"
        return "(max-width: 700px) 48vw, (max-width: 1200px) 24vw, 285px"
    if p.name in {"fony-dlya-otkrytok.html","s-nastupayushchim-novym-godom.html",
                  "zimnie-otkrytki-retro.html","dobroe-zimnee-utro.html","pravoslavnye-otkrytki.html"}:
        return "(max-width: 650px) 48vw, (max-width: 1160px) 32vw, 360px"
    return "(max-width: 700px) 48vw, (max-width: 1200px) 24vw, 285px"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--local-only", action="store_true")
    args = ap.parse_args()
    pages = sorted(Path(".").glob("*.html"))
    keys = set()
    texts = {}
    for p in pages:
        s = p.read_text()
        texts[p] = s
        for tag in IMG.findall(s):
            if SRCSET.search(tag):
                continue
            m = SRC.search(tag)
            if m:
                key = normalized(m[1])
                if key and not (args.local_only and key[0] == "cloud"):
                    keys.add(key)
    print("Unique candidate sources:", len(keys), flush=True)
    results = {}
    failures = []
    with ThreadPoolExecutor(max_workers=5) as pool:
        for key, data, err in pool.map(lambda k: build(k, not args.local_only), sorted(keys)):
            if data:
                results[key] = data
            elif err not in ("animated","tiny","already small"):
                failures.append({"source": key[1], "reason": err})
    count=0
    changed=[]
    for p,s in texts.items():
        def patch(m):
            nonlocal count
            tag=m[0]
            if SRCSET.search(tag):
                return tag
            a=SRC.search(tag)
            if not a:
                return tag
            key=normalized(a[1])
            data=results.get(key)
            if not data:
                return tag
            candidates=", ".join(f"{url} {w}w" for w,url,n in data["items"])
            if not candidates:
                return tag
            # Add srcset while preserving the source used by the modal, image search, and fallback.
            suffix=' srcset="'+escape(candidates, quote=True)+'"'
            if not SIZES.search(tag):
                suffix+=' sizes="'+sizes_for(p,tag)+'"'
            if not re.search(r'(?<![\w-])width="\d+"',tag) and not re.search(r'(?<![\w-])height="\d+"',tag):
                suffix+=f' width="{data["width"]}" height="{data["height"]}"'
            count+=1
            return tag[:a.end()] + suffix + tag[a.end():]
        new=IMG.sub(patch,s)
        if new != s:
            p.write_text(new)
            changed.append(str(p))
    # Constructor images: only swatches get thumbnail files, the selected canvas uses the original.
    bg_count=0
    for p in sorted(Path("constructor-backgrounds").glob("*.webp")):
        with Image.open(p) as original:
            im=ImageOps.exif_transpose(original).convert("RGB")
        target=Path("constructor-backgrounds/thumbs")/p.name
        encode(im, 200, target, 82)
        bg_count+=1
    # Constructor's selected background is still loaded at its original dimensions.
    p=Path("constructor.html")
    if p.exists() and bg_count:
        s=p.read_text()
        old="thumb.src=src;thumb.alt='';"
        new="thumb.src=src.replace('constructor-backgrounds/','constructor-backgrounds/thumbs/');thumb.alt='';"
        if old in s:
            p.write_text(s.replace(old,new,1))
            if str(p) not in changed:
                changed.append(str(p))
    # Data measurable from bytes, not claimed page-speed savings.
    file_set={p for d in results.values() for p in d["previews"]}
    saved=sum(max(0,d["source_bytes"]-d["items"][0][2]) for d in results.values())
    report={"sources":len(keys),"success":len(results),"patched_img_tags":count,
            "new_thumbnail_files":len(file_set),"background_thumbnails":bg_count,
            "sum_source_minus_smallest_candidate_bytes":saved,"changed_pages":changed,
            "failed_sources":failures}
    Path("scripts/seo-preview-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps(report,ensure_ascii=False,indent=2),flush=True)
    # Verify local source references in all newly generated srcsets before any commit.
    for p in changed:
        for tag in IMG.findall(Path(p).read_text()):
            for url in re.findall(r'(/images/seo-previews/[^ ,"]+)',tag):
                if not Path(url.lstrip("/")).is_file():
                    raise RuntimeError(f"Missing generated file: {url}")


if __name__ == "__main__":
    main()
