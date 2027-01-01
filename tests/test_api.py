from fastapi.testclient import TestClient
from backend.main import app,ROOT
import json,zipfile,io,csv
from rasterio.io import MemoryFile
c=TestClient(app)
def test_features():
 assert c.post('/api/predict',json={'features':[2]*6}).status_code==422
 assert c.post('/api/predict',json={'features':[0]*5}).status_code==422
 result=c.post('/api/predict',json={'features':[.64956,.34817,.33131,-.03689,.0603,-.18491]}).json()
 assert abs(result['rf6'][0]-.49031347)<1e-6
def test_images():
 for path,n in [('sample9',96),('science/event_027',247)]:
  files={k:('image.tif',(ROOT/path/f'{p}_fire.tif').read_bytes()) for k,p in [('before','pre'),('after','post')]}
  res=c.post('/api/rasters',files=files)
  assert res.status_code==200,res.text[:160]
  with zipfile.ZipFile(io.BytesIO(res.content)) as z:
   assert json.loads(z.read('summary.json'))['eligible']==n
   with MemoryFile(z.read('recovery.tif')) as mem,mem.open() as t:assert t.count==3 and t.transform.a==320
   if n==96:
    base=list(csv.DictReader(open(ROOT/path/'forecast.csv')))
    rows=list(csv.DictReader(io.StringIO(z.read('forecast.csv').decode())))
    assert max(abs(float(row[f'ndvi{m}'])-float(base[3*i+h]['RF6'])) for i,row in enumerate(rows) for h,m in enumerate([12,24,36]))<.002
def test_invalid():
 assert c.post('/api/rasters',files={'before':('x',b'abc'),'after':('y',b'abc')}).status_code==422

def test_local_quotes(monkeypatch):
 import httpx
 monkeypatch.delenv('FIRELENS_LOCAL_MODEL',raising=False)
 body=dict(question='Rain?',passages=['Greenness fell.','Rain was 20 mm.'])
 assert c.post('/api/answer',json=body).json()=={'indices':[]}
 monkeypatch.setenv('FIRELENS_LOCAL_MODEL','test')
 def fake(*args,**kwargs):
  return httpx.Response(200,request=httpx.Request('POST',args[0]),json={'message':{'content':json.dumps({'quotes':['Rain was 100 mm.','Rain was 20 mm.']})}})
 monkeypatch.setattr(httpx,'post',fake)
 assert c.post('/api/answer',json=body).json()=={'indices':[1]}
 assert c.post('/api/answer',json={**body,'passages':[]}).status_code==422
