"""Local test-only Robokassa integration, without personal data or real payments."""
from pathlib import Path
import hashlib, hmac, os, re, secrets, sqlite3, time, json
from decimal import Decimal
from urllib.parse import urlencode, parse_qs, urlsplit
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
PRICE='29.00'
DB=os.getenv('PAYMENT_DB','payments-test.sqlite3')
LOGIN='otkrytki365'
P1=os.getenv('ROBOKASSA_TEST_PASSWORD_1','')
P2=os.getenv('ROBOKASSA_TEST_PASSWORD_2','')
ALG=os.getenv('ROBOKASSA_HASH','sha256').lower()
def db():
    c=sqlite3.connect(DB,timeout=10)
    c.execute('CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT UNIQUE NOT NULL, paid INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL)')
    return c
def digest(s): return hashlib.new(ALG,s.encode()).hexdigest()
def enabled(): return bool(P1 and P2 and P1!=P2 and ALG in ('sha256','sha512','md5'))
def create_order():
    if not enabled(): return 503,{'error':'Test credentials not configured'}
    token=secrets.token_urlsafe(32)
    with db() as c:
        i=c.execute('INSERT INTO orders(token,created) VALUES(?,?)',(token,int(time.time()))).lastrowid
    url='https://auth.robokassa.ru/Merchant/Index.aspx?'+urlencode(dict(MerchantLogin=LOGIN,OutSum=PRICE,InvId=i,Description='Тестовая оплата открытки',SignatureValue=digest(f'{LOGIN}:{PRICE}:{i}:{P1}'),IsTest=1))
    return 201,dict(order=i,token=token,url=url,mode='test-only')
def verify(fields):
    if not enabled(): return 503,'Not configured'
    for k in ('InvId','OutSum','SignatureValue'):
        if len(fields.get(k,[]))!=1: return 400,'Invalid fields'
    if any(k.lower().startswith('shp_') for k in fields): return 400,'Unexpected custom fields'
    i,s,sig=(fields[k][0] for k in ('InvId','OutSum','SignatureValue'))
    if not re.fullmatch(r'[1-9][0-9]{0,9}',i) or not re.fullmatch(r'[0-9]{1,9}(?:\.[0-9]{1,6})?',s): return 400,'Invalid values'
    if not re.fullmatch(r'[a-fA-F0-9]+',sig) or not hmac.compare_digest(digest(f'{s}:{i}:{P2}'),sig.lower()): return 403,'Invalid signature'
    if Decimal(s)!=Decimal(PRICE): return 400,'Invalid amount'
    with db() as c:
        if not c.execute('SELECT id FROM orders WHERE id=?',(i,)).fetchone(): return 404,'Unknown order'
        c.execute('UPDATE orders SET paid=1 WHERE id=?',(i,))
    return 200,'OK'+i
def order_status(token):
    if not token or len(token)>100: return 404,{'error':'Not found'}
    with db() as c:
        row=c.execute('SELECT paid FROM orders WHERE token=?',(token,)).fetchone()
    return (200,dict(paid=bool(row[0]),mode='test-only')) if row else (404,{'error':'Not found'})
class Handler(BaseHTTPRequestHandler):
    def reply(self,status,data):
        is_json=isinstance(data,dict)
        b=(json.dumps(data,ensure_ascii=False) if is_json else data).encode()
        self.send_response(status); self.send_header('Content-Type',('application/json' if is_json else 'text/plain')+'; charset=utf-8')
        self.send_header('Content-Length',str(len(b))); self.send_header('Cache-Control','no-store'); self.send_header('X-Content-Type-Options','nosniff'); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        p=urlsplit(self.path).path
        if p=='/demo':
            b=Path(__file__).with_name('demo.html').read_bytes()
            self.send_response(200)
            self.send_header('Content-Type','text/html; charset=utf-8')
            self.send_header('Content-Length',str(len(b)))
            self.send_header('Cache-Control','no-store')
            self.send_header('X-Content-Type-Options','nosniff')
            self.end_headers(); self.wfile.write(b); return
        if p=='/': return self.reply(200,dict(mode='test-only',configured=enabled()))
        if p=='/test/status': return self.reply(*order_status(self.headers.get('Authorization','').removeprefix('Bearer ')))
        self.reply(404,'Not found')
    def do_POST(self):
        p=urlsplit(self.path).path
        if p=='/test/order': return self.reply(*create_order())
        if p!='/robokassa/result': return self.reply(404,'Not found')
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=8192: return self.reply(400,'Invalid length')
            if self.headers.get_content_type()!='application/x-www-form-urlencoded': return self.reply(415,'Unsupported media type')
            fields=parse_qs(self.rfile.read(n).decode(),keep_blank_values=True,max_num_fields=30)
        except (ValueError,UnicodeError): return self.reply(400,'Invalid body')
        self.reply(*verify(fields))
if __name__=='__main__': ThreadingHTTPServer(('127.0.0.1',8080),Handler).serve_forever()
