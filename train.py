"""Refit the three annual models and compare to the release scores."""
from pathlib import Path
import gzip,json
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression

ROOT=Path(__file__).resolve().parent
FEATURES='pre_ndvi post_ndvi pre_nbr post_nbr pre_ndmi post_ndmi'.split()

def export(model):
    return [[t.children_left.tolist(),t.children_right.tolist(),t.feature.tolist(),
             t.threshold.tolist(),t.value[:,0,0].tolist()] for t in (e.tree_ for e in model.estimators_)]

def run():
    data=pd.read_csv(ROOT/'hub'/'dataset'/'patches.csv')
    assert len(data)==9178 and data.groupby('site').split.nunique().max()==1
    assert not data.duplicated(['site','grid']).any()
    assert np.isfinite(data[FEATURES]).all().all()
    models,rows=[],[]
    for year in range(1,4):
        target=f'y{year}'
        a=data.dropna(subset=[target])
        train=a[a.split=='train']
        x,y=train[FEATURES],train[target]
        linear=LinearRegression().fit(x,y)
        forests=[RandomForestRegressor(n_estimators=120,max_depth=12,min_samples_leaf=8,
                 random_state=42,n_jobs=2).fit(x.iloc[:,:k],y) for k in (2,6)]
        models.append([[float(linear.intercept_),*linear.coef_.tolist()],*map(export,forests)])
        for split in ['validation','test']:
            sample=a[a.split==split]
            w=sample[FEATURES]
            pred=dict(Pre=w.pre_ndvi,Post=w.post_ndvi,OLS=linear.predict(w),
                      RF2=forests[0].predict(w.iloc[:,:2]),RF6=forests[1].predict(w))
            for name,q in pred.items():
                e=abs(sample[target]-q)
                rows.append([split,year,name,len(e),e.mean(),e.groupby(sample.site).mean().mean()])
    scores=pd.DataFrame(rows,columns='split year model n mae site_mae'.split())
    out=ROOT/'output'
    out.mkdir(exist_ok=True)
    scores.to_csv(out/'scores.csv',index=False)
    with gzip.open(out/'firelens.json.gz','wt',compresslevel=3) as f:
        json.dump([models,rows],f,allow_nan=False)
    (out/'predict.py').write_bytes((ROOT/'hub'/'model'/'predict.py').read_bytes())
    check=scores.merge(pd.read_csv(ROOT/'results.csv'),on=['split','year','model','n'],validate='1:1')
    assert len(check)==30
    print(scores.query("split=='test'").pivot(index='model',columns='year',values='mae'))
    gap=abs(check.mae_x-check.mae_y).max()
    print('Max absolute MAE difference from release:',gap)
    if gap>1e-6: print('Check library versions and training inputs before reporting results.')
if __name__=='__main__':
    run()
