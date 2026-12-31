/* ================= VIBO: the helper cube (ready questions and answers, no AI, no server) =================
   - Floats in the corner, looks at the pointer, opens a small Q&A panel. Can be hidden and shown again.
   - KB below holds the general answers. Pack answers (price, software, contents, version)
     are built from STORE items, so new packs, price changes and sales are covered without editing this file.
   - An answer can carry `s` (steps): Vibo flies to each control on the page and rings it. */
const VIBO=(()=>{
 const LSG=(k,d)=>{try{const v=localStorage.getItem('viso:vb:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},LSS=(k,v)=>{try{localStorage.setItem('viso:vb:'+k,JSON.stringify(v))}catch(e){}};
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let hidden=LSG('hidden',false),open=false;
 const UI={hi:"Hi, I'm Vibo. What do you need?",more:'All questions',back:'Start over',show:'Show me',next:'Next',done:'Got it',stop:'Stop',hide:'Hide Vibo',ask:'Hi! Need help?',desk:'The Studio needs a mouse and a bigger screen, so try this on your computer.',rel:'What next?',open:'Open the pack'},u=k=>UI[k];
 // sounds go through SFX, so the site's sound switch covers them; browsers allow sound only after a first click
 const snd=k=>{const a=navigator.userActivation;if(SFX.on()&&(!a||a.hasBeenActive)&&SFX['v'+k])SFX['v'+k]()};
 // ---- step helpers
 const lib=n=>()=>[...document.querySelectorAll('#libBody [data-lib]')].find(e=>e.innerText.replace('PRO','').trim()===n),btn=t=>()=>[...document.querySelectorAll('#mbox button')].find(e=>e.offsetParent&&e.innerText.trim().toLowerCase()===t.toLowerCase());
 const tab=(n,x)=>({t:`[data-stab="${n}"]`,skip:()=>document.querySelector(`[data-stab="${n}"].on`),x,go:()=>{const b=document.querySelector(`[data-stab="${n}"]`);b&&b.click()}});
 const T=(t,x,o)=>Object.assign({t,x},o);
 // the exact row in the right panel, not the whole panel
 const row=q=>()=>{const e=document.querySelector('#props '+q);if(!e)return null;return e.closest('.pgrid')?e.closest('.pgrid').parentElement:e.parentElement};
 // these rows exist only while a shape is selected: if the visitor pressed Next without clicking one, take the last shape
 const need=q=>()=>{try{if(document.querySelector('#props '+q))return;const L=ST.scene.filter(o=>(o.type==='box'||o.type==='cyl')&&!o.hidden&&!o.locked),o=L.filter(o=>!o.g).pop()||L.pop();if(o){setSel([o.id]);ST.refresh()}}catch(e){}};
 const shapes=tab('shapes','Open SHAPES.'),assets=tab('assets','Open ASSETS.'),snap=T('#shotB','Press Snapshot.',{skip:()=>document.querySelector('#modal.open [data-kind]')});
 const E=(id,g,q,a,o)=>Object.assign({id,g,q,a},o);
 // ---- answers. g = group, s = steps on the page (st = Studio)
 const KB=[
 E('what','start','What is VIBE ISO?','A free tool that makes isometric views of your projects, right in the browser. Stack shapes, style them, and save an image or a video for your poster, presentation or portfolio.'),
 E('begin','start','How do I start?','Open the Studio on your computer and draw your first box. You do not need any 3D experience.',{st:1,s:[shapes,T(lib('Box'),'Pick the Box.'),T('#vc','Drag on the ground, let go, move up for the height, then click.')]}),
 E('free','start','Is it free?','Yes, the Studio is free. Create a free account to save your snapshots, and you also get 2 HD images a day.'),
 E('phone','start','Does it work on a phone?','You can browse the feed, vote and visit the store on your phone. The Studio itself needs a mouse and a bigger screen.'),
 E('install','start','Do I need to install anything?','No. Everything runs in the browser.'),
 E('who','start','Who made it?','Vibe Studio, an architecture, interior and 3D studio. Find us on Instagram, YouTube and TikTok: @vibe_studio1.'),
 E('room','studio','How do I draw a room?','Pick the Box, drag on the ground for the base, let go, move the mouse up for the height, then click to finish.',{st:1,s:[shapes,T(lib('Box'),'Pick the Box.'),T('#vc','Drag for the base, let go, move up for the height, then click.')]}),
 E('wall','studio','How do I add a wall or an opening?','In SHAPES choose Wall, or Wall + opening for a door or window. Drag its length on the ground, then move up and click.',{st:1,s:[shapes,T(lib('Wall'),'Choose Wall.'),T(lib('Wall + opening'),'Or this one, with an opening.'),T('#vc','Drag the length, move up, click.')]}),
 E('roof','studio','How do I add a roof, slab, column or stairs?','They are all in SHAPES. To put a roof on a room, start drawing on top of that room.',{st:1,s:[shapes,T(lib('Roof'),'Choose Roof.'),T('#vc','Start drawing on top of the room.')]}),
 E('size','studio','How do I set an exact size?','Click the shape, then type W, L and H on the right. The numbers are in metres.',{st:1,s:[T('#vc','Click a shape.',{sel:1}),T(row('[data-prop="w"]'),'Type the size here, in metres.',{on:need('[data-prop="w"]')})]}),
 E('move','studio','How do I move, rotate, copy or delete?','Drag a shape to move it, or use the arrow keys. R rotates 90°, Ctrl+D duplicates, Delete removes. The same buttons are on the right.',{st:1,s:[T('#vc','Click a shape and drag it.',{sel:1}),T(row('#dupB'),'Rotate, Duplicate and Delete are here.',{on:need('#dupB')})]}),
 E('multi','studio','How do I select several shapes or group them?','Drag on empty space around them, or Shift + click one by one. Ctrl+G groups or ungroups.',{st:1,s:[T('#vc','Drag around the shapes, then press Ctrl+G.')]}),
 E('colour','studio','How do I change a colour or material?','Click a shape, open MATERIAL and choose one: glass, wood, water, concrete and more. "Any colour" lets you pick your own.',{st:1,s:[T('#vc','Click the shape first.',{sel:1}),tab('materials','Open MATERIAL.'),T('#libBody','Choose any material.')]}),
 E('things','studio','How do I add trees, cars or a pool?','Open ASSETS, pick one, then click where you want it. Keep clicking to add more, and press Esc to stop.',{st:1,s:[assets,T(lib('Tree'),'Pick a Tree.'),T('#vc','Click where you want it.')]}),
 E('people','studio','How do I add people?','Person is in ASSETS. Try it freely, like everything with the PRO badge. To keep it in your snapshot you need Pro.',{st:1,s:[assets,T(lib('Person'),'Here it is. Try it, badge and all.')]}),
 E('label','studio','How do I name something, like a pool?','In ASSETS take the Label arrow. Click the thing, move out, click again, and type the name. It is free.',{st:1,s:[assets,T(lib('Label arrow'),'Take the Label arrow.'),T('#vc','Click the thing, move out, click, then type.')]}),
 E('diagram','studio','How do I add wind, zones, tags or levels?','They are at the top of ASSETS: Arrow, Wind, Zone, Level mark and Tag. Try them freely. To keep them in your snapshot you need Pro.',{st:1,s:[assets,T(lib('Wind'),'The diagram marks start here.')]}),
 E('view','studio','How do I turn the view or zoom?','Drag the small cube, or right-drag on the drawing. Zoom with the buttons on the right, and FIT brings everything back.',{st:1,s:[T('#cubeCv','Drag this cube, or click a face.'),T('[data-fit]','FIT brings everything back.')]}),
 E('sun','studio','How do I move the sun and shadows?','Use the SUN bar at the bottom: DIR turns it, HEIGHT raises it.',{st:1,s:[T('#sunBar','Move these two sliders.',{at:'above'})]}),
 E('mode','studio','What are Simple, Shadow and Wireframe?','Three looks for the same model: flat colours, colours with shadows, or lines only.',{st:1,s:[T('[data-mode="wire"]','Try Wireframe.',{at:'below'})]}),
 E('undo','studio','How do I undo a mistake?','Press Ctrl+Z, or this button. Ctrl+Y brings it back.',{st:1,s:[T('#undoB','Undo is here.')]}),
 E('tpl','studio','Are there ready templates?','Yes: villa, courtyard, tower, pavilion, terraces, plaza, compound and more. A template replaces your scene, and Ctrl+Z brings it back.',{st:1,pre:'setSel([]);',s:[T('[data-tpl="villa"]','Pick any template here.')]}),
 E('layers','studio','How do I hide or lock a part?','Open LAYERS. Every shape is listed there with Lock and Hide. Double-click a name to change it.',{st:1,s:[tab('layers','Open LAYERS.'),T('#libBody','Lock or hide each part here.')]}),
 E('keys','studio','What are the shortcuts?','B draws a box, R rotates, F fits the view, T is the top view, 1 2 3 change the look, and P opens Snapshot. The ? button lists them all.',{st:1,s:[T('#keysB','The full list is here.')]}),
 E('save','export','How do I save an image?','Press Snapshot, choose the size and background, then Download PNG. It asks you to log in first. Your work stays exactly as it is.',{st:1,s:[snap,T('#mbox [data-ratio]','Choose the size.'),T('#dl','Then download.')]}),
 E('video','export','How do I make a video?','Press Snapshot, open Video, and choose Spin 360° or Build-up. It takes 6 seconds of your model. 720p is free.',{st:1,s:[snap,T('#mbox [data-kind="video"]','Open Video.'),T('#rec','Then make it.')]}),
 E('model','export','Can I use it in SketchUp, Revit, 3ds Max or Blender?','Yes. Snapshot → Export file gives OBJ for 3ds Max, DAE for SketchUp, DXF for Revit and AutoCAD, and GLB for Blender. The first export is free, then it is part of Pro.',{st:1,s:[snap,T('#mbox [data-kind="model"]','Open Export file.')]}),
 E('poster','export','Which size should I use for a poster or Instagram?','4:5 for an Instagram post, 9:16 for a reel or story, 16:9 for slides, 1:1 for a square. For print, use the HD image.',{st:1,s:[snap,T('#mbox [data-ratio]','Choose the size here.')]}),
 E('publish','feed','How do I publish my design?','In the Studio press Snapshot, then Publish. You need a free account.',{st:1,s:[snap,T('#pub','Press Publish.')]}),
 E('remix','feed','What is Remix?','Remix opens a copy of a design in the Studio, so you can build on it. The original does not change, and its owner decides whether remixing is allowed.'),
 E('vote','feed','How do I vote, comment or follow?','Every design has a vote arrow, a comment button and Follow. You need a free account.',{go:'#feed'}),
 E('find','feed','How do I find a project or a person?','Use the search box in the feed, or filter by category.',{go:'#feed',s:[T('#app input[type="search"]','Type a project or a name here.')]}),
 E('challenge','feed','What are the weekly challenges?','Coming soon. Each week has one theme: build it in the Studio, publish it, and the community votes. The winner is featured on @vibe_studio1.',{link:['#challenge','See the challenges']}),
 E('account','account','How do I create an account?','Press LOG IN at the top. Use Google, or your email with a username. It is free.',{s:[T('#loginBtn','It is here.')]}),
 E('pass','account','I forgot my password','Press LOG IN, then "Forgot password?", and follow the email we send you.',{s:[T('#loginBtn','Start here.')]}),
 E('del','account','How do I delete my account?','Log in, open your account settings, and choose Delete account at the bottom.'),
 E('pro','plans','What is in Pro?','Unlimited HD and 4K images, unlimited 1080p video, 3D files for Revit, SketchUp, 3ds Max and Blender, transparent PNG, and Pro asset kits as they launch.',{link:['#pro','See the plans']}),
 E('badge','plans','What does the PRO badge mean?','You can use everything in the Studio, badge or not. Pieces with the badge need Pro only when you take the snapshot. You can also take it without them.',{link:['#pro','See the plans']}),
 E('proprice','plans','How much is Pro?','PROPRICE',{link:['#pro','See the plans']}),
 E('hd','plans','What are HD export packs?','A one-time pack of 5, 10 or 20 exports. Each export is one HD image or one HD video. They never expire.',{link:['#pro','See the plans']}),
 E('buy','store','How do I buy a pack?','Open the pack in the store and press BUY NOW. You pay with PayPal, then come back here and your download link is ready.',{link:['#store','Open the store']}),
 E('load','store','How do I load the files?','Revit: Insert → Load Family. Photoshop brushes: double-click the .ABR file, or use Import Brushes. AutoCAD: open the DWG and copy the blocks, or use INSERT.'),
 E('payq','store','Payment, refund or licence question?','I do not want to guess here. Write to us and a person will answer you.',{link:['#contact','Write to us']}),
 E('contact','help','How do I talk to a person?','Send a message from the Contact page and we reply by email. WhatsApp numbers for Saudi Arabia and the UAE are there too.',{link:['#contact','Open Contact']}),
 E('hire','help','Can Vibe Studio design my project?','Yes, Vibe Studio does architecture, interior and 3D. Choose "Work with Vibe" on the Contact page and tell us about it.',{link:['#contact','Open Contact']}),
 E('bug','help','Something is not working','Refresh the page first. If it happens again, tell us on the Contact page: choose Bug and say what you pressed.',{link:['#contact','Report it']}),
 ];
 if(typeof TUT!=='undefined'&&TUT.on)KB.unshift(E('tut','start','Is there a tutorial video?','Yes. In 4 minutes I build a whole house and show every button. It opens in a small window, so you can keep working.',{link:['tut','Watch the video']}));
 const GR={start:'GETTING STARTED',studio:'THE STUDIO',export:'SAVE AND EXPORT',feed:'THE FEED',store:'STORE AND PACKS',plans:'PRICING',account:'ACCOUNT',help:'HELP'};
 const TOP={studio:['room','colour','things','size','save'],home:['what','begin','free','p:list','publish'],feed:['publish','remix','vote','begin','find'],store:['p:list','p:cheap','p:sale','buy','load'],pro:['free','pro','proprice','hd'],contact:['contact','hire','bug','payq'],challenge:['challenge','publish','begin'],account:['publish','pass','del'],settings:['pass','del'],user:['vote','remix','publish']};
 const byId=id=>KB.find(e=>e.id===id);
 const NEXT={what:['begin','free','p:list'],begin:['room','colour','things','tpl'],tut:['begin','tpl'],free:['pro','begin'],phone:['find','p:list'],install:['begin','free'],room:['size','colour','roof','wall'],wall:['size','roof','colour'],roof:['colour','things','view'],size:['move','colour'],move:['multi','undo','size'],multi:['move','layers'],colour:['things','sun','save'],things:['people','label','save'],people:['badge','things','diagram'],label:['diagram','save'],diagram:['badge','label','save'],view:['sun','mode','save'],sun:['mode','save'],mode:['sun','save'],undo:['keys','move'],tpl:['colour','things','save'],layers:['multi','move'],keys:['room','view'],save:['poster','video','publish'],wm:['pro','hd','account'],video:['publish','poster'],model:['pro','save'],poster:['save'],publish:['account','remix','vote'],remix:['publish','begin'],vote:['account','publish'],find:['remix','vote'],challenge:['publish','begin'],account:['publish','pass'],pass:['contact'],del:['contact'],badge:['pro','proprice','save'],pro:['badge','proprice','hd'],proprice:['hd','free','contact'],hd:['pro','proprice'],buy:['load','payq','p:list'],load:['p:list','contact'],payq:['contact'],hire:['contact'],who:['hire','p:list'],bug:['contact']};
 // ---- packs
 const SWL={REVIT:'Revit',PHOTOSHOP:'Photoshop',AUTOCAD:'AutoCAD'};
 const packs=()=>(typeof STORE!=='undefined'&&STORE.items||[]).filter(p=>p.active!==false);
 const eff=p=>STORE.onSale(p)?+p.sale_price:p.price==null?Infinity:+p.price;
 const pv=p=>p.price==null?'the price is not set yet':STORE.onSale(p)?`${STORE.price(p)} instead of ${STORE.amt(p.price,p)} (−${STORE.off(p)}%${p.sale_ends?', until '+new Date(p.sale_ends).toLocaleDateString('en-GB',{day:'numeric',month:'long'}):''})`:`${STORE.price(p)}, one-time payment`;
 function packAns(p){return{a:`${p.title} is for ${SWL[p.software]||p.software}. Price: ${pv(p)}.`,list:(p.specs||[]).length?p.specs:p.subtitle?[p.subtitle]:null,prod:p.id,rel:relPack(p)}}
 function relPack(p){const o=packs().filter(x=>x.id!==p.id&&x.software===p.software).slice(0,2).map(x=>'k:'+x.id);return['buy','load',...o,'s:'+p.software]}
 function listAns(L,t,keep){return{a:t,packs:(keep?L:L.slice().sort((x,y)=>(x.sort||0)-(y.sort||0))).map(x=>x.id),rel:['p:cheap','p:sale','buy','p:list']}}
 const SP={'p:list':{q:'Which packs do you have?',f:()=>({a:`${packs().length} packs. Which program do you use?`,rel:['s:REVIT','s:PHOTOSHOP','s:AUTOCAD','p:cheap'].filter(k=>k[0]==='p'||packs().some(p=>p.software===k.slice(2)))})},
  'p:cheap':{q:'What do the packs cost?',f:()=>{const L=packs().filter(p=>p.price!=null).sort((a,b)=>eff(a)-eff(b));if(!L.length)return{a:'Prices are not set yet.',rel:['p:list']};const lo=L[0],hi=L[L.length-1];return listAns(L.slice(0,5),`From ${STORE.price(lo)} to ${STORE.price(hi)}, one-time payment. These are the lowest priced:`,1)}},
  'p:sale':{q:'Is there a sale now?',f:()=>{const L=packs().filter(STORE.onSale);return L.length?listAns(L,`Yes, ${L.length} ${L.length>1?'packs are':'pack is'} on sale now:`):{a:'No sale right now. Follow @vibe_studio1 to hear about the next one.',rel:['p:cheap','p:list']}}}};
 for(const k of['REVIT','PHOTOSHOP','AUTOCAD'])SP['s:'+k]={q:'Packs for '+SWL[k],f:()=>{const L=packs().filter(p=>p.software===k);return listAns(L,`${L.length} ${L.length>1?'packs':'pack'} for ${SWL[k]}. Tap one for its price and contents.`)}};
 function kb(e){const g=KB.filter(x=>x.g===e.g&&x!==e);let a=e.a;
  if(e.id==='proprice'){const el=proPrice;a=el?`Pro is ${el} for a month or $3.99 a month if you take 12 months. The 12 months are paid together, once, and nothing renews by itself.`:'The Pro price is not announced yet. The Studio itself stays free.'}
  return{e,a,rel:NEXT[e.id]||g.slice(0,3).map(x=>x.id)}}
 const proPrice='$6.99';
 // ---- look
 document.head.insertAdjacentHTML('beforeend',`<style>
#vbo{position:fixed;left:0;top:0;width:86px;height:86px;z-index:45;border:0;padding:0;background:none;cursor:pointer;touch-action:manipulation;will-change:transform}#vbo canvas{width:100%;height:100%;display:block;pointer-events:none}#vbo:focus-visible{outline:3px solid var(--violet);outline-offset:-6px;border-radius:20px}
#vbo.go,#vbt.go{z-index:62}#vbx{position:fixed;right:10px;bottom:10px;z-index:45;width:40px;height:40px;border-radius:12px;border:2px solid var(--ink);background:var(--violet);color:var(--white);font:900 18px Inter,sans-serif;box-shadow:0 3px 0 var(--ink);cursor:pointer}
#vbp{position:fixed;z-index:46;width:min(372px,calc(100vw - 24px));max-height:min(560px,calc(100dvh - 120px));display:none;flex-direction:column;background:var(--white);border:2.5px solid var(--ink);border-radius:20px;box-shadow:0 6px 0 var(--ink);overflow:hidden;font-family:Inter,'Segoe UI',Tahoma,sans-serif}#vbp.on{display:flex}
.vh{display:flex;align-items:center;gap:8px;padding:11px 12px 11px 16px;background:var(--violet);color:var(--white);border-bottom:2.5px solid var(--ink)}.vh b{font-weight:900;font-size:18px;flex:1;letter-spacing:-.4px}.vh button{min-width:36px;height:36px;border-radius:999px;border:2px solid var(--ink);background:var(--white);color:var(--ink);font:800 13px Inter,Tahoma,sans-serif;cursor:pointer;padding:0 10px}
.vb{overflow:auto;padding:14px 14px 8px;display:flex;flex-direction:column;gap:9px;overscroll-behavior:contain}.vb p{margin:0;font-weight:600;font-size:15px;line-height:1.5}.vq{align-self:flex-end;background:var(--ink);color:var(--cream);border-radius:16px 16px 4px 16px;padding:9px 13px;font-weight:700;font-size:14px;max-width:88%}.va{background:var(--cream);border:2px solid var(--ink);border-radius:4px 16px 16px 16px;padding:12px 14px;display:flex;flex-direction:column;gap:10px}.va ul{margin:0;padding-inline-start:18px;font-weight:600;font-size:14px;line-height:1.5}
.vc{display:flex;flex-direction:column;gap:7px}.vc button{text-align:start;font:700 14px/1.35 Inter,Tahoma,sans-serif;color:var(--ink);background:var(--white);border:2px solid var(--ink);border-radius:13px;padding:10px 13px;min-height:44px;cursor:pointer;display:flex;gap:10px;align-items:center;justify-content:space-between}.vc button b{white-space:nowrap}.vc button s{color:#9C9AA5;font-size:12px;margin-inline-end:5px}.vc .r{color:#E0202E}
@media (hover:hover){.vc button:hover{background:var(--lilac)}}.vl{font:800 11px Inter,Tahoma,sans-serif;letter-spacing:1.6px;color:var(--mute);margin:6px 2px 0}
.vg{display:flex;gap:8px;flex-wrap:wrap}.vg button{font:800 13px Inter,Tahoma,sans-serif;border:2px solid var(--ink);border-radius:999px;padding:9px 16px;min-height:42px;background:var(--violet);color:var(--white);box-shadow:0 3px 0 var(--ink);cursor:pointer}.vg button.w{background:var(--white);color:var(--ink)}
.vz{display:flex;justify-content:space-between;padding:8px 14px 9px;border-top:2px solid var(--ink);background:var(--white)}.vz button{border:0;background:none;font:700 13px Inter,Tahoma,sans-serif;color:var(--mute);cursor:pointer;padding:6px 2px;text-decoration:underline;text-underline-offset:3px}
#vbt{position:fixed;z-index:46;max-width:min(270px,calc(100vw - 24px));display:none;background:var(--white);border:2.5px solid var(--ink);border-radius:16px;box-shadow:0 4px 0 var(--ink);padding:12px 14px;font:700 15px/1.4 Inter,Tahoma,sans-serif;color:var(--ink)}#vbt.on{display:block}#vbt .vg{margin-top:10px}#vbt .vg button{padding:7px 14px;min-height:38px}
#vbr{position:fixed;z-index:61;border:4px solid var(--coral);border-radius:16px;pointer-events:none;display:none;${still?'':'animation:vbr 1s ease-in-out infinite alternate'}}@keyframes vbr{to{box-shadow:0 0 0 7px rgba(255,91,58,.28)}}
@media (max-width:760px){#vbo{width:60px;height:60px}#vbx{bottom:16px}#vbp{left:12px!important;right:12px;width:auto;bottom:86px!important;top:auto!important;max-height:min(70dvh,560px)}}
@media print{#vbo,#vbp,#vbt,#vbr,#vbx{display:none!important}}</style>`);
 const mk=(t,id,o={})=>{const e=document.createElement(t);e.id=id;Object.assign(e,o);document.body.appendChild(e);return e};
 const bt=mk('button','vbo',{type:'button'}),cv=document.createElement('canvas'),c2=cv.getContext('2d');bt.appendChild(cv);bt.setAttribute('aria-haspopup','dialog');
 const pn=mk('div','vbp'),tip=mk('div','vbt'),ring=mk('div','vbr'),xb=mk('button','vbx',{type:'button',textContent:'?'});pn.setAttribute('role','dialog');pn.setAttribute('aria-label','Vibo help');tip.setAttribute('role','status');
 // ---- the cube: 8 corners, visible faces only, face drawn on the front plane
 const look={x:0,y:0,tx:0,ty:0},pos={x:-1,y:-1,tx:0,ty:0};let mood='',moodT=0,blink=0,nextBlink=2500,lastMove=0,talk=0;
 const FC=[[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[[0,0,-1],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]],[[1,0,0],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]]],[[-1,0,0],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]]],[[0,-1,0],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]],[[0,1,0],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]]];
 function paint(t){const D=Math.min(2,devicePixelRatio||1),w=bt.clientWidth*D;if(!w)return;if(cv.width!==w){cv.width=cv.height=w}const R=w*.245,ya=look.x*.62-.16+turn,pa=.36+look.y*.34,cy=Math.cos(ya),sy=Math.sin(ya),cp=Math.cos(pa),sp=Math.sin(pa);
  const rot=([x,y,z])=>{const X=x*cy+z*sy,Z=-x*sy+z*cy;return[X,y*cp+Z*sp,-y*sp+Z*cp]},pr=v=>{const q=rot(v);return[w/2+q[0]*R,w/2+q[1]*R]};
  c2.clearRect(0,0,w,w);c2.lineJoin='round';c2.lineWidth=w*.03;c2.strokeStyle='#15131A';
  for(const [n,vs] of FC){const q=rot(n);if(q[2]<=.02)continue;c2.beginPath();vs.forEach((v,i)=>{const s=pr(v);i?c2.lineTo(s[0],s[1]):c2.moveTo(s[0],s[1])});c2.closePath();c2.fillStyle=n[2]===1?'#643AE8':n[1]?'#6A3DF5':'#5833CF';c2.fill();c2.stroke()}
  const o=pr([0,0,1]),ax=pr([1,0,1]),ay=pr([0,1,1]);c2.save();c2.setTransform(ax[0]-o[0],ax[1]-o[1],ay[0]-o[0],ay[1]-o[1],o[0],o[1]);
  const lx=look.x*.09,ly=look.y*.08,M=mood&&t<moodT?mood:'',W='#FBF9F5',K='#15131A';c2.fillStyle=c2.strokeStyle=W;c2.lineCap=c2.lineJoin='round';c2.lineWidth=.1;
  const arc=(x,y,r,a,b)=>{c2.beginPath();c2.arc(x,y,r,Math.PI*a,Math.PI*b);c2.stroke()},ln=(...q)=>{c2.beginPath();q.forEach((v,i)=>i?c2.lineTo(v[0],v[1]):c2.moveTo(v[0],v[1]));c2.stroke()};
  for(const s of[-1,1]){const x=s*.42+lx,y=-.1+ly;
   if(M==='happy'||(M==='wink'||M==='tongue')&&s>0)arc(x,y+.05,.15,1.1,1.9);
   else if(M==='dizzy'){ln([x-.13,y-.13],[x+.13,y+.13]);ln([x+.13,y-.13],[x-.13,y+.13])}
   else if(M==='squint')ln([x+s*.13,y-.13],[x-s*.1,y],[x+s*.13,y+.13]);
   else if(M==='love'){const p=1+.12*Math.sin(t/90),r=.2*p;c2.fillStyle='#FF5B3A';c2.beginPath();c2.moveTo(x,y+r);c2.bezierCurveTo(x-r*1.7,y,x-r*.9,y-r*1.25,x,y-r*.35);c2.bezierCurveTo(x+r*.9,y-r*1.25,x+r*1.7,y,x,y+r);c2.fill();c2.lineWidth=.045;c2.stroke();c2.lineWidth=.1;c2.fillStyle=W}
   else if(M==='wow'){c2.beginPath();c2.arc(x,y,.21,0,7);c2.fill();c2.fillStyle=K;c2.beginPath();c2.arc(x+look.x*.06,y+look.y*.05,.09,0,7);c2.fill();c2.fillStyle=W}
   else{const H=Math.max(.05,.4*(1-blink));c2.beginPath();c2.roundRect(x-.12,y-H/2,.24,H,Math.min(.12,H/2));c2.fill()}}
  const mouth=(w,h)=>{c2.fillStyle=K;c2.lineWidth=.05;c2.beginPath();c2.ellipse(lx,.38+ly,w,h,0,0,7);c2.fill();c2.stroke()};
  if(M==='tongue'){c2.lineWidth=.08;arc(lx,.24+ly,.2,.1,.9);c2.fillStyle='#FF5B3A';c2.lineWidth=.045;c2.beginPath();c2.roundRect(lx-.02,.42+ly,.2,.24,.1);c2.fill();c2.stroke()}
  else if(M==='wow')mouth(.13,.17);else if(M==='dizzy'){c2.lineWidth=.07;ln([lx-.22,.4+ly],[lx-.11,.33+ly],[lx,.4+ly],[lx+.11,.33+ly],[lx+.22,.4+ly])}
  else if(M==='squint')mouth(.22,.13+.05*Math.sin(t/50));
  else if(M==='happy'||t<talk)mouth(.2,M?.2:.08+.1*Math.abs(Math.sin(t/90)));else{c2.lineWidth=.08;arc(lx,.26+ly,.15,.14,.86)}
  c2.restore()}
 // ---- where he waits: bottom right, or the drawing corner in the Studio
 const phone=()=>matchMedia('(max-width:760px)').matches;
 function home(){const s=bt.offsetWidth||86,v=S.route==='studio'&&!phone()&&document.querySelector('#vp');if(v){const r=v.getBoundingClientRect();return[r.left+10,Math.min(innerHeight,r.bottom)-s-58]}return[innerWidth-s-(phone()?6:16),innerHeight-s-(phone()?10:14)]}
 function placeFixed(){if(hidden){const v=S.route==='studio'&&!phone()&&document.querySelector('#vp');if(v){const r=v.getBoundingClientRect();xb.style.left=r.left+14+'px';xb.style.right='auto';xb.style.bottom=Math.max(0,innerHeight-r.bottom)+46+'px'}else xb.style.left=xb.style.right=xb.style.bottom=''}if(!open)return;const s=bt.offsetWidth,[x,y]=home();if(phone())return;const left=x<innerWidth/2;pn.style.left=(left?Math.min(x+6,innerWidth-388):Math.max(12,x+s-372))+'px';pn.style.bottom=(innerHeight-y+6)+'px';pn.style.maxHeight=Math.min(560,y-86)+'px'}
 let guide=null,raf=0,last=0,lastPaint=0,fly=null,calmN=0;
 const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
 // Moves at the full frame rate of the screen. A new place far away = one eased flight with a small arc.
 // The flight waits until the page has finished drawing (three quick frames), so opening the Studio does not make it stutter.
 function frame(t){raf=0;if(hidden||document.hidden)return;raf=requestAnimationFrame(frame);const real=t-last,dt=Math.min(34,real);last=t;const s=bt.offsetWidth;
  let H=home();if(guide&&guide.r){const r=guide.r,big=r.width>innerWidth*.4;const at=guide.s[guide.i].at;H=at?[r.left+r.width/2-s/2,at==='below'?r.bottom+10:r.top-s-10]:big?[r.left+r.width*.5-s*1.4,r.top+Math.min(r.height*.24,170)]:r.left>innerWidth/2?[r.left-s-10,r.top+Math.min(r.height/2,70)-s/2]:[r.right+10,r.top+Math.min(r.height/2,70)-s/2];H[0]=Math.max(4,Math.min(innerWidth-s-4,H[0]));H[1]=Math.max(4,Math.min(innerHeight-s-4,H[1]))}
  if(pos.x<0){pos.x=H[0];pos.y=H[1]}
  let lean=0;const gap=Math.hypot(H[0]-pos.x,H[1]-pos.y);
  if(still){pos.x=H[0];pos.y=H[1];fly=null}
  else if(fly){if(Math.hypot(H[0]-fly.b[0],H[1]-fly.b[1])>30){fly={a:[pos.x,pos.y],b:H,k:0,d:Math.max(520,Math.min(1250,420+gap*.75)),up:fly.up*.4}}
   fly.b=H;fly.k=Math.min(1,fly.k+dt/fly.d);const e=ease(fly.k),x0=pos.x;pos.x=fly.a[0]+(H[0]-fly.a[0])*e;pos.y=fly.a[1]+(H[1]-fly.a[1])*e-Math.sin(Math.PI*e)*fly.up;lean=Math.max(-16,Math.min(16,(pos.x-x0)/Math.max(8,dt)*9));if(fly.k>=1)fly=null}
  else if(gap>60){calmN=real<30?calmN+1:0;if(calmN>=3||t-(frame.w||(frame.w=t))>900){fly={a:[pos.x,pos.y],b:H,k:0,d:Math.max(520,Math.min(1250,420+gap*.75)),up:Math.min(70,gap*.09)};calmN=0;frame.w=0}}
  else{frame.w=0;const k=1-Math.exp(-dt/90);pos.x+=(H[0]-pos.x)*k;pos.y+=(H[1]-pos.y)*k}
  tilt+=(lean-tilt)*(1-Math.exp(-dt/110));const wob=motion(t),bob=(still?0:Math.sin(t/620)*4)-hop;bt.style.transform=`translate3d(${pos.x.toFixed(2)}px,${(pos.y+bob).toFixed(2)}px,0) rotate(${(tilt+wob).toFixed(2)}deg)`;
  if(guide&&guide.r){const r=guide.r,cx=pos.x+s/2;aim(Math.max(r.left,Math.min(r.right,cx)),r.top+r.height/2)}else if(fly){look.tx=Math.sign(fly.b[0]-fly.a[0])*.8;look.ty=0}else if(t-lastMove>5000&&!still){look.tx=Math.sin(t/1900)*.45;look.ty=Math.sin(t/2700)*.2}
  const lk=1-Math.exp(-dt/150);look.x+=(look.tx-look.x)*lk;look.y+=(look.ty-look.y)*lk;if(t>nextBlink){const d=(t-nextBlink)/170;blink=d<1?Math.sin(d*Math.PI):0;if(d>=1)nextBlink=t+1800+Math.random()*3200}
  // the face itself needs fewer repaints when nothing is going on
  if(fly||blink||act||t<talk||t<moodT||Math.abs(look.tx-look.x)+Math.abs(look.ty-look.y)>.01||t-lastPaint>60){paint(t);lastPaint=t}
  if(guide)track();if(tip.classList.contains('on'))tipAt()}
 let tilt=0;
 function wake(){if(!raf&&!hidden&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}}
 function aim(x,y){const s=bt.offsetWidth/2,dx=x-pos.x-s,dy=y-pos.y-s,d=Math.hypot(dx,dy)||1,m=Math.min(1,d/220);look.tx=dx/d*m;look.ty=dy/d*m}
 const seen=e=>{if(e.pointerType==='touch'&&e.type==='pointermove')return;lastMove=performance.now();if(!(guide&&guide.r))aim(e.clientX,e.clientY)};
 addEventListener('pointermove',seen,{passive:true});addEventListener('pointerdown',seen,{passive:true});document.addEventListener('visibilitychange',wake);addEventListener('resize',placeFixed);
 function tipAt(){const s=bt.offsetWidth,w=tip.offsetWidth,h=tip.offsetHeight;let x=pos.x+s/2-w/2,y=pos.y-h-2;if(y<8){y=pos.y+s+2}const r=guide&&guide.r;if(r&&r.width<innerWidth*.4){const at=guide.s[guide.i].at,L=at?at==='below':r.left>innerWidth/2,X=at?20:L?r.left-10-s-w-8:r.right+10+s+8;if(X>=8&&X+w<=innerWidth-8){x=L?pos.x-w-8:pos.x+s+8;y=pos.y+s/2-h/2;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x))+'px';tip.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+'px';return}}if(r&&r.width<innerWidth*.4&&x<r.right&&x+w>r.left&&y<r.bottom&&y+h>r.top){y=r.bottom+10;if(y+h>innerHeight-8)y=r.top-h-10}tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x))+'px';tip.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+'px'}
 // hover: now and then he pulls a face, with a small move. Never the same twice in a row, never while he is busy.
 let turn=0,hop=0,act=null,nextFace=0,lastFace='';
 const FACES=[['wink','nod'],['tongue','wiggle'],['wow','hop'],['love','hop'],['dizzy','spin'],['squint','wiggle'],['happy','spin']];
 bt.addEventListener('pointerenter',e=>{const now=performance.now();if(e.pointerType!=='mouse'||open||guide||fly||now<nextFace||now<moodT)return;if(Math.random()<.35){nextFace=now+2500;return}
  const L=FACES.filter(f=>f[0]!==lastFace),f=L[Math.floor(Math.random()*L.length)];face(f[0],f[1]);nextFace=now+9000+Math.random()*9000});
 function face(m,a){snd(m);lastFace=mood=m;moodT=performance.now()+(m==='dizzy'?1900:1500);act=still?null:{a,t:performance.now()}}
 function motion(t){turn=hop=0;if(!act)return 0;const D={spin:760,hop:620,wiggle:700,nod:520}[act.a],k=(t-act.t)/D;if(k>=1){act=null;return 0}if(act.a==='spin'){turn=ease(k)*Math.PI*2;return 0}if(act.a==='hop'){hop=Math.abs(Math.sin(k*Math.PI*2))*(1-k)*22;return 0}return act.a==='nod'?Math.sin(k*Math.PI)*12:Math.sin(k*Math.PI*6)*(1-k)*11}
 const cheer=(ms=1300)=>{mood='happy';moodT=performance.now()+ms},speak=(ms=1600)=>{talk=performance.now()+ms};
 // ---- panel
 const chip=id=>{let t,extra='';if(SP[id])t=SP[id].q;else if(id[0]==='k'){const p=STORE.byId(id.slice(2));if(!p)return'';t=p.title;extra=p.price==null?'':`<b>${STORE.onSale(p)?`<s>${esc(STORE.amt(p.price,p))}</s><span class="r">${esc(STORE.price(p))}</span>`:esc(STORE.price(p))}</b>`}else{const e=byId(id);if(!e)return'';t=e.q}return`<button type="button" data-vq="${esc(id)}"><span>${esc(t)}</span>${extra}</button>`};
 function shell(body,back){pn.innerHTML=`<div class="vh"><b>Vibo</b><button type="button" data-vsnd aria-label="Sounds" aria-pressed="${SFX.on()}" style="display:grid;place-items:center;padding:0">${IC_SND(SFX.on())}</button><button type="button" data-vclose aria-label="Close">✕</button></div><div class="vb" aria-live="polite">${body}</div><div class="vz"><button type="button" ${back?'data-vback':'data-vall'}>${back?u('back'):u('more')}</button><button type="button" data-vhide>${u('hide')}</button></div>`;pn.querySelector('.vb').scrollTop=0;placeFixed()}
 let view=null;const top=()=>{view=top;shell(`<p>${esc(u('hi'))}</p><div class="vc">${(TOP[S.route]||TOP.home).map(chip).join('')}</div>`)};
 const all=()=>{view=all;const sec=g=>KB.filter(e=>e.g===g).map(e=>chip(e.id)).join('')+(g==='store'?Object.keys(SP).filter(k=>k[0]==='p').map(chip).join(''):'');shell(Object.keys(GR).map(g=>`<div class="vl">${esc(GR[g])}</div><div class="vc">${sec(g)}</div>`).join('')+`<div class="vl">EVERY PACK</div><div class="vc">${packs().map(p=>chip('k:'+p.id)).join('')}</div>`,1)};
 // the conversation: every pick adds a question and its answer, and ends with the next questions
 let log=[];
 function bubble(m,i,lastM){const r=m.r,e=r&&r.e,steps=e&&e.s,desk=e&&e.st&&phone();
  const act=r?[steps&&!desk?`<button type="button" data-vshow="${i}">${u('show')}</button>`:'',e&&e.link?`<button type="button" class="${steps?'w':''}" data-vgo="${esc(e.link[0])}">${esc(e.link[1])}</button>`:'',r.prod?`<button type="button" data-vprod="${esc(r.prod)}">${u('open')}</button>`:''].join(''):'';
  return`<div class="vq">${esc(m.t?m.t:m.q)}</div><div class="va"${lastM?' data-last':''}><p>${esc(r.a)}</p>${desk?`<p>${esc(u('desk'))}</p>`:''}${r&&r.list&&r.list.length?`<ul dir="ltr" style="text-align:left">${r.list.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${lastM&&r&&r.packs?`<div class="vc">${r.packs.map(k=>chip('k:'+k)).join('')}</div>`:''}${act?`<div class="vg">${act}</div>`:''}</div>`}
 function thread(){view=thread;const m=log[log.length-1],r=m.r,asked=new Set(log.map(x=>x.id));let rel=(r?r.rel||[]:TOP[S.route]||TOP.home).filter(k=>!asked.has(k)).slice(0,4);if(log.length>2&&!asked.has('contact')&&!rel.includes('contact'))rel=[...rel.slice(0,3),'contact'];if(!rel.length)rel=(TOP[S.route]||TOP.home).filter(k=>k!==m.id).slice(0,3);
  shell(log.map((x,i)=>bubble(x,i,i===log.length-1)).join('')+(rel.length?`<div class="vl">${u('rel')}</div><div class="vc">${rel.map(chip).join('')}</div>`:''),1);
  const B=pn.querySelector('.vb'),q=[...B.querySelectorAll('.vq')].pop();if(q)B.scrollTop=q.offsetTop-B.offsetTop-10}
 function show(q,r,id,t){log.push({q,r,id,t});if(log.length>12)log.shift();speak();thread()}
 function pick(id){if(SP[id])return show('',SP[id].f(),id,SP[id].q);if(id.startsWith('k:')){const p=STORE.byId(id.slice(2));return show(p.title,packAns(p),id)}const e=byId(id);show('',kb(e),id,e.q)}
 const load=()=>typeof STORE!=='undefined'?STORE.load().catch(()=>{}):Promise.resolve();
 function setOpen(v){open=v;pn.classList.toggle('on',v);bt.setAttribute('aria-expanded',v);bt.setAttribute('aria-label',v?'Close Vibo':'Ask Vibo');if(v){hideTip();LSS('met',1);const A=document.querySelector('#a2hsX');if(A)A.click();cheer();load().then(()=>{if(open&&view===top)top()});log.length?thread():top()}}
 function setHidden(v){hidden=v;LSS('hidden',v);stop();setOpen(false);bt.style.display=v?'none':'';xb.style.display=v?'':'none';hideTip();placeFixed();if(!v){pos.x=-1;cheer();wake()}}
 function hideTip(){tip.classList.remove('on','go')}
 // ---- guided steps
 const find=t=>typeof t==='function'?t():[...document.querySelectorAll(t)].find(e=>e.offsetParent||e.tagName==='CANVAS');
 function track(){const s=guide.s[guide.i],el=find(s.t);if(!el){if(document.querySelector('#modal.open #auF,#modal.open #proNo')){stop();return}const n=performance.now();guide.miss=guide.miss||n;guide.r=null;ring.style.display='none';if(n-guide.miss>2800)stop();return}guide.miss=0;guide.el=el;const r=guide.r=el.getBoundingClientRect(),g=r.width>innerWidth*.4?-6:5;Object.assign(ring.style,{display:'block',left:r.left-g+'px',top:r.top-g+'px',width:r.width+2*g+'px',height:r.height+2*g+'px'})}
 function step(i){if(!guide)return;while(i<guide.s.length&&guide.s[i].skip&&guide.s[i].skip())i++;if(i>=guide.s.length)return finish();guide.i=i;guide.miss=0;if(i)snd('Step');if(guide.s[i].on)guide.s[i].on();const s=guide.s[i],lastS=i===guide.s.length-1;tip.innerHTML=`${esc(s.x)}<div class="vg"><button type="button" data-vnext>${lastS?u('done'):u('next')}</button>${lastS?'':`<button type="button" class="w" data-vstop>${u('stop')}</button>`}</div>`;tip.classList.add('on','go');speak();setTimeout(()=>{if(!guide)return;const el=find(s.t);if(el&&el.scrollIntoView&&el.tagName!=='CANVAS'&&el.getBoundingClientRect().height<innerHeight*.6)el.scrollIntoView({block:'nearest',behavior:still?'auto':'smooth'})},60)}
 function begin(e){setOpen(false);const run=()=>{guide={s:e.s,i:0};bt.classList.add('go');if(e.pre)try{setSel([]);document.activeElement&&document.activeElement.blur()}catch(x){}step(0)};const want=e.st?'#studio':e.go;if(want&&location.hash!==want){location.hash=want;setTimeout(run,450)}else run()}
 function finish(){snd('Done');cheer(1800);stop()}
 function stop(){guide=null;bt.classList.remove('go');ring.style.display='none';hideTip()}
 // a click on the ringed control moves the guide on
 document.addEventListener('click',ev=>{if(!guide||!guide.el||tip.contains(ev.target)||bt.contains(ev.target))return;const big=guide.el.id==='vc'||guide.el.id==='props'||guide.el.id==='libBody';if(!big&&guide.el.contains(ev.target)){const i=guide.i;setTimeout(()=>{if(guide&&guide.i===i)step(i+1)},260)}},true);
 // 'Click a shape' moves on by itself once a shape is selected
 document.addEventListener('pointerup',ev=>{if(!guide||!guide.s[guide.i].sel||ev.target.id!=='vc')return;const i=guide.i;setTimeout(()=>{try{if(guide&&guide.i===i&&selList().length)step(i+1)}catch(e){}},420)},true);
 addEventListener('hashchange',()=>{if(guide)setTimeout(()=>{if(guide&&!find(guide.s[guide.i].t))stop()},900);if(open&&view===top)setTimeout(top,60);setTimeout(placeFixed,80)});
 addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(open){setOpen(false);bt.focus()}else if(guide)stop()});
 bt.onclick=()=>{if(guide){snd('Close');return stop()}snd(open?'Close':'Open');setOpen(!open)};xb.onclick=()=>setHidden(false);xb.setAttribute('aria-label','Show Vibo');xb.title='Vibo';
 tip.onclick=e=>{const t=e.target.closest('button');if(t&&t.dataset.vnext!==undefined){const g=guide&&guide.s[guide.i].go;if(g)g();step(guide?guide.i+1:0)}else if(t)stop();else if(!guide){setOpen(true)}};
 pn.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()});
 pn.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(!('vclose'in d||'vhide'in d||'vsnd'in d))snd('Tap');if(d.vq)pick(d.vq);else if('vclose'in d){snd('Close');setOpen(false)}else if('vsnd'in d){SFX.toggle();b.innerHTML=IC_SND(SFX.on());b.setAttribute('aria-pressed',SFX.on());const x=$('#sfxB');if(x){x.innerHTML=IC_SND(SFX.on());x.setAttribute('aria-pressed',SFX.on())}}else if('vall'in d)load().then(all);else if('vback'in d){log=[];top()}else if('vhide'in d)setHidden(true);else if('vshow'in d)begin(log[+d.vshow].r.e);else if(d.vgo==='tut'){setOpen(false);TUT.open(TUT.here())}else if(d.vgo){setOpen(false);if(d.vgo[0]==='#')location.hash=d.vgo;else window.open(d.vgo,'_blank','noopener')}else if(d.vprod){setOpen(false);const id=d.vprod,go=()=>openProduct(id);if(S.route!=='store'){location.hash='#store';setTimeout(go,350)}else go()}});
 // ---- remarks: short, rare, computer only. One line per kind of action, at least GAP apart, never while something is open.
 const SAY={
  box:["Nice box. I'm a fan of boxes.","Is that my cousin?"],
  boxes:["Ten shapes already. Someone's in the zone.","That's a lot of cubes. I feel at home."],
  wall:["Great wall. Not THE Great Wall, but great."],
  roof:["Finally, a roof. It was getting windy."],
  stairs:["Stairs! I can't use them. No legs."],
  glass:["Glass. Please don't fly me into it.","Oh, glass. So fancy."],
  coral:["Coral. Bold. I like you."],
  violet:["Violet? Now you're just being nice to me."],
  wood:["Wood. I can almost smell it."],
  colour:["Great colour. The client will ask for beige anyway.","Good eye!"],
  tree:["A tree! The birds say thanks."],
  trees:["Is this a house or a forest? I love it."],
  car:["Nice car. I still don't have a licence."],
  pool:["A pool! I'd jump in, but I'm a cube."],
  umbrella:["Shade! Someone thinks about people."],
  person:["Someone moved in already!"],
  label:["Now everyone knows what that is. Even the contractor."],
  tall:["That's tall. Did you ask the municipality?"],
  undo:["It's okay. I didn't see anything.","Version 1, version 2, version final, final-final…"],
  del:["Gone. It was a good box."],
  clear:["Fresh start. I like the courage."],
  sun:["You control the sun. No pressure."],
  wire:["X-ray mode. I feel exposed."],
  shot:["Smile! …I meant the house."],
  save:["That one goes on the wall."],
  like:["You just made someone's day.","Good taste!"],
  remix:["Same house, your rules."],
  follow:["A new friend!"],
  publish:["It's out in the world. I'm so proud."],
  long:["You've been at it a while. Water? Coffee?"]};
 const GAP=50000;let lastSay=0,said={},saidN=0,quipT=0;const pend=[];
 function say(k,p=1){if(!SAY[k]||hidden||open||guide||phone()||saidN>=12||Math.random()>p)return;const now=performance.now(),i=said[k]||0;if(i>=SAY[k].length||now-lastSay<GAP&&lastSay)return;if(document.querySelector('#modal.open')&&k!=='save'&&k!=='shot')return;if(ST&&ST.phase)return;
  lastSay=now;said[k]=i+1;saidN++;tip.textContent=SAY[k][i];snd('Say');tip.style.cursor='pointer';tip.classList.add('on');cheer(1600);speak(1500);clearTimeout(quipT);quipT=setTimeout(()=>{if(!guide)hideTip();tip.style.cursor=''},4600)}
 // what changed in the scene since the last look
 let B0=null;const cnt=()=>{const c={n:0,mat:{},ak:{},nm:{},ids:new Set(),tall:0,m:new Map()};const g=new Set();for(const o of ST.scene||[]){c.ids.add(o.id);c.m.set(o.id,o.mat+'|'+(o.color||''));if(o.g){if(g.has(o.g))continue;g.add(o.g);c.ak[o.ak]=(c.ak[o.ak]||0)+1}else if(o.type==='tree')c.ak.tree=(c.ak.tree||0)+1;else if(o.type==='label')c.ak.label=(c.ak.label||0)+1;else{c.n++;c.nm[o.name]=(c.nm[o.name]||0)+1;if(o.h>=12)c.tall++}}return c};
 function watch(){if(typeof ST==='undefined'||S.route!=='studio'||phone()||hidden){B0=null;return}if(ST.phase||document.hidden)return;const c=cnt(),b=B0;B0=c;if(!b)return;const add=[...c.ids].filter(i=>!b.ids.has(i)).length,gone=[...b.ids].filter(i=>!c.ids.has(i)).length;
  if(add&&gone>2)return; // a template or undo replaced the scene
  if(gone>4&&c.ids.size<=1)return say('clear');if(gone&&!add)return say('del',.35);
  if(add){for(const k of['tree','car','pool','umbrella','person','label'])if((c.ak[k]||0)>(b.ak[k]||0))return say(k==='tree'&&c.ak.tree>6?'trees':k);if(c.tall>b.tall)return say('tall');for(const [n,k] of[['Roof','roof'],['Stairs','stairs'],['Wall','wall'],['Glass','glass']])if((c.nm[n]||0)>(b.nm[n]||0))return say(k,.7);if(c.n>b.n)return say(c.n>=12?'boxes':'box',.6);return}
  for(const [i,v] of c.m)if(b.m.has(i)&&b.m.get(i)!==v){const m=v.split('|')[0];return say(SAY[m]?m:'colour',.7)}}
 setInterval(watch,900);let t0=performance.now();setInterval(()=>{if(S.route==='studio'&&performance.now()-t0>25*60000&&performance.now()-lastMove<60000){say('long');t0=performance.now()}},30000);
 document.addEventListener('click',e=>{const q=s=>e.target.closest(s);if(q('#undoB'))say('undo',.4);else if(q('[data-mode="wire"]'))say('wire');else if(q('#dl,#vdl'))setTimeout(()=>say('save'),900);else if(q('[data-vote]')&&S.user&&!S.voted[q('[data-vote]').dataset.vote])setTimeout(()=>say('like'),700);else if(q('[data-remix]')&&S.user)setTimeout(()=>say('remix'),1200);else if(q('[data-follow]')&&S.user)setTimeout(()=>say('follow'),500)},true);
 document.addEventListener('change',e=>{if(e.target.id==='sunAz'||e.target.id==='sunAlt')say('sun')},true);
 bt.style.display=hidden?'none':'';xb.style.display=hidden?'':'none';bt.setAttribute('aria-label','Ask Vibo');wake();setTimeout(placeFixed,200);
 if(!hidden&&!LSG('met',0))setTimeout(()=>{if(open||guide||hidden||document.querySelector('#modal.open,#a2hs'))return;tip.textContent=u('ask');tip.style.cursor='pointer';tip.classList.add('on');cheer();speak();setTimeout(()=>{if(!guide)hideTip();tip.style.cursor=''},6000)},4500);
 return{say,face,get mood(){return performance.now()<moodT?mood:''},ids:()=>[...KB.map(e=>e.id),...Object.keys(SP),...packs().map(p=>'k:'+p.id)],pick,open:()=>setOpen(true),hide:()=>setHidden(true),show:()=>setHidden(false)}})();
