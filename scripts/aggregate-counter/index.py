"""Count aggregate page opens and approximate entrances; never log requests."""
import os
import base64
from datetime import datetime, timedelta, timezone
import threading
import ydb

ORIGIN = 'https://otkrytki-365.ru'
MSK = timezone(timedelta(hours=3))
SOURCES = frozenset(('yandex','google','pinterest','max','vk','telegram','other','direct_unknown'))
DECLARE = '''
DECLARE $day AS Utf8;
DECLARE $entry AS Uint64;
'''
TOTALS = '''
$old = SELECT page_opens, entrances FROM daily_counts WHERE day = $day;
UPSERT INTO daily_counts (day, page_opens, entrances)
VALUES ($day, COALESCE((SELECT page_opens FROM $old), 0ul) + 1ul,
            COALESCE((SELECT entrances FROM $old), 0ul) + $entry);
'''
INCREMENT = DECLARE + TOTALS
INCREMENT_SOURCE = DECLARE + 'DECLARE $source AS Utf8;\n' + TOTALS + '''
$old_source = SELECT entrances FROM daily_sources WHERE day = $day AND source = $source;
UPSERT INTO daily_sources (day, source, entrances)
VALUES ($day, $source, COALESCE((SELECT entrances FROM $old_source), 0ul) + 1ul);
'''
_driver = _pool = None
_lock = threading.Lock()

def record(day, entry, source=None):
    global _driver, _pool
    if _pool is None:
        with _lock:
            if _pool is None:
                _driver = ydb.Driver(endpoint=os.environ['YDB_ENDPOINT'],
                    database=os.environ['YDB_DATABASE'],
                    credentials=ydb.iam.MetadataUrlCredentials())
                _driver.wait(timeout=5, fail_fast=True)
                _pool = ydb.QuerySessionPool(_driver, size=4)
    params = {
        '$day': (day, ydb.PrimitiveType.Utf8),
        '$entry': (entry, ydb.PrimitiveType.Uint64),
    }
    query = INCREMENT
    if entry and source in SOURCES:
        query = INCREMENT_SOURCE
        params['$source'] = (source, ydb.PrimitiveType.Utf8)
    _pool.execute_with_retries(query, parameters=params,
        retry_settings=ydb.RetrySettings(max_retries=2, idempotent=False))

def response(status):
    return {'statusCode':status, 'headers':{
        'Access-Control-Allow-Origin':ORIGIN,
        'Access-Control-Allow-Methods':'POST, OPTIONS',
        'Access-Control-Allow-Headers':'Content-Type',
        'Cache-Control':'no-store', 'Vary':'Origin',
    }, 'body':''}

def handler(event, context):
    headers = {str(k).lower(): str(v) for k,v in (event.get('headers') or {}).items()}
    if headers.get('origin') != ORIGIN:
        return response(403)
    if event.get('httpMethod') == 'OPTIONS':
        return response(204)
    if event.get('httpMethod') != 'POST':
        return response(400)
    body = event.get('body')
    if event.get('isBase64Encoded'):
        if not isinstance(body, str) or len(body) > 32: return response(400)
        try: body = base64.b64decode(body, validate=True).decode('ascii')
        except (ValueError, UnicodeError): return response(400)
    if not isinstance(body, str) or len(body)>24:
        return response(400)
    source = None
    if body in ('0','1'):
        entry = int(body)  # old cached clients remain fully compatible
    elif body.startswith('1:') and body[2:] in SOURCES:
        entry, source = 1, body[2:]
    else:
        return response(400)
    try:
        record(datetime.now(MSK).date().isoformat(), entry, source)
    except Exception:
        return response(503)
    return response(204)
