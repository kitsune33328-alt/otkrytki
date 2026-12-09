from pathlib import Path
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
from email.utils import format_datetime
import re, html, hashlib, sys, urllib.request
import xml.etree.ElementTree as ET

feed=Path("vk-feed.xml")
old=feed.read_text()
root=ET.fromstring(old)
now=datetime.now(timezone.utc)
local=now.astimezone(ZoneInfo("Europe/Moscow"))
dry="--dry-run" in sys.argv
slots=[(6,9,["dobroe-utro.html"],"Доброе утро!","Пусть утро принесёт радость, уют и улыбки! ☀️"),(11,14,["den-rozhdeniya.html","otkrytki-dochke.html","otkrytki-synu.html","otkrytki-kollege.html"],"С днём рождения!","Пусть сбываются мечты, а каждый день дарит счастье! ❤️"),(16,19,["otkrytki-dlya-blizkih.html","otkrytki-dlya-zhenshchiny.html","otkrytki-mame.html","smeshnye-kartinki.html"],"Тёплые пожелания","Подарите близким улыбку и немного тепла! 🌷"),(20,23,["dobry-vecher.html"],"Добрый вечер!","Пусть вечер будет спокойным, уютным и добрым. 🌙")]
slot=next((s for s in slots if s[0]<=local.hour<s[1]),None)
if dry: slot=slots[0]
if not slot: print("Outside publication windows; skipping"); sys.exit(0)
start,end,pages,title,description=slot
marker=f"<!-- vk-slot:{local.date()}-{start} -->"
if marker in old and not dry: sys.exit(0)
used=set(re.findall(r'/postcards/([a-f0-9-]+)\.jpg',old))
choices={}
for page in pages:
    for article in re.findall(r'<article\b[^>]*>.*?</article>',Path(page).read_text(),re.S):
        m=re.search(r'href="(https://storage\.yandexcloud\.net/otkrytki-kazhdiy-den-media/postcards/([a-f0-9-]+)\.jpg)"',article)
        if not m or m[2] in used: continue
        alt=re.search(r'alt="([^"]+)"',article)
        if not alt: continue
        caption=html.unescape(alt[1])
        if start==6 and "доброе утро" not in caption.lower(): continue
        if start==20 and "добрый вечер" not in caption.lower(): continue
        if start!=6 and "доброе утро" in caption.lower(): continue
        choices[m[2]]=(page,m[1],caption)
if not choices: print("No unused matching postcards"); sys.exit(0)
for key in sorted(choices,key=lambda k:hashlib.sha256(f"{local.date()}-{start}-{k}".encode()).hexdigest()):
    page,url,caption=choices[key]
    try:
        with urllib.request.urlopen(urllib.request.Request(url,method="HEAD"),timeout=15) as response:
            if response.headers.get_content_type()!="image/jpeg": continue
        break
    except Exception: continue
else: raise RuntimeError("No available JPEG")
esc=html.escape
title=caption.split(" · ")[0] if start in (6,11,20) else title
desc=description+" Больше открыток бесплатно на otkrytki-365.ru."
item=f'''{marker}
<item>
<title>{esc(title)}</title>
<link>https://otkrytki-365.ru/{page}</link>
<guid isPermaLink="false">otkrytki365-vk-{key}</guid>
<pubDate>{format_datetime(now,usegmt=True)}</pubDate>
<description><![CDATA[{desc}<br/><img src="{url}" alt="{esc(caption,quote=True)}"/>]]></description>
<content:encoded><![CDATA[<p>{desc}</p><p><img src="{url}" alt="{esc(caption,quote=True)}"/></p>]]></content:encoded>
<media:content url="{url}" type="image/jpeg" medium="image"/>
<media:thumbnail url="{url}"/>
</item>
'''
new=re.sub(r'<lastBuildDate>.*?</lastBuildDate>',f'<lastBuildDate>{format_datetime(now,usegmt=True)}</lastBuildDate>',old,count=1)
pos=new.index("<item>")
new=new[:pos]+item+new[pos:]
parsed=ET.fromstring(new)
guids=[x.findtext("guid") for x in parsed.findall("./channel/item")]
assert len(guids)==len(set(guids))
print("Validated:",title,key,"existing posts:",len(guids)-1)
if not dry: feed.write_text(new)
