"""Count aggregate page opens and approximate entrances; never log requests."""
import os
import base64
from datetime import datetime, timedelta, timezone
import threading
import ydb

ORIGIN = 'https://otkrytki-365.ru'
MSK = timezone(timedelta(hours=3))
INCREMENT = '''
DECLARE $day AS Utf8;
DECLARE $entry AS Uint64;
$old = SELECT page_opens, entrances FROM daily_counts WHERE day = $day;
UPSERT INTO daily_counts (day, page_opens, entrances)
VALUES ($day, COALESCE((SELECT page_opens FROM $old), 0ul) + 1ul,
            COALESCE((SELECT entrances FROM $old), 0ul) + $entry);
'''
_driver = _pool = None
_lock = threading.Lock()

def record(day, entry):
    global _driver, _pool
    if _pool is None:
        with _lock:
            if _pool is None:
                _driver = ydb.Driver(endpoint=os.environ['YDB_ENDPOINT'],
                    database=os.environ['YDB_DATABASE'],
                    credentials=ydb.iam.MetadataUrlCredentials())
                _driver.wait(timeout=5, fail_fast=True)
                _pool = ydb.QuerySessionPool(_driver, size=4)
    _pool.execute_with_retries(INCREMENT, parameters={
        '$day': (day, ydb.PrimitiveType.Utf8),
        '$entry': (entry, ydb.PrimitiveType.Uint64),
    }, retry_settings=ydb.RetrySettings(max_retries=2, idempotent=False))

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
    body=event.get('body')
    if event.get('isBase64Encoded'):
        if not isinstance(body, str) or len(body) != 4: return response(400)
        try: body=base64.b64decode(body, validate=True).decode('ascii')
        except (ValueError, UnicodeError): return response(400)
    if event.get('httpMethod') != 'POST' or body not in ('0','1'):
        return response(400)
    try:
        record(datetime.now(MSK).date().isoformat(), int(body))
    except Exception:
        return response(503)
    return response(204)
