"""New summary helper; input is already-derived trial metrics, not raw PDH."""
import csv,sys,statistics as s
from collections import defaultdict
g=defaultdict(list)
with open(sys.argv[1],newline='',encoding='utf-8-sig') as f:
 for r in csv.DictReader(f): g[r['q']].append(r)
for q,rs in sorted(g.items()):
 t=[float(r['time']) for r in rs]; med=s.median(t)
 print(q,'n=',len(t),'median_s=',med,'mean_s=',s.mean(t),'sd_s=',s.stdev(t) if len(t)>1 else None,'range=',(min(t),max(t)),'MB/s=',int(rs[0]['bytes'])/med/1e6)
 for k in ('cpu','ram','wasm','read','write','disk'):
  v=[float(r[k]) for r in rs if r.get(k,'').strip()]; print(k,'n=',len(v),'median=',s.median(v) if v else None)
