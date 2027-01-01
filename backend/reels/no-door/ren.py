import sys,subprocess
from playwright.sync_api import sync_playwright
a,b,o=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);pg=br.new_page(viewport={'width':1080,'height':1920});pg.goto('http://localhost:8130/cat/scene.html');pg.wait_for_function('window.READY',timeout=60000)
    f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-c:v','libx264','-crf','15','-preset','medium','-pix_fmt','yuv420p',o],stdin=subprocess.PIPE)
    for i in range(a,b):
        pg.evaluate(f'seek({i/30})');f.stdin.write(pg.screenshot(type='jpeg',quality=94))
    f.stdin.close();f.wait()
