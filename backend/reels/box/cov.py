import io
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':1080,'height':1920});pg.goto('http://localhost:8130/box/scene.html');pg.wait_for_function('window.READY')
    pg.evaluate("""()=>{seek(4.72);const c=document.getElementById('cap');c.innerHTML="DON'T OPEN<br><span class=y>THIS BOX.</span>";c.style.fontSize='150px';c.style.top='290px';c.style.transform='none';document.getElementById('hd').style.bottom='320px'}""")
    pg.screenshot(path='/mnt/user-data/outputs/Reel_the_box_never_ends_cover.jpg',type='jpeg',quality=95)
