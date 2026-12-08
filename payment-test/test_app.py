import os,tempfile,unittest
from urllib.parse import parse_qs,urlsplit
import app
class PaymentTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        app.DB=os.path.join(self.temp.name,'test.sqlite')
        app.P1='test-one'; app.P2='test-two'; app.ALG='sha256'
        _,self.order=app.create_order()
        self.inv=str(self.order['order']); self.token=self.order['token']
    def tearDown(self): self.temp.cleanup()
    def callback(self,amount='29.00',inv=None,signature=None):
        inv=inv or self.inv
        signature=signature or app.digest(f'{amount}:{inv}:{app.P2}')
        return app.verify({'OutSum':[amount],'InvId':[inv],'SignatureValue':[signature]})
    def test_only(self): self.assertEqual(parse_qs(urlsplit(self.order['url']).query)['IsTest'],['1'])
    def test_pending(self): self.assertFalse(app.order_status(self.token)[1]['paid'])
    def test_wrong_sig(self): self.assertEqual(self.callback(signature='0'*64)[0],403)
    def test_wrong_amount(self): self.assertEqual(self.callback(amount='1.00')[0],400)
    def test_unknown(self): self.assertEqual(self.callback(inv='999999')[0],404)
    def test_confirm_and_repeat(self):
        self.assertEqual(self.callback(),(200,'OK'+self.inv))
        self.assertEqual(self.callback(),(200,'OK'+self.inv))
        self.assertTrue(app.order_status(self.token)[1]['paid'])
    def test_token(self): self.assertEqual(app.order_status('wrong')[0],404)
    def test_disabled(self):
        app.P2=''
        self.assertEqual(app.create_order()[0],503)
if __name__=='__main__': unittest.main()
