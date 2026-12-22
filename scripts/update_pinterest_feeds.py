#!/usr/bin/env python3
"""Publish up to 15 distinct original postcard RSS items per Moscow day."""
import argparse
import re
from collections import Counter
from datetime import datetime, timezone
from email.utils import format_datetime, parsedate_to_datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, unquote
from zoneinfo import ZoneInfo
import xml.etree.ElementTree as ET

BASE = "https://otkrytki-365.ru"
MEDIA = "http://search.yahoo.com/mrss/"
ATOM = "http://www.w3.org/2005/Atom"
SM = "http://www.sitemaps.org/schemas/sitemap/0.9"
IMG = "http://www.google.com/schemas/sitemap-image/1.1"
ET.register_namespace("media", MEDIA)
ET.register_namespace("atom", ATOM)
TARGETS = {"morning": 5, "holiday": 4, "daily": 2, "birthday": 1, "backgrounds": 3}
NOW = datetime.now(timezone.utc)
MSK = ZoneInfo("Europe/Moscow")
TODAY = NOW.astimezone(MSK).date()

class Head(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = ""
        self.in_title = False
        self.meta = {}
        self.canonical = None
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title":
            self.in_title = True
        elif tag == "meta":
            self.meta[a.get("property") or a.get("name")] = a.get("content", "")
        elif tag == "link" and a.get("rel") == "canonical":
            self.canonical = a.get("href")
    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
    def handle_data(self, data):
        if self.in_title:
            self.title += data

def shorten(s, n):
    s = " ".join(s.split())
    return s if len(s) <= n else s[:n-1].rsplit(" ", 1)[0] + "…"

def category(title, url):
    t = (title + " " + url).lower().replace("ё", "е")
    if re.search(r"дн[еям]м? рождения|день рождения|rozhdeniya|den-rozhdeniya", t):
        return "birthday"
    if re.search(r"новым годом|нового года|новый год|новогодн|наступающ|рождеств|novogod|novym-god|nastupayush|rozhdestvo", t):
        if TODAY.month == 12 or (TODAY.month == 1 and TODAY.day <= 7 and not re.search(r"наступающ|nastupayush", t)):
            return "holiday"
        return None
    if re.search(r"\d{1,2}\s+(января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)|с праздником|днем святителя|den-spasatelya|s-prazdnikom", t):
        return None
    if re.search(r"доброе утро|добрым утром|доброго.{0,25}утра|dobroe-utro|dobrym-utrom", t):
        return "morning"
    return "daily"

def allowed_image(url):
    p = urlparse(url)
    return p.scheme == "https" and (p.netloc == "otkrytki-365.ru" or (p.netloc == "storage.yandexcloud.net" and p.path.startswith("/otkrytki-kazhdiy-den-media/"))) and p.path.lower().endswith((".webp", ".jpg", ".jpeg", ".png"))

def load_candidates():
    entries = ET.parse("sitemap.xml").getroot()
    cards = []
    for node in entries.findall(f"{{{SM}}}url"):
        url = node.findtext(f"{{{SM}}}loc", "")
        if not url.startswith(BASE + "/otkrytka/") or "-live-" in url or not url.endswith(".html"):
            continue
        path = Path(unquote(urlparse(url).path).lstrip("/"))
        if not path.is_file():
            continue
        p = Head()
        p.feed(path.read_text(encoding="utf-8"))
        title = re.sub(r"\s*\|\s*Открытки 365\s*$", "", p.title).strip()
        desc = p.meta.get("description", "")
        img = p.meta.get("og:image", "")
        if not title or not desc or p.canonical != url or not allowed_image(img):
            continue
        g = category(title, url)
        if not g:
            continue
        date = node.findtext(f"{{{SM}}}lastmod", "")
        priority = int(bool(re.search(r"снегир|птиц|зимн|уют|домик|кот", (title + " " + desc).lower())))
        if TODAY.month in (12, 1, 2) and re.search(r"зим|снег|мороз|елк|ёлк|снежин|декабр|снегир|синиц|санк", (title + " " + desc).lower()):
            priority += 3
        if g == "holiday" and TODAY.month == 12 and re.search(r"наступающ|nastupayush", (title + " " + url).lower()):
            priority += 2
        cards.append((date, priority, url, img, title, desc, g))
    return sorted(cards, key=lambda card: (card[1], card[0], card[2]), reverse=True)

def load_backgrounds():
    """Only offer actual constructor backgrounds with their exact bg parameter."""
    html = Path("constructor.html").read_text(encoding="utf-8")
    labels = re.search(r"b\.setAttribute\('aria-label',\(\{(.*?)\}\[src\.split", html, re.S)
    if not labels:
        print("Constructor background labels not found; skip rather than guess.")
        return []
    cards = []
    for match in re.finditer(r"""['"]([a-zA-Z0-9_-]+\.webp)['"]\s*:\s*['"]([^'"]+)['"]""", labels.group(1)):
        filename, name = match.groups()
        path = Path("constructor-backgrounds") / filename
        if not path.is_file():
            continue
        seasonal = filename.startswith("new-year-") or bool(re.search(r"зимн|снежин", name.lower()))
        if seasonal and not (TODAY.month == 12 or (TODAY.month == 1 and TODAY.day <= 7)):
            continue
        url = BASE + "/constructor.html?bg=" + filename
        img = BASE + "/" + path.as_posix()
        title = name + " — создать открытку"
        desc = name + ". Откройте этот фон в бесплатном конструкторе, добавьте своё поздравление и скачайте открытку."
        cards.append(("9999", int(seasonal), url, img, title, desc, "backgrounds"))
    return sorted(cards, reverse=True)

def main(dry_run=False):
    trees, channels, seen, images = {}, {}, set(), set()
    used_today = 0
    for g in TARGETS:
        tree = ET.parse(f"pinterest/{g}.xml")
        channel = tree.getroot().find("channel")
        if channel is None:
            raise ValueError(f"Invalid feed {g}")
        trees[g], channels[g] = tree, channel
        for item in channel.findall("item"):
            guid = item.findtext("guid")
            media = item.findall(f"{{{MEDIA}}}content")
            if not guid or len(media) != 1:
                raise ValueError(f"Incomplete item in {g}")
            img = media[0].get("url")
            if guid in seen or img in images:
                raise ValueError("Duplicate postcard in RSS history")
            seen.add(guid)
            images.add(img)
            if parsedate_to_datetime(item.findtext("pubDate")).astimezone(MSK).date() == TODAY:
                used_today += 1
    limit = max(0, 15 - used_today)
    candidates = load_candidates() + load_backgrounds()
    chosen, counts = [], Counter()
    def take(card):
        date, priority, url, img, title, desc, g = card
        if url in seen or img in images or len(chosen) >= limit:
            return
        chosen.append(card)
        counts[g] += 1
        seen.add(url)
        images.add(img)
    targets = TARGETS if TODAY.month in (12, 1) and (TODAY.month == 12 or TODAY.day <= 7) else {"morning": 5, "holiday": 0, "daily": 3, "birthday": 4, "backgrounds": 3}
    for g, quota in targets.items():
        for card in candidates:
            if card[-1] == g and counts[g] < quota:
                take(card)
    for card in candidates:
        if card[-1] != "backgrounds":
            take(card)
    for _, _, url, img, title, desc, g in chosen:
        c = channels[g]
        i = ET.SubElement(c, "item")
        ET.SubElement(i, "title").text = shorten(title, 100)
        ET.SubElement(i, "link").text = url + ("&" if "?" in url else "?") + "utm_source=pinterest&utm_medium=organic&utm_campaign=" + g
        ET.SubElement(i, "guid", {"isPermaLink": "false"}).text = url
        ET.SubElement(i, "pubDate").text = format_datetime(NOW, usegmt=True)
        ET.SubElement(i, "description").text = shorten(desc, 800)
        suffix = urlparse(img).path.lower().rsplit(".", 1)[-1]
        ET.SubElement(i, f"{{{MEDIA}}}content", {"url": img, "medium": "image", "type": "image/jpeg" if suffix in ("jpg", "jpeg") else "image/" + suffix})
    for g, tree in trees.items():
        if not counts[g]:
            continue
        channels[g].find("lastBuildDate").text = format_datetime(NOW, usegmt=True)
        ET.indent(tree, space="  ")
        data = ET.tostring(tree.getroot(), encoding="utf-8", xml_declaration=True)
        ET.fromstring(data)
        if not dry_run:
            Path(f"pinterest/{g}.xml").write_bytes(data + b"\n")
    print(f"{'DRY RUN: ' if dry_run else ''}{len(chosen)} new pins; {dict(counts)}; {used_today} already included today")
    if len(chosen) < limit:
        print("Not enough eligible unseen postcards; no repeats published.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    main(parser.parse_args().dry_run)
