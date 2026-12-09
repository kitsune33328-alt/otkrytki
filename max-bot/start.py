import base64
import gzip
import os
import sqlite3
from contextlib import closing
from pathlib import Path
import sys
import tempfile

import catalog
import max_bot

os.umask(0o077)
state = Path('/data/state')
if not os.path.ismount(state.parent):
    sys.exit('Persistent volume is not mounted')
state.mkdir(mode=0o700, exist_ok=True)
state.chmod(0o700)
database = state / 'bot.sqlite3'
if not database.exists():
    seed = os.environ.get('MAX_STATE_SEED')
    if not seed:
        print("Waiting for the state transfer", flush=True)
        os.execvp("sleep", ["sleep", "infinity"])
    with tempfile.NamedTemporaryFile(dir=state, delete=False) as output:
        output.write(gzip.decompress(base64.b64decode(seed, validate=True)))
        output.flush()
        os.fsync(output.fileno())
    os.replace(output.name, database)

catalog.backup_state(database)
cards = catalog.load_catalog()
with tempfile.TemporaryDirectory() as sample:
    for kind in ('morning', 'birthday', 'evening', 'night'):
        card = next(card for card in cards if card.category == kind)
        catalog.media(card, Path(sample))
print(f'MAX CATALOG READY: {len(cards)} postcards; image download verified; SQLite backup verified', flush=True)

publisher = catalog.Publisher(max_bot, cards, state / 'cards')
publisher.install()
with closing(max_bot.state_db(database)) as db:
    publisher.migrate(db, max_bot.datetime.now(max_bot.MOSCOW).date())
    publisher.audit_dates(db)
    print(max_bot.command(db, 'статус', True), flush=True)

os.environ.pop('MAX_STATE_SEED', None)
sys.argv = ['/app/max_bot.py', '--serve', '--admin', os.environ['MAX_ADMIN_ID'],
            '--paid', '--state', str(state)]
max_bot.main()
