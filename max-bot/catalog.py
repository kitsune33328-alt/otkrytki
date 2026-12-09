"""Read the site's full-size postcards and serve the existing MAX schedule."""
from __future__ import annotations
from dataclasses import dataclass
from datetime import date, timedelta
from hashlib import sha256
from html.parser import HTMLParser
from io import BytesIO
from contextlib import closing
from pathlib import Path
import json
import re
import sqlite3
import tempfile
import time
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

SITE = 'https://otkrytki-365.ru/'
BUCKET = '/otkrytki-kazhdiy-den-media/'
MONTHS = 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split()
WEEKDAYS = (
    'понедельник', 'вторник', 'сред[ауы]', 'четверг', 'пятниц[ауые]',
    'суббот[ауые]', 'воскресень[еяю]',
)
FORMATS = {'JPEG': '.jpg', 'PNG': '.png', 'GIF': '.gif', 'WEBP': '.png'}
DATED = re.compile(r'\b(\d{1,2}) (' + '|'.join(MONTHS) + r')\b')
ALIASES = {
    'героев отечества': (12, 9), 'конституции': (12, 12),
    'святителя николая': (12, 19), 'энергетика': (12, 22),
    'день спасателя': (12, 27), 'днем спасателя': (12, 27),
    'новым годом': (1, 1), 'рождеством христовым': (1, 7),
    'защитника отечества': (2, 23), 'днем победы': (5, 9),
    'международным женским днем': (3, 8), 'днем россии': (6, 12),
}


# The printed greeting on these site assets differs from the search title.
REVIEWED = {
    '3e2b1d14a9e747879689b00a': ('holiday', (12, 19), 'День святителя Николая'),
    '2de864df42a96a5a040a7df1': ('holiday', (12, 12), 'День Конституции России'),
    '7f2bb4cdb57e48abe7ec36a5': ('general', None, None),
    '1b3489178a02cbee7df2a5d2': ('general', None, None),
    'b60be0bc26e7f2ddac8434ae': ('general', None, None),
    'ea7436413b9ac82104592785': ('general', None, None),
    '0b4a11cd9afa5285e9b2d249': ('morning', None, None),
    '782e1ab14beb510e5b73d47a': ('morning', None, None),
    '60982ca94b6aacdbe62027ba': ('morning', None, None),
    '768515343abc67c6a97c73ae': ('morning', None, None),
    '5c772488fd9d201504185df1': ('birthday', None, None),
}


@dataclass(frozen=True)
class Card:
    asset_id: str
    url: str
    title: str
    category: str
    holiday: tuple | None
    weekday: int | None = None


def normalize(text):
    return ' '.join(text.casefold().replace('ё', 'е').split())


def object_path(url):
    parsed = urlsplit(url)
    if (parsed.scheme != 'https' or parsed.netloc != 'storage.yandexcloud.net'
            or not re.fullmatch(re.escape(BUCKET) +
                                r'(?:originals|postcards)/[a-zA-Z0-9_-]+\.(?:jpe?g|png|webp|gif)',
                                parsed.path, re.I)):
        return None
    return parsed.path


class Articles(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cards = {}
        self.title = ''
        self.asset = ''
        self.url = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'article':
            self.title = attrs.get('data-search') or ''
            self.asset = attrs.get('data-runway') or ''
            self.url = None
        elif tag == 'a' and self.title and 'media-open' in (attrs.get('class') or '').split():
            url = attrs.get('href') or ''
            path = object_path(url)
            if path:
                self.url = 'https://storage.yandexcloud.net' + path

    def handle_endtag(self, tag):
        if tag != 'article' or not self.url or not self.title:
            return
        name = normalize(self.title)
        dated = DATED.search(name)
        holiday = None
        if dated:
            month = MONTHS.index(dated[2]) + 1
            try:
                holiday = (month, date(2000, month, int(dated[1])).day)
            except ValueError:
                return
        if holiday is None:
            holiday = next((when for alias, when in ALIASES.items() if alias in name), None)
        category = 'general'
        for kind, pattern in (
            ('birthday', r'рождени|юбиле'),
            ('holiday', r'праздни|\bс днем |рождеств|нов[ыо][мг] ?год|маслениц|пасх|день (?:матери|семьи|учителя|знаний)'),
            ('night', r'ноч[иь]|снов|сны'),
            ('evening', r'вечер'),
            ('morning', r'утр[оаеи]|рассвет|утренн'),
            ('day', r'хорошего дня|добрый день|пожелани|настроени'),
        ):
            if re.search(pattern, name):
                category = kind
                break
        asset_id = self.asset or Path(urlsplit(self.url).path).stem
        if holiday:
            category = 'holiday'
        elif re.match(r'^(?:ностальги|открытка · (?:авторский сюжет|поздравление|новый вариант))', name):
            category = 'unverified'
        category, holiday, reviewed_title = REVIEWED.get(asset_id, (category, holiday, None))
        weekdays = [day for day, word in enumerate(WEEKDAYS) if re.search(r'\b' + word + r'\b', name)]
        if len(weekdays) > 1 and not holiday:
            category = 'unverified'
        weekday = weekdays[0] if len(weekdays) == 1 and not holiday else None
        self.cards.setdefault(asset_id, Card(asset_id, self.url, reviewed_title or self.title, category, holiday, weekday))
        self.url = None


def parse(html):
    parser = Articles()
    parser.feed(html)
    parser.close()
    if len(parser.cards) < 15:
        raise ValueError('Каталог содержит меньше 15 открыток')
    return tuple(parser.cards.values())


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def download(url, limit):
    request = Request(url, headers={'User-Agent': 'MAX-Postcard-Catalog/1'})
    with build_opener(NoRedirect()).open(request, timeout=15) as response:
        content = response.read(limit + 1)
    if not content or len(content) > limit:
        raise ValueError('Размер файла вне допустимых пределов')
    return content


def load_catalog():
    return parse(download(SITE, 4 * 1024 * 1024).decode('utf-8'))


def media(card, folder):
    from PIL import Image

    raw = download(card.url, 20 * 1024 * 1024)
    with Image.open(BytesIO(raw)) as image:
        suffix = FORMATS.get(image.format)
        if not suffix or image.width * image.height > 24_000_000:
            raise ValueError('Неподдерживаемый размер или формат открытки')
        image.verify()
    digest = sha256(raw).hexdigest()
    # The source content and the file actually sent can have different hashes for WebP.
    if suffix == '.png' and raw.startswith(b'RIFF'):
        with Image.open(BytesIO(raw)) as image, BytesIO() as buffer:
            image.save(buffer, format='PNG')
            raw = buffer.getvalue()
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    path = folder / (digest + suffix)
    if not path.is_file() or path.read_bytes() != raw:
        with tempfile.NamedTemporaryFile(dir=folder, delete=False) as output:
            temp = Path(output.name)
            try:
                output.write(raw)
                output.close()
                temp.replace(path)
            finally:
                temp.unlink(missing_ok=True)
    return path, digest, sha256(raw).hexdigest()


def preferences(card, kind, day, occasion=''):
    if card.holiday:
        return 0 if kind == 'holiday' and card.holiday == (day.month, day.day) else None
    if card.category in ('holiday', 'unverified'):
        return None
    if card.weekday is not None:
        return 0 if kind == 'day' and card.weekday == day.weekday() else None
    if card.category == kind:
        return 1
    if card.category in ('general', 'day'):
        return 3
    return None


def backup_state(database):
    target = database.with_name('before-site-catalog.sqlite3')
    if target.exists():
        return
    with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as tmp:
        temporary = Path(tmp.name)
    try:
        with closing(sqlite3.connect(database.as_uri() + '?mode=ro', uri=True)) as src:
            with closing(sqlite3.connect(temporary)) as dst:
                src.backup(dst)
                if dst.execute('PRAGMA quick_check').fetchone()[0] != 'ok':
                    raise RuntimeError('Ошибка проверки резервной копии SQLite')
        temporary.replace(target)
    finally:
        temporary.unlink(missing_ok=True)


class Publisher:
    def __init__(self, bot, cards, folder):
        self.bot = bot
        self.cards = cards
        self.folder = folder / 'catalog'
        self.refresh_at = time.monotonic() + 900
        self.previous_command = bot.command
        self.original_plan = bot.economy_plan

    def entries(self, db, day):
        name = 'economy_slots_' + day.isoformat()
        saved = self.bot.get_setting(db, name)
        calendar = self.bot.economy_calendar(db, day)
        for card in self.cards:
            if card.holiday == (day.month, day.day) and DATED.match(normalize(card.title)):
                calendar.setdefault(day.isoformat(), card.title.split('·', 1)[-1].strip())
        plan = self.original_plan(day, calendar)
        rows = json.loads(saved) if saved else plan
        if len(rows) == 12:
            extra = [row for row in plan if row[1] == 'holiday']
            if not extra:
                extra = [('08:00', 'day', self.bot._ECONOMY_WORDS['day'][i], i, '') for i in range(3)]
            rows = list(rows) + extra  # keep legacy job slot identifiers
            if not saved:
                rows.sort(key=lambda row: row[0])
        if len(rows) != 15:
            raise RuntimeError(f'Неожиданное число слотов: {len(rows)}')
        with db:
            self.bot.set_setting(db, name, json.dumps(rows, ensure_ascii=False))
        return rows

    def schema(self, db):
        db.execute("""
            CREATE TABLE IF NOT EXISTS catalog_cards (
                asset_id TEXT PRIMARY KEY, source_digest TEXT NOT NULL UNIQUE,
                day TEXT NOT NULL, slot INTEGER NOT NULL, UNIQUE(day, slot)
            )
        """)

    def migrate(self, db, day):
        self.schema(db)
        if self.bot.get_setting(db, 'site_catalog_version') == '1':
            return
        with db:
            db.execute("""
                UPDATE jobs SET status='queued',image=NULL,caption=NULL,digest=NULL,attempts=0,next_at=0
                  WHERE day>=? AND status IN ('ready','queued','budget','failed')
            """, (day.isoformat(),))
            db.execute("DELETE FROM settings WHERE name LIKE 'tomorrow_complete_%' AND name>=?",
                       ('tomorrow_complete_' + day.isoformat(),))
            self.bot.set_setting(db, 'site_catalog_version', '1')

    def audit_dates(self, db):
        cards = {card.asset_id: card for card in self.cards}
        sent = db.execute("""
            SELECT c.day,c.asset_id FROM catalog_cards c JOIN jobs j USING(day,slot)
              WHERE j.status='sent' ORDER BY c.day,c.slot
        """).fetchall()
        checked = 0
        mismatches = 0
        for row in sent:
            card = cards.get(row['asset_id'])
            if card is None:
                continue
            checked += 1
            day = date.fromisoformat(row['day'])
            if card.holiday and card.holiday != (day.month, day.day):
                mismatches += 1
                month, number = card.holiday
                print(f'CATALOG DATE MISMATCH: sent {day.isoformat()}, '
                      f'expected {number:02d}.{month:02d}, {card.title}', flush=True)
            elif card.weekday is not None and card.weekday != day.weekday():
                mismatches += 1
                print(f'CATALOG WEEKDAY MISMATCH: sent {day.isoformat()}, {card.title}', flush=True)
        print(f'CATALOG DATE AUDIT: {checked}/{len(sent)} identified, {mismatches} wrong dates', flush=True)

    def refresh(self):
        if time.monotonic() < self.refresh_at:
            return
        self.refresh_at = time.monotonic() + 60
        try:
            self.cards = load_catalog()
        except (OSError, ValueError) as error:
            print(f'Каталог временно недоступен: {type(error).__name__}', flush=True)
        else:
            self.refresh_at = time.monotonic() + 900
            print(f'Каталог синхронизирован: {len(self.cards)} открыток', flush=True)

    def enqueue(self, db, now):
        self.schema(db)
        day = now.date()
        rows = self.entries(db, day)
        with db:
            self.bot.set_setting(db, 'schedule', ','.join(sorted(row[0] for row in rows)))
            self.bot.set_setting(db, 'count', len(rows))
            db.execute("UPDATE jobs SET status='expired' WHERE day<? AND status IN ('queued','ready')",
                       (day.isoformat(),))
            db.execute("""
                DELETE FROM catalog_cards WHERE EXISTS (
                    SELECT 1 FROM jobs j WHERE j.day=catalog_cards.day
                      AND j.slot=catalog_cards.slot AND j.status='expired')
            """)
        self.insert_jobs(db, day, rows, now.strftime('%H:%M'))

    def insert_jobs(self, db, day, rows, cutoff):
        with db:
            for slot, (at, _, head, _, _) in enumerate(rows):
                if at <= cutoff:
                    db.execute('INSERT OR IGNORE INTO jobs(day,slot,topic,style) VALUES (?,?,?,?)',
                               (day.isoformat(), slot, head, next(iter(self.bot.STYLES))))

    def prepare(self, db, day, rows, job):
        slot = job['slot']
        _, kind, head, variant, occasion = rows[slot]
        known = db.execute('SELECT asset_id FROM catalog_cards WHERE day=? AND slot=?',
                           (job['day'], slot)).fetchone()
        assigned = next((card for card in self.cards if known and card.asset_id == known['asset_id']), None)
        if assigned and preferences(assigned, kind, day, occasion) is not None:
            if job['image'] and Path(job['image']).is_file():
                if sha256(Path(job['image']).read_bytes()).hexdigest() == job['digest']:
                    return job
        with db:
            db.execute('DELETE FROM catalog_cards WHERE day=? AND slot=?', (job['day'], slot))
        used = {row[0] for row in db.execute('SELECT asset_id FROM catalog_cards')}
        candidates = []
        for card in self.cards:
            rank = preferences(card, kind, day, occasion)
            if card.asset_id not in used and rank is not None:
                candidates.append((rank, card.asset_id, card))
        candidates.sort()
        broken = 0
        for _, _, card in candidates:
            try:
                path, source_hash, digest = media(card, self.folder)
            except (OSError, ValueError, SyntaxError):
                broken += 1
                if broken >= 3:
                    break
                continue
            with db:
                old = db.execute("""
                    SELECT 1 FROM jobs WHERE status IN ('sent','sending','uncertain') AND digest=?
                """, (digest,)).fetchone()
                if old:
                    continue
                result = db.execute('INSERT OR IGNORE INTO catalog_cards VALUES (?,?,?,?)',
                                    (card.asset_id, source_hash, job['day'], slot))
                if result.rowcount != 1:
                    continue
                caption = self.bot.card_caption(day, kind, head, variant, occasion)
                db.execute("""
                    UPDATE jobs SET status='ready',image=?,caption=?,digest=?
                      WHERE day=? AND slot=?
                """, (str(path), caption, digest, job['day'], slot))
            return db.execute('SELECT * FROM jobs WHERE day=? AND slot=?', (job['day'], slot)).fetchone()
        return None

    def run(self, db, now, token, key, folder):
        self.refresh()
        day = now.date()
        rows = self.entries(db, day)
        cutoff = now.strftime('%H:%M')
        jobs = db.execute("""
            SELECT * FROM jobs WHERE day=? AND status IN ('queued','ready','failed','budget') AND next_at<=?
            ORDER BY slot
        """, (day.isoformat(), time.time())).fetchall()
        for job in sorted(jobs, key=lambda item: rows[item['slot']][0] if item['slot'] < len(rows) else '99:99'):
            if job['slot'] >= len(rows) or rows[job['slot']][0] > cutoff:
                continue
            self.send(db, day, rows, job, token)
            return
        if cutoff >= '19:00':
            self.insert_jobs(db, day, rows, '23:59')
            if not self.prepare_next(db, day, rows):
                self.prepare_tomorrow(db, day + timedelta(days=1))

    def send(self, db, day, rows, job, token):
        try:
            ready = self.prepare(db, day, rows, job)
            if ready is None:
                kind = rows[job['slot']][1]
                print(f'Нет доступной открытки для слота {job["slot"] + 1} ({kind})', flush=True)
                self.bot.update_job(db, job, 'queued', next_at=time.time() + 900)
                return
            job = ready

            def before_send():
                if self.bot.datetime.now(self.bot.MOSCOW).date() != day:
                    raise ValueError('День публикации закончился')
                self.bot.update_job(db, job, 'sending')

            self.bot.publish(Path(job['image']), job['caption'], token, before_send=before_send)
            self.bot.update_job(db, job, 'sent')
            asset = db.execute('SELECT asset_id FROM catalog_cards WHERE day=? AND slot=?',
                               (job['day'], job['slot'])).fetchone()
            print(f'CATALOG SENT {day.isoformat()} slot={job["slot"] + 1} asset={asset[0]}', flush=True)
        except self.bot.UncertainSend:
            self.bot.update_job(db, job, 'uncertain')
            print('MAX не подтвердил отправку. Повтор отключён.', flush=True)
        except (RuntimeError, OSError, ValueError, TypeError, AttributeError, KeyError, IndexError) as error:
            attempts = job['attempts'] + 1
            self.bot.update_job(db, job, 'ready' if job['image'] else 'queued', attempts=attempts,
                                next_at=time.time() + min(1800, 60 * 2 ** min(attempts, 5)))
            print(f'Сбой публикации слота {job["slot"] + 1}: {type(error).__name__}', flush=True)

    def prepare_tomorrow(self, db, day):
        rows = self.entries(db, day)
        self.insert_jobs(db, day, rows, '23:59')
        if not self.prepare_next(db, day, rows):
            ready = db.execute("""
                SELECT count(*) FROM catalog_cards c JOIN jobs j USING(day, slot)
                  WHERE c.day=? AND j.status='ready'
            """, (day.isoformat(),)).fetchone()[0]
            if ready == len(rows):
                with db:
                    self.bot.set_setting(db, 'tomorrow_complete_' + day.isoformat(), '1')

    def prepare_next(self, db, day, rows):
        for job in db.execute("""
            SELECT j.* FROM jobs j LEFT JOIN catalog_cards c USING(day, slot)
              WHERE j.day=? AND j.status IN ('ready','queued') AND j.next_at<=?
                AND c.asset_id IS NULL ORDER BY j.slot
        """, (day.isoformat(), time.time())).fetchall():
            if job['slot'] >= len(rows):
                continue
            if not self.prepare(db, day, rows, job):
                self.bot.update_job(db, job, 'queued', next_at=time.time() + 900)
            return True
        return False

    def command(self, db, text, paid, *, voice=False):
        name = normalize(text).strip(' /.!?')
        if name in ('статус', 'status'):
            used = db.execute("SELECT count(*) FROM catalog_cards").fetchone()[0] if db.execute(
                "SELECT 1 FROM sqlite_master WHERE name='catalog_cards'").fetchone() else 0
            mode = 'включена' if self.bot.get_setting(db, 'active') == '1' else 'на паузе'
            return (f'Автопубликация {mode}. МСК: 05:30×3, 08:00×3, 11:00×2, 14:00×2, '
                    f'17:00×2, 21:00×3. В каталоге {len(self.cards)} открыток, занято {used}.')
        if name in ('план', 'plan', 'завтра', 'tomorrow'):
            today = self.bot.datetime.now(self.bot.MOSCOW).date()
            days = (today + timedelta(days=1),) if name in ('завтра', 'tomorrow') else (today, today + timedelta(days=1))
            return '\n'.join(f'{day:%d.%m}, МСК\n' + '\n'.join(f'{at} — {head}' for at, _, head, _, _ in sorted(self.entries(db, day)))
                             for day in days)
        if name.split(' ')[0] in ('время', 'расписание', 'schedule', 'количество', 'count'):
            return 'В расписании 15 открыток. Точное время: /план.'
        return self.previous_command(db, text, paid, voice=voice)

    def install(self):
        self.bot.enqueue_due = self.enqueue
        self.bot.run_job = self.run
        self.bot.tomorrow_entries = self.entries
        self.bot.command = self.command
