"""Export du score 1 h depuis les fichiers de signaux historiques du top 30."""
import json
from pathlib import Path
import numpy as np
from sklearn.linear_model import Ridge
from sklearn.preprocessing import StandardScaler

rows = [json.loads(line) for i in range(4) for line in open('/tmp/feat'+str(i))]
rows = sorted((t for t in rows if t['name']=='1hx' and t['year']>=2020),key=lambda t:t['tIn'])
cols = ['cost','atr','atrPct','dir','btc','trend','bull','volume','body','relative','fvg','ob','space']
models = {}
for year in (2026,2027):
    fit = [t for t in rows if t['end']<np.datetime64(str(year)+'-01-01','s').astype(int)]
    x = np.array([[t['x'][c] for c in cols] for t in fit],float)
    med = np.nanmedian(x,axis=0)
    x = np.where(np.isnan(x),med,x)
    scale = StandardScaler().fit(x)
    a = np.clip(scale.transform(x),-4,4)
    model = Ridge(alpha=len(a)/5).fit(a,np.clip([t['R'] for t in fit],-2,4))
    models[year] = dict(median=med.tolist(),mean=scale.mean_.tolist(),scale=scale.scale_.tolist(),
        coef=model.coef_.tolist(),offset=model.intercept_,sorted=np.sort(model.predict(a)).round(12).tolist(),
        last=max(t['end'] for t in fit))
seed={}
for t in rows:
    if t['year']==2026:
        v=seed.setdefault(t['sym'],[])
        v.append([t['tIn'],t['tOut'],round(t['R'],10)])
        del v[:-6]
Path('live/modele_v7.json').write_text(json.dumps(dict(cols=cols,models=models,seed=seed),allow_nan=False,separators=(',',':'))+'\n')
