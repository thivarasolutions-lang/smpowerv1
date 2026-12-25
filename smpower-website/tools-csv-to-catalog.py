# Usage: python tools-csv-to-catalog.py products.csv   (writes data/catalog.js)
import csv,json,sys,shutil,os
CATS={'ups','online-ups','batteries','inverters','stabilizers','services'}
out=[]
for i,r in enumerate(csv.DictReader(open(sys.argv[1],encoding='utf-8-sig')),2):
    r={k.strip():(v or '').strip() for k,v in r.items()}
    if not any(r.values()): continue
    if r['cat'] not in CATS or not r['name']: sys.exit(f'Row {i}: check the cat and name columns')
    img='images/products/'+r['image'] if r['image'] else ''
    out.append({'id':f'p{i}','cat':r['cat'],'name':r['name'],'brand':r['brand'],'spec':r['spec'],'price':float(r['price'] or 0),'desc':r['desc'],'image':img,'demo':False})
if os.path.exists('data/catalog.js'): shutil.copy('data/catalog.js','data/catalog.backup.js')
open('data/catalog.js','w',encoding='utf-8').write('window.CATALOG = '+json.dumps(out,indent=1,ensure_ascii=False)+';\n')
print(len(out),'products written')
