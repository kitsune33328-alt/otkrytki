"""Read-only MAX catalog compatibility check. Run from the repository root.

The JSON contract contains existing, previously served postcard IDs and original
URLs. Intentional removals/URL changes require a reviewed update to the contract.
New visible cards are reported but are not silently approved for the contract.
"""
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "max-catalog.json"
VALID = re.compile(r"https://storage\.yandexcloud\.net/otkrytki-kazhdiy-den-media/(?:originals|postcards)/[a-zA-Z0-9_-]+\.(?:jpe?g|png|webp|gif)", re.I)
LOCAL = re.compile(r"https://otkrytki-365\.ru/images/[a-zA-Z0-9_-]+\.(?:jpe?g|png|webp|gif)", re.I)
PAGES = ("index.html", "smeshnye-kartinki.html", "den-rozhdeniya.html")


class LegacyLinks(HTMLParser):
    """Match the deployed MAX parser's direct-media lookup and identity rules."""
    def __init__(self):
        super().__init__()
        self.links = {}
        self.asset = self.title = self.url = ""
        self.conflicts = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "article":
            self.asset = a.get("data-runway") or ""
            self.title = a.get("data-search") or ""
            self.url = ""
        elif tag == "a" and "media-open" in (a.get("class") or "").split():
            href = a.get("href") or ""
            if VALID.fullmatch(href):
                self.url = href
        elif tag == "a" and "download" in (a.get("class") or "").split():
            href = a.get("href") or ""
            absolute = "https://otkrytki-365.ru" + href if href.startswith("/") else href
            if LOCAL.fullmatch(absolute) and not self.url:
                self.url = absolute
        elif tag == "img" and self.url and not self.title:
            self.title = a.get("alt") or ""

    def handle_endtag(self, tag):
        if tag == "article" and self.url and self.title:
            asset = self.asset or Path(urlsplit(self.url).path).stem
            if asset in self.links and self.links[asset] != self.url:
                self.conflicts.append(asset)
            self.links.setdefault(asset, self.url)
            self.url = ""


def main():
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    assert data["version"] == 1
    expected = data["page_links"]
    ids = [c["asset_id"] for c in data["cards"]]
    if len(set(ids)) != len(ids) or not set(PAGES).issubset(expected):
        raise SystemExit("Invalid catalog contract: duplicate ID or page missing")
    contract_ids = {key for links in expected.values() for key in links}
    if set(ids) != contract_ids:
        raise SystemExit("Invalid catalog contract: page and card IDs disagree")
    failures = []
    current_ids = set()
    for page in expected:
        parser = LegacyLinks()
        parser.feed((ROOT / page).read_text(encoding="utf-8"))
        parser.close()
        current_ids.update(parser.links)
        lost = set(expected[page]) - set(parser.links)
        changed = {k for k, u in expected[page].items() if k in parser.links and parser.links[k] != u}
        invalid = {k for k, u in expected[page].items() if not (VALID.fullmatch(u) or (LOCAL.fullmatch(u) and (ROOT / urlsplit(u).path.lstrip("/")).is_file()))}
        if lost or changed or invalid or parser.conflicts:
            failures.append((page, sorted(lost), sorted(changed), sorted(invalid), parser.conflicts))
        print(f"{page}: {len(parser.links)} readable; {len(lost)} missing; {len(changed)} changed; {len(set(parser.links)-set(expected[page]))} new")
    print(f"Unique readable IDs: {len(current_ids)}; contract: {len(ids)}")
    if failures:
        for detail in failures:
            print("ERROR [page, missing, changed, invalid, conflicting]:", detail)
        raise SystemExit(1)
    print("MAX catalog compatibility OK")


if __name__ == "__main__":
    main()
