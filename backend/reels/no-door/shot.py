import sys,io
from playwright.sync_api import sync_playwright
from PIL import Image
D=sys.argv[2];T=[float(a) for a in sys.argv[3:]]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':1080,'height':1920});pg.on('console',lambda m:print(m.text[:300]) if m.type=='error' else 0);pg.on('pageerror',lambda e:print('ERR',str(e)[:400]))
    pg.goto('http://localhost:8130/'+D+'/scene.html');pg.wait_for_function('window.READY',timeout=60000);I=[]
    for t in T:pg.evaluate(f'seek({t})');I.append(Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=92))))
n=min(6,len(I));S=Image.new('RGB',(n*330,-(-len(I)//n)*587))
for i,m in enumerate(I):S.paste(m.resize((330,587)),(i%n*330,i//n*587))
S.save(sys.argv[1],quality=90)
