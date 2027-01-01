"""Run from repository root. Reference-based Shapley values and held-out diagnostics."""
import sys,csv,json,math,time
from pathlib import Path
sys.path.insert(0,'.')
from backend.main import forecast,VERSION
import numpy as np
rows=list(csv.DictReader(open('hub/dataset/patches.csv')))
data=np.array([[float(v or 'nan') for v in list(r.values())[4:]] for r in rows])
x,y=data[:,:6],data[:,6:]
train,val,test=[np.array([r['split']==k for r in rows]) for k in ('train','validation','test')]
ref=x[train].mean(0)
ids=np.array([r['site'] for r in rows])
sites=np.unique(ids)
m=np.array([x[ids==k].mean(0) for k in sites])
mask=(np.arange(64)[:,None]>>np.arange(6))&1
p=forecast(np.where(mask,m[:,None,:],ref).reshape(-1,6)).reshape(-1,64,3)
phi=np.zeros((len(m),6,3))
for i in range(6):
 for n in np.flatnonzero(mask[:,i]==0):
  phi[:,i]+=(p[:,n+2**i]-p[:,n])/(6*math.comb(5,int(n).bit_count()))
assert np.allclose(phi.sum(1),p[:,-1]-p[:,0])
pred=forecast(x)
err=abs(pred-y)
rng=np.random.default_rng(42)
z=x.copy()
lost=rng.random(len(x))<.2
z[lost,1::2]=ref[1::2]
masked=forecast(z)
results=[]
for h in range(3):
 cal=np.sort(err[val&np.isfinite(y[:,h]),h])
 q=cal[min(len(cal),math.ceil(.9*(len(cal)+1)))-1]
 ok=test&np.isfinite(y[:,h])
 assert len(cal) and ok.any()
 results.append([int(ok.sum()),q,np.mean(err[ok,h]<=q),err[ok,h].mean(),abs(masked[ok,h]-y[ok,h]).mean(),abs(x[ok,0]-y[ok,h]).mean()])
with open('public/data/reliability.csv','w') as f:
 w=csv.writer(f);w.writerow('year,test_patches,radius,coverage,mae,missing_mae,pre_fire_mae'.split(','))
 for i,r in enumerate(results):w.writerow([i+1,*r])
out=dict(model=VERSION,base=p[0,0].tolist(),metrics=results,sites={k:[p[i,-1].tolist(),phi[i].tolist()] for i,k in enumerate(sites)})
Path('public/checks12.js').write_text('const evidence12='+json.dumps(out,allow_nan=False)+';')
print(results)
