import sys,io,json
from pathlib import Path
R=Path('/tmp/sk/claude-animation-skills');sys.path.insert(0,str(R/'kit'))
import anim
V=R/'skills/vox';h=(V/'template.html').read_text()
i=h.index('/* ███',h.index('SCENE: why planes')-400);i=h.rindex('/* ███',0,h.index('SCENE: why planes'))
scene='''
const key = lamp(scene, { dir: [-.95, 1.15, 1.15], color: 0xfff0dc, intensity: 3, size: .16 });
lamp(scene, { dir: [.25, 1.3, .35], color: 0xdfe8f2, intensity: 1, size: 1, map: 2048, bias: -.001 });
scene.add(new THREE.HemisphereLight(0xfff6ea, 0xb39b7c, .62), desk());
const map = await paperMap({ lat: 39, lon: 34, box: [-3.2, -3.4, 3.2, 3.2], creaseX: [-1.3, 1.5], creaseZ: [.9] }); scene.add(map.mesh);
const [x, z] = map.at(37.67, 32.83), p = pin(); scene.add(p);
const lab = flat(strip(SPEC.label, { size: .34, bg: YELLOW, fg: INK })); lab.position.set(x+.1, map.y(x,z)+.08, z + .75); scene.add(lab);
const card = headline(SPEC.title, { width: 4.4, highlight: SPEC.highlight }), up = popup(card, { z: -1.7, lean: .5 });
card.position.y = .6 + card.userData.height / 2; scene.add(up);
function draw(t) {
  const d = smooth(.7,.95,onTwos(t)); p.visible = t>.7; p.position.set(x, map.y(x, z)+(1-d)*2, z); lab.visible = t>1.2; lab.rotation.y=.06+jitter(3,t,.004);
  up.open(poses(POP, t, 1.5)); card.userData.swipe(smooth(2, 2.4, onTwos(t)));
  aim({ x: 0, y: .4, z: -.3, dist: 14.2 - t * .25, el: 50, az: -4 + t }); develop(t, new V3(0, .4, -.3), .7);
}
const renderAt = (t) => draw(Math.max(0, t));
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
window.R_=renderAt;renderAt(0);window.__ready = true; window.__built = true;
</script></div></body></html>'''
t=Path('/tmp/sk/demo.html');t.write_text(h[:i]+scene)
W=Path('/home/claude/voxw')
spec=dict(title=['A town with','no doors'],highlight='no doors',label='9,000 years ago',accent='#FFC43C',line='#FF5B3A',region='',to='',world=json.loads((V/'world.json').read_text())); spec['from']=''
anim.prepare(t,spec,4,W,True)
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1080,'height':1920});g.set_default_timeout(200000)
    g.on('console',lambda m:print(m.text[:300]) if m.type=='error' else 0);g.on('pageerror',lambda e:print('ERR',str(e)[:400]))
    g.on('response',lambda r:print(r.status,r.url[-60:]) if r.status>399 else 0);g.on('requestfailed',lambda r:print('F',r.url[-60:]));g.goto('http://localhost:8130/voxw/index.html');g.on('console',lambda m:print('C',m.text[:200]));[ (g.wait_for_timeout(3000)) for _ in range(40) if not g.evaluate('!!(window.__built&&window.R_)')]
    S=Image.new('RGB',(1620,960))
    for k,q in enumerate((.9,1.7,3.2)):
        g.evaluate(f'R_({q})');im=Image.open(io.BytesIO(g.screenshot(type='png')));S.paste(im.resize((540,960)),(k*540,0))
    S.save('/mnt/user-data/outputs/Vox_style_test.jpg',quality=92)
