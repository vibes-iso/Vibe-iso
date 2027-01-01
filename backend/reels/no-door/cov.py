import io
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':1080,'height':1920});pg.goto('http://localhost:8130/cat/scene.html');pg.wait_for_function('window.READY')
    pg.evaluate("""()=>{seek(0);const c=document.getElementById('cap');c.innerHTML="WHERE IS<br><span class=o>THE DOOR?</span>";c.style.fontSize='168px';c.style.top='330px';c.style.transform='none';document.getElementById('hd').style.bottom='320px'}""")
    pg.screenshot(path='/mnt/user-data/outputs/Reel_house_with_no_door_cover.jpg',type='jpeg',quality=95)
