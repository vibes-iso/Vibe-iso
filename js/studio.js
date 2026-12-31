/* ================= STUDIO ================= */
const ST={scene:SCN.load(store.get('scene',null))||TEMPLATES.villa(),sel:null,multi:[],mode:'shadow',az:45,el:35.26,sun:{az:135,alt:45},tab:'shapes',zoom:1,pan:[0,0],undo:[],redo:[],title:store.get('title','Courtyard House')};
ST.scene.forEach(o=>{if(!o.id)o.id=nid()});
const LIB={shapes:[['Box','white',[4,4,3]],['Wall','coral',[6,.3,3.5]],['Wall + opening','white',[6,.3,3.2]],['Slab','sand',[12,10,.4]],['Glass','glass',[6,4,3]],['Roof','ink',[8,6,.4]],['Column','ink',[.4,.4,3]],['Cylinder','white',[3,3,4]],['L-shape','white',[8,6,3]],['Stairs','concrete',[3,1.2,0]]],
 materials:Object.keys(MATNAME).map(k=>[MATNAME[k],k]),
 assets:[['Label arrow','label',[0]],['Arrow','label',[0],null,'pro',{dk:'arrow',st:'solid'}],['Wind','label',[0],null,'pro',{dk:'wind'}],['Zone','label',[0],null,'pro',{dk:'zone',text:'Public'}],['Level mark','label',[0],null,'pro',{dk:'level'}],['Tag','label',[0],null,'pro',{dk:'tag',text:'Entry',dz:1.6}],['Tree','tree',[1.2]],['Small tree','tree',[.7]],['Car','coral',[0],'car'],['Van','white',[0],'van'],['Bench','wood',[0],'bench'],['Pool','water',[0],'pool'],['Planter','concrete',[0],'planter'],['Round planter','concrete',[0],'roundPlanter'],['Umbrella','coral',[0],'umbrella'],['Street lamp','ink',[0],'lamp'],['Person','coral',[0],'person','pro'],['Pergola','wood',[0],'pergola','pro'],['Timbers','wood',[0],'timbers','pro'],['Fountain','concrete',[0],'fountain','pro'],['Rock','concrete',[0],'rock','pro'],['Slat fence','wood',[0],'slatFence','pro'],['Flag pole','coral',[0],'flag','pro'],['Tower crane','coral',[0],'crane','pro']]};
const snap=v=>Math.round(v*2)/2;
function commit(){ST.undo.push(JSON.stringify(ST.scene));if(ST.undo.length>60)ST.undo.shift();ST.redo=[]}
// ---------- PROG: everybody can use the Pro pieces in the Studio; they only count when a snapshot is taken ----------
// Pieces placed from a PRO tile carry pro:1 (templates do not). Without Pro, the visitor goes Pro or takes the shot without them:
// they are hidden while the snapshot window is open (phid) and come back when it closes.
const PROG=(()=>{const list=()=>ST.scene.filter(o=>o.pro&&!o.hidden),nm=o=>o.type==='label'?({arrow:'Arrow',wind:'Wind',zone:'Zone',level:'Level mark',tag:'Tag'}[o.dk]||'Label'):o.gname||o.name;
 const show=()=>{let n=0;for(const o of ST.scene)if(o.phid){delete o.phid;delete o.hidden;n++}return n},hide=()=>list().forEach(o=>{o.hidden=true;o.phid=1});
 function gate(go){const L=list();if(!L.length||store.get('pro',false)){go();return}
  const seen=new Set(),names=[],cnt=L.reduce((n,o)=>{const k=o.g||o.id;if(seen.has(k))return n;seen.add(k);if(!names.includes(nm(o)))names.push(nm(o));return n+1},0),list3=names.slice(0,4).join(', ')+(names.length>4?' and more':'');
  $('#mbox').innerHTML=`<div class="l" style="justify-content:center;background:var(--violet);color:var(--white)"><div class="lbl">VIBE ISO PRO</div><h2 style="font-size:56px;letter-spacing:-2px">NICE<br><span style="color:var(--lilac)">TASTE.</span></h2><p style="max-width:360px">You picked some of our Pro pieces. They look great in there.</p></div>
  <div class="r" style="gap:16px;justify-content:center"><div style="display:flex;align-items:flex-start"><b style="font-size:24px;line-height:1.15;letter-spacing:-.5px">Your design has ${cnt} Pro ${cnt>1?'pieces':'piece'}</b><button class="ico x" data-close aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" stroke="#15131A" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
  <div style="display:flex;gap:6px;flex-wrap:wrap">${names.map(n=>`<span class="chip" style="cursor:default;display:inline-flex;align-items:center">${esc(n)}</span>`).join('')}</div>
  <p style="margin:0;font-weight:600;font-size:16px;line-height:1.5">To keep ${cnt>1?'them':'it'} in your snapshot you need Pro. Or take the snapshot without ${cnt>1?'them':'it'}. Your design stays the same either way.</p>
  <a class="btn pri" href="#pro" style="min-height:54px">See Pro →</a><button class="btn" id="proNo" style="min-height:54px">Snapshot without ${cnt>1?'them':'it'}</button></div>`;
  $('#mbox').onclick=null;$('#mbox').oninput=null;$('#modal').classList.add('open');$('#proNo').onclick=()=>{hide();go()}}
 return{gate,show,list}})();
PROG.show();
// ---------- RESUME: keeps the work while someone logs in, also when Google or the email link reloads the page ----------
const RESUME=(()=>{const PAGE=Math.random().toString(36).slice(2),MAX=24*36e5;
 const get=()=>{const r=store.get('resume',null);return r&&Date.now()-r.t<MAX?r:null},clear=()=>store.set('resume',null);
 function keep(){saveScene();store.set('resume',{t:Date.now(),p:PAGE,mode:ST.mode,az:ST.az,el:ST.el,sun:{...ST.sun},zoom:ST.zoom,pan:ST.pan.slice(),view:ST.view,tab:ST.tab,undo:ST.undo.slice(-15)})}
 // right after a reload: same view, same undo steps
 function restore(){const r=get();if(!r||r.p===PAGE)return;for(const k of['mode','az','el','sun','zoom','pan','view','tab'])if(r[k]!=null)ST[k]=r[k];ST.undo=r.undo||[]}
 function open(){let n=0;const go=()=>{if(S.route==='studio'&&api.shoot&&document.querySelector('#shotB')){if(document.querySelector('#modal.open'))closeModal();api.shoot()}else if(n++<20)setTimeout(go,150)};if((location.hash||'')!=='#studio')location.hash='#studio';setTimeout(go,120)}
 // back from Google or from the email link: go to the Studio, and open the snapshot if the login worked
 function back(){const r=get();if(!r||r.p===PAGE)return;if(isMobile()){clear();return}if(S.user){clear();saveScene();open();toast('Your work is right here ✓')}else if(Date.now()-r.t<6e5&&store.get('oauthHi',0)){store.set('oauthHi',0);clear();location.hash='#studio'}}
 const api={keep,restore,open,back,clear,shoot:null};return api})();
function saveScene(){store.set('scene',SCN.pack(ST.scene));store.set('title',ST.title);if(CLOUD.on)CLOUD.saveDraft()}
function selObj(){return ST.scene.find(o=>o.id===ST.sel)}
function selList(){const ids=ST.multi.length?ST.multi:(ST.sel?[ST.sel]:[]);return ST.scene.filter(o=>ids.includes(o.id))}
function objName(o){return o.name||(o.type==='tree'?'Tree':o.type==='label'&&o.dk&&o.dk!=='tag'?({arrow:'Arrow',wind:'Wind',zone:'Zone',level:'Level mark'}[o.dk]+(o.text?': '+o.text:'')):o.type==='label'?(o.dk==='tag'?'Tag: ':'Label: ')+(o.text||''):o.type==='cyl'?'Cylinder':MATNAME[o.mat]||'Box')}
function groupOf(id){const o=ST.scene.find(q=>q.id===id);return o&&o.g?ST.scene.filter(q=>q.g===o.g).map(q=>q.id):[id]}
function expandGroups(ids){const out=[];for(const id of ids)for(const m of groupOf(id))if(!out.includes(m))out.push(m);return out}
function isOneGroup(L){return L.length>1&&L[0].g&&L.every(o=>o.g===L[0].g)&&ST.scene.filter(o=>o.g===L[0].g).length===L.length}
function cloneWithGroups(list,dx,dy){const map={};return list.map(o=>{const c=Object.assign(JSON.parse(JSON.stringify(o)),{id:nid(),x:o.x+dx,y:o.y+dy});if(o.g){map[o.g]=map[o.g]||('g'+nid());c.g=map[o.g]}return c})}
function setSel(ids){const lk=new Set((ST.scene||[]).filter(o=>o.locked).map(o=>o.id));ids=ids.filter(i=>!lk.has(i));ST.multi=ids.slice();ST.sel=ids.length?ids[ids.length-1]:null}
function expandShape(name,g){const r10=v=>Math.round(v*100)/100;
 if(name==='Cylinder'){const d=Math.min(g.w,g.l);return[{id:nid(),type:'cyl',x:g.x+(g.w-d)/2,y:g.y+(g.l-d)/2,z:g.z,w:d,l:d,h:g.h,mat:g.mat,name:'Cylinder'}]}
 if(name==='L-shape'){const a=Math.max(.5,r10(g.l*.45)),b=Math.max(.5,r10(g.w*.45));return[B(g.x,g.y,g.z,g.w,a,g.h,g.mat,{name:'L-shape A'}),B(g.x,g.y+a,g.z,b,Math.max(.1,g.l-a),g.h,g.mat,{name:'L-shape B'})]}
 if(name==='Wall + opening'){const along=g.w>=g.l,L=along?g.w:g.l,T=along?g.l:g.w,ow=Math.min(L*.4,Math.max(.9,L*.3)),oh=Math.min(g.h*.72,2.4),p=(L-ow)/2,mk=(o,len,z,h,n)=>along?B(g.x+o,g.y,z,len,T,h,g.mat,{name:n}):B(g.x,g.y+o,z,T,len,h,g.mat,{name:n});
  return[mk(0,p,g.z,g.h,'Pier'),mk(p+ow,p,g.z,g.h,'Pier'),mk(p,ow,g.z+oh,Math.max(.1,g.h-oh),'Lintel')]}
 return null}

// rotate a selection 90° around its centre (boxes stay axis-aligned: swap W and L)

function placeZ(x,y,w,l){let z=0;for(const r of ST.scene){if(r.type!=='box'||r.hidden)continue;if(overlap2({x0:x,y0:y,x1:x+w,y1:y+l},items(r)))z=Math.max(z,r.z+r.h)}return z}
function studio(){ST.drawCube=null;if(isMobile()){app.innerHTML=`<section class="wrap sec" style="min-height:60vh;display:grid;place-items:center;text-align:center"><div class="panel" style="max-width:420px"><h2 style="font-size:36px">BUILD ON <span class="v">DESKTOP.</span></h2><p>The Studio needs a mouse and a bigger screen. Open VIBE ISO on your laptop — meanwhile, explore the feed.</p><a class="btn pri" href="#feed">EXPLORE THE FEED →</a></div></section>`;return}
 const IC={undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>',redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 000 10h3"/>'};
 const ib=(id,lab,ic)=>`<button class="ico" id="${id}" aria-label="${lab}" title="${lab}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15131A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ic}</svg></button>`;
 app.innerHTML=`<div class="studio">
 <aside class="lib" aria-label="Library"><div class="tabs" role="tablist">${[['shapes','SHAPES'],['materials','MATERIAL'],['assets','ASSETS'],['layers','LAYERS']].map(([k,l])=>`<button class="${ST.tab===k?'on':''}" data-stab="${k}">${l}</button>`).join('')}</div><div id="libBody"></div></aside>
 <section class="vp grid" id="vp" aria-label="Viewport"><canvas id="vc"></canvas>
  <div class="vtool cube" style="padding:8px"><canvas id="cubeCv" width="280" height="280" style="width:140px;height:140px;cursor:grab;touch-action:none" role="img" aria-label="View cube: click a face, edge or corner to snap; drag to orbit"></canvas></div>
  <div class="vtool vmode" style="top:14px;left:50%;transform:translateX(-50%)"><div class="seg" role="radiogroup" aria-label="Render style">${[['simple','SIMPLE'],['shadow','SHADOW'],['wire','WIREFRAME']].map(([k,l])=>`<button data-mode="${k}" class="${ST.mode===k?'on':''}">${l}</button>`).join('')}</div></div>
  <div class="vtool" style="top:14px;right:14px">${ib('undoB','Undo (Ctrl+Z)',IC.undo)}${ib('redoB','Redo (Ctrl+Y)',IC.redo)}<button class="ico" id="sfxB" aria-label="Sound effects" aria-pressed="${SFX.on()}" title="Sound effects">${IC_SND(SFX.on())}</button><button class="ico" id="keysB" aria-label="Keyboard shortcuts" title="Shortcuts (?)" style="font-weight:900">?</button><button class="btn pri" id="shotB">Snapshot</button></div>
  <div class="vtool" style="right:18px;top:50%;transform:translateY(-50%);flex-direction:column;gap:8px;background:rgba(251,249,245,.92);border:2px solid var(--ink);border-radius:999px;padding:10px 6px">
   <button class="ico" style="width:34px;height:34px;box-shadow:none" data-zoom="1.2" aria-label="Zoom in">+</button>
   <input type="range" id="zoomR" min="0" max="100" aria-label="Zoom" style="writing-mode:vertical-lr;direction:rtl;height:170px;width:22px;accent-color:#6A3DF5">
   <button class="ico" style="width:34px;height:34px;box-shadow:none" data-zoom="0.83" aria-label="Zoom out">−</button>
   <button class="ico" style="width:34px;height:34px;box-shadow:none;font-size:10px;font-weight:900" data-fit aria-label="Fit view">FIT</button></div>
  <div class="vtool" id="toolHint" style="display:none;top:70px;left:50%;transform:translateX(-50%);background:var(--violet);color:var(--white);border:2px solid var(--ink);border-radius:999px;padding:8px 8px 8px 18px;font-size:13px;font-weight:800;box-shadow:4px 4px 0 var(--ink)"><span></span><button class="btn sm" id="toolX" style="box-shadow:none">Esc</button></div>
  <div class="vtool" id="keys" style="display:none;top:68px;left:50%;transform:translateX(-50%);flex-direction:column;align-items:stretch;gap:0;background:var(--white);border:2px solid var(--ink);border-radius:14px;box-shadow:6px 6px 0 var(--ink);padding:14px 18px;width:min(620px,calc(100% - 40px));font-size:13px;z-index:5">
   <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span class="lbl">SHORTCUTS</span>${typeof TUT!=='undefined'&&TUT.on?'<button class="btn sm pri" data-tut="0" id="tutB" style="box-shadow:none;margin-left:auto;margin-right:8px">▶ Tutorial</button>':''}<button class="btn sm" id="keysX" style="box-shadow:none">Close</button></div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:28px">
   ${[['Ctrl + Z / Y','Undo / redo'],['Ctrl + C / V','Copy / paste'],['Ctrl + D','Duplicate'],['Ctrl + A','Select all'],['Ctrl + G','Group / ungroup'],['Delete','Remove selected'],['Arrows','Move 0.5 m (Shift 0.1)'],['B','Draw a box'],['Esc','Cancel tool / deselect'],['Left-drag','Select several'],['Shift + click','Add / remove from selection'],['Right-drag','Orbit'],['Middle-drag','Pan'],['Q / E · T','Rotate 45° · top view'],['F · middle double-click','Fit view'],['1 2 3','Simple / shadow / wire'],['R','Rotate selection 90°'],['P','Snapshot']].map(([k,d])=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:5px 0;border-bottom:1px solid rgba(21,19,26,.1)"><kbd style="font:800 12px Inter;background:var(--cream);border:1.5px solid var(--ink);border-radius:6px;padding:2px 7px;white-space:nowrap">${k}</kbd><span style="font-weight:600;text-align:right">${d}</span></div>`).join('')}</div></div>
  <div class="vtool sun" id="sunBar"><span class="lbl" style="font-size:11px">SUN</span><label style="display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700">DIR<input type="range" min="0" max="360" value="${ST.sun.az}" id="sunAz"></label><label style="display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;padding-right:10px">HEIGHT<input type="range" min="15" max="80" value="${ST.sun.alt}" id="sunAlt"></label></div>
  <button class="ico" id="rotFloat" aria-label="Rotate 90°" title="Rotate 90° (R)" style="position:absolute;display:none;width:24px;height:24px;transform:translate(-50%,0);z-index:2;border-width:1.5px;box-shadow:none;background:rgba(251,249,245,.9)"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#15131A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/></svg></button>
  <div class="vtool hud" style="left:18px" id="hudL"></div><div class="vtool hud" style="right:18px">VIBE STUDIO</div></section>
 <aside class="props" id="props" aria-label="Properties"></aside></div>`;
 const vp=$('#vp'),cv=$('#vc'),ctx=cv.getContext('2d');let hits=[],cam=null,frozen=null,marquee=null;
 const dpr=()=>Math.min(2,devicePixelRatio||1);
 ST.resize=()=>{const r=vp.getBoundingClientRect(),d=dpr();cv.width=r.width*d;cv.height=r.height*d;render()};
 function fitView(){const d=dpr(),v=ST.scene.filter(o=>!o.hidden),f=fitCam(v.length?v:TEMPLATES.empty(),45,35.26,cv.width,cv.height,.7);ST.view={c:f.c,S:f.S/d}}
 function baseCam(){const d=dpr();if(!ST.view)fitView();return makeCam(ST.az,ST.el,ST.view.S*d*ST.zoom,cv.width/2+ST.pan[0]*d,cv.height/2+ST.pan[1]*d,ST.view.c)}
 function toPlane(X,Y,z,c=cam){const sx=(X-c.cx)/c.S,uy=-(Y-c.cy)/c.S-c.ce*(z-c.c[2]);const a=c.ca,b=-c.sa,p=-c.se*c.sa,q=-c.se*c.ca,det=a*q-b*p;if(Math.abs(det)<1e-6)return null;return[(sx*q-b*uy)/det+c.c[0],(a*uy-p*sx)/det+c.c[1]]}
 function surfacePoint(X,Y,o){const c=cam,sx=(X-c.cx)/c.S,uy=-(Y-c.cy)/c.S,r=[c.ca,-c.sa,0],u=[-c.se*c.sa,-c.se*c.ca,c.ce],d=c.d;
  const base=[c.c[0]+sx*r[0]+uy*u[0],c.c[1]+sx*r[1]+uy*u[1],c.c[2]+sx*r[2]+uy*u[2]];
  if(o){const k=items(o),lo=[k.x0,k.y0,k.z0],hi=[k.x1,k.y1,k.z1];let t0=-1e9,t1=1e9;for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-9){if(base[i]<lo[i]||base[i]>hi[i]){t0=1;t1=0;break}continue}let a=(lo[i]-base[i])/d[i],b=(hi[i]-base[i])/d[i];if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b)}
   if(t0<=t1)return[base[0]+t1*d[0],base[1]+t1*d[1],base[2]+t1*d[2]]}
  if(Math.abs(d[2])<1e-6)return null;const t=-base[2]/d[2];return[base[0]+t*d[0],base[1]+t*d[1],0]}
 // ---------- camera limits: zoom goes to the mouse, and the view never leaves the project ----------
 const zLim=()=>{const d=dpr();if(!ST.view)fitView();const W=cv.width/d||1000,H=cv.height/d||700,full=Math.min(W/((WORLD.x1-WORLD.x0)*1.45),H/((WORLD.y1-WORLD.y0)*.95));return[Math.min(.6,full/ST.view.S),Math.max(5,Math.min(W,H)/4/ST.view.S)]};
 const clampZ=z=>{const [a,b]=zLim();return Math.max(a,Math.min(b,z))};
 // the point under (mx,my), in css pixels, stays where it is on the screen
 function zoomAt(z,mx,my){const d=dpr(),W=cv.width/d,H=cv.height/d,k=(z=clampZ(z))/ST.zoom,x=(mx==null?W/2:mx)-W/2,y=(my==null?H/2:my)-H/2;ST.pan=[x-(x-ST.pan[0])*k,y-(y-ST.pan[1])*k];ST.zoom=z}
 // some piece of the project is always well inside the screen, so nobody can lose it, whatever the zoom or the angle
 function clampView(){const d=dpr(),c=baseCam(),X=cv.width/2,Y=cv.height/2,mx=cv.width*.27,my=cv.height*.24;let best=null,bd=1e18;
  for(const o of ST.scene){if(o.type==='label'||o.hidden)continue;const k=items(o),P=[];for(const x of[k.x0,k.x1])for(const y of[k.y0,k.y1])for(const z of[k.z0,k.z1])P.push(c.P(x,y,z));
   const H=hull(P);let pos=0,neg=0,nx=P[0][0],ny=P[0][1],nd=1e18;
   for(let i=0;i<H.length;i++){const p=H[i],q=H[(i+1)%H.length],ux=q[0]-p[0],uy=q[1]-p[1],cr=ux*(Y-p[1])-uy*(X-p[0]);if(cr>0)pos++;if(cr<0)neg++;
    const f=Math.max(0,Math.min(1,((X-p[0])*ux+(Y-p[1])*uy)/(ux*ux+uy*uy||1))),a=p[0]+ux*f,b=p[1]+uy*f,D=(a-X)**2+(b-Y)**2;if(D<nd){nd=D;nx=a;ny=b}}
   if(H.length>2&&(!pos||!neg))return;const sx=nx-Math.max(X-mx,Math.min(X+mx,nx)),sy=ny-Math.max(Y-my,Math.min(Y+my,ny)),D=sx*sx+sy*sy;if(D<1)return;if(D<bd){bd=D;best=[sx,sy]}}
  if(best)ST.pan=[ST.pan[0]-best[0]/d,ST.pan[1]-best[1]/d]}
 // turning the view goes around what is in the middle of the screen, not around the middle of the world
 function pivot(){if(!ST.pan[0]&&!ST.pan[1])return;const c=baseCam(),X=cv.width/2,Y=cv.height/2;let id=null;for(let i=hits.length-1;i>=0&&!id;i--)if(ctx.isPointInPath(hits[i][1],X,Y))id=hits[i][0];if(!id&&GLR.available()&&ST.pickData&&!frozen)id=GLR.pick(X,Y,ST.pickData,[]);const o=id&&ST.scene.find(q=>q.id===id);const old=cam;cam=c;const p=surfacePoint(X,Y,o&&o.type!=='label'?o:null);cam=old;if(!p||p.some(v=>!isFinite(v)||Math.abs(v)>120))return;ST.view={c:p,S:ST.view.S};ST.pan=[0,0]}
 let edgeT=0;const edgeMsg=()=>{const n=performance.now();if(n-edgeT>2500){edgeT=n;toast('That is the edge of the site')}};
 const keepIn=L=>{if(WORLD.keep(L))edgeMsg()};
 const room=n=>{if(ST.scene.length+n<=WORLD.max)return true;SFX.error();toast('This project is full. Delete a few pieces to add more');return false};
 const zr=$('#zoomR'),z2r=z=>{const [a,b]=zLim();return Math.round(Math.log(z/a)/Math.log(b/a)*100)},r2z=v=>{const [a,b]=zLim();return a*Math.pow(b/a,v/100)};
 function render(){if(!frozen){ST.zoom=clampZ(ST.zoom);clampView()}cam=frozen||baseCam();ctx.clearRect(0,0,cv.width,cv.height);const b=bounds(ST.scene);hits=[];const g=ST.ghost;
  draw(ctx,g?ST.scene.concat([g]):ST.scene,cam,{mode:ST.mode,sun:ST.sun,sel:g?g.id:selList().map(o=>o.id),hits,lw:2.4*dpr()*.9,grid:{edge:1,x0:WORLD.x0,x1:WORLD.x1,y0:WORLD.y0,y1:WORLD.y1}});
  ST.pickData=GLR.last;const d=dpr();
  if(g&&ST.label){ctx.font=`800 ${13*d}px Inter`;const t=ST.label,w=ctx.measureText(t).width+20*d,[lx,ly]=ST.labelAt;ctx.fillStyle='#15131A';ctx.beginPath();ctx.roundRect(lx+14*d,ly-34*d,w,26*d,13*d);ctx.fill();ctx.fillStyle='#F1ECE3';ctx.textAlign='left';ctx.fillText(t,lx+24*d,ly-16*d)}
  if(marquee){const [x0,y0,x1,y1]=marquee;ctx.fillStyle='rgba(106,61,245,.12)';ctx.fillRect(Math.min(x0,x1),Math.min(y0,y1),Math.abs(x1-x0),Math.abs(y1-y0));ctx.setLineDash([6*d,4*d]);ctx.lineWidth=1.5*d;ctx.strokeStyle='#6A3DF5';ctx.strokeRect(Math.min(x0,x1),Math.min(y0,y1),Math.abs(x1-x0),Math.abs(y1-y0));ctx.setLineDash([])}
  if(ST.tool&&ST.tool.it[1]==='label'&&!ST.phase&&ST.hoverPt){const q=cam.P(...ST.hoverPt);ctx.beginPath();ctx.arc(q[0],q[1],6*d,0,7);ctx.fillStyle='#6A3DF5';ctx.fill();ctx.lineWidth=2*d;ctx.strokeStyle='#FBF9F5';ctx.stroke()}
  const th=$('#toolHint');if(th){th.style.display=ST.tool?'flex':'none';if(ST.tool)th.querySelector('span').textContent=ST.tool.hint()}
  $('#sunBar').style.display=ST.mode==='shadow'?'flex':'none';$('#hudL').textContent=ST.el>80?'00 / PLAN':`${Math.round(((ST.az%360)+360)%360)}° · TILT ${Math.round(ST.el)}°`;
  const rf=$('#rotFloat'),Ls=selList();if(rf){if(!Ls.length||ST.tool||marquee||ST.dragMoved){rf.style.display='none'}else{let mnx=1e9,mxx=-1e9,mxy=-1e9;for(const o of Ls){const k=items(o);for(const a of[k.x0,k.x1])for(const b of[k.y0,k.y1])for(const c of[k.z0,k.z1]){const q=cam.P(a,b,c);mnx=Math.min(mnx,q[0]);mxx=Math.max(mxx,q[0]);mxy=Math.max(mxy,q[1])}}
   const W=cv.width/d,H=cv.height/d,x=Math.max(30,Math.min(W-30,(mnx+mxx)/2/d)),y=Math.min(H-110,mxy/d+8);rf.style.display='grid';rf.style.left=x+'px';rf.style.top=y+'px'}}
  if(document.activeElement!==zr)zr.value=z2r(ST.zoom);if(ST.drawCube)ST.drawCube();saveScene()}
 ST.render=render;
 // ---------- library ----------
 function lib(){const body=$('#libBody');
  if(ST.tab==='layers'){const ids=selList().map(o=>o.id),seen=new Set();
   const row=(o,ind)=>`<div class="lay ${ids.includes(o.id)?'on':''}" data-pick="${o.id}" style="${ind?'padding-left:34px':''}"><span style="width:16px;height:16px;flex:none;border:2px solid #15131A;border-radius:4px;background:${o.color||MAT[o.mat]}"></span><span class="nm" data-rename="${o.id}" title="Double-click to rename" style="flex:1">${esc(objName(o))}</span><button class="lockb ${o.locked?'on':''}" data-lock="${o.id}" aria-label="${o.locked?'Unlock':'Lock'}" title="${o.locked?'Locked — click to unlock':'Lock'}"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="${o.locked?'M8 11V7a4 4 0 0 1 8 0v4':'M8 11V7a4 4 0 0 1 7.5-2'}"/></svg></button><button class="btn sm" data-hide="${o.id}">${o.hidden?'Show':'Hide'}</button></div>`;
   let html='';for(const o of ST.scene){if(o.g){if(seen.has(o.g))continue;seen.add(o.g);const mem=ST.scene.filter(q=>q.g===o.g),on=mem.every(q=>ids.includes(q.id)),op=(ST.gopen||(ST.gopen=new Set())).has(o.g),gl=mem.every(q=>q.locked),gh=mem.every(q=>q.hidden);
     html+=`<div class="lay ${on?'on':''}" data-pick="${mem[0].id}" style="background:${on?'':'#F3EEFF'};border-top:1.5px solid rgba(21,19,26,.15)"><button class="gtog" data-gtog="${o.g}" aria-expanded="${op}" aria-label="${op?'Collapse':'Expand'} group" title="${op?'Collapse':'Show what\'s inside'}"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(${op?90:0}deg);transition:transform .2s"><path d="M9 5l7 7-7 7"/></svg></button><span class="lbl" style="font-size:9px;background:var(--violet);color:var(--white);border-radius:4px;padding:2px 5px;letter-spacing:1px">GROUP</span><span class="nm" data-grename="${o.g}" title="Double-click to rename" style="flex:1;font-weight:900">${esc(o.gname||'Group')}</span><span class="mute" style="font-size:11px">${mem.length}</span><button class="lockb ${gl?'on':''}" data-glock="${o.g}" aria-label="${gl?'Unlock':'Lock'} group" title="${gl?'Unlock group':'Lock group'}"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="${gl?'M8 11V7a4 4 0 0 1 8 0v4':'M8 11V7a4 4 0 0 1 7.5-2'}"/></svg></button><button class="btn sm" data-ghide="${o.g}">${gh?'Show':'Hide'}</button></div>`+(op?mem.map(q=>row(q,1)).join(''):'')}
    else html+=row(o,0)}
   body.innerHTML=html+`<div class="mute" style="padding:8px 14px;font-size:11px;font-weight:700">Double-click to rename</div>`;return}
  const L=LIB[ST.tab],n=selList().length;
  body.innerHTML=`<div class="lbl mute" style="padding:14px 14px 0;font-size:11px">${{shapes:'PICK A SHAPE · THEN DRAW ON THE GROUND',materials:n?`APPLIES TO ${n} SELECTED`:'SELECT SHAPES FIRST',assets:'PICK · THEN CLICK TO PLACE'}[ST.tab]}</div>
  ${ST.tab==='materials'?`<label style="display:flex;align-items:center;gap:10px;margin:12px 14px 0;padding:10px 12px;border:2px solid #15131A;border-radius:12px;font-weight:800;font-size:13px;cursor:pointer">Any colour<input type="color" id="libColor" value="${(selList()[0]&&(selList()[0].color||MAT[selList()[0].mat]))||'#6A3DF5'}" style="margin-left:auto;width:44px;height:32px;border:2px solid #15131A;border-radius:8px;padding:0;background:none"></label><button class="btn sm" id="resetColor" style="margin:10px 14px 0">Reset to material colour</button>`:''}
  <div class="tiles">${L.map((it,i)=>`<button class="tile ${ST.tool&&ST.tool.tab===ST.tab&&ST.tool.i===i?'on':''}" data-lib="${i}">${it[4]==='pro'?'<span class="probadge">PRO</span>':''}<canvas width="160" height="96"></canvas>${esc(it[0])}</button>`).join('')}</div>
  ${ST.tab==='shapes'?`<div style="margin:0 14px 14px;padding:12px;border:2px dashed #15131A;border-radius:12px;font-size:12px;font-weight:600;line-height:1.5">Drag on the ground for the base, release, move up for the height, click to finish. Esc cancels.</div>`:''}`;
  body.querySelectorAll('.tile canvas').forEach((c,i)=>{const it=L[i],x=c.getContext('2d');let sc;
   if(ST.tab==='materials')sc=[B(0,0,0,2,2,1.6,it[1])];else if(it[1]==='tree'&&it[2].length===1)sc=[T(0,0,0,it[2][0])];else if(it[0]==='Stairs')sc=[0,1,2,3,4].map(k=>B(0,k*.6,0,3,.6,(k+1)*.35,'concrete'));else if(it[3])sc=ASSET[it[3]](0,0,0);else if(it[1]==='label'&&it[5]){const d=it[5].dk,G=B(0,0,-.05,4,4,.05,'sand');sc=d==='arrow'?[G,{id:'lp',type:'label',dk:'arrow',st:'dash',bend:.6,color:'#6A3DF5',x:.4,y:3.4,z:0,dx:3.2,dy:-2.8,dz:0}]:d==='wind'?[G,{id:'lp',type:'label',dk:'wind',x:.5,y:2,z:0,dx:3,dy:0,dz:0}]:d==='zone'?[G,{id:'lp',type:'label',dk:'zone',text:'Zone',x:2,y:2,z:0,dx:1.7,dy:0,dz:0}]:d==='level'?[B(0,0,0,3,3,1.2,'white'),{id:'lp',type:'label',dk:'level',x:1.5,y:1.5,z:1.2,dx:0,dy:0,dz:0}]:[B(0,0,0,2,2,1,'white'),{id:'lp',type:'label',dk:'tag',x:1,y:1,z:1,dx:1.2,dy:-1.2,dz:1.6,text:'Entry'}]}else if(it[1]==='label')sc=[B(0,0,0,2,2,1,'white'),{id:'lp',type:'label',x:1,y:1,z:1,dx:1.2,dy:-1.2,dz:1.6,text:'Entry'}];else{const [w,l,h]=it[2];const m=Math.max(w,l,h);const g=B(0,0,0,w/m*2,l/m*2,Math.max(.12,h/m*2),it[1]);sc=expandShape(it[0],g)||[g]}
   draw(x,sc,fitCam(sc,45,35.26,160,96,.78),{mode:'simple',lw:1.6})});
  const lc=$('#libColor');if(lc){lc.oninput=()=>applyColor(lc.value,false);lc.onchange=()=>applyColor(lc.value,true);$('#resetColor').onclick=()=>{const L2=selList();if(!L2.length)return;commit();L2.forEach(o=>delete o.color);refresh()}}}
 let colorCommitted=false;
 const zoneOf=o=>o.paint===1||o.paint===true?'Body':o.paint;
 function zones(L){return isOneGroup(L)?[...new Set(L.filter(o=>o.paint).map(zoneOf))]:[]}
 function paintTargets(L,zone){const z=zone||zones(L).find(q=>q!=='Plants')||zones(L)[0];return z?L.filter(o=>zoneOf(o)===z):L}
 function applyColor(c,final,zone){const L2=paintTargets(selList(),zone);if(!L2.length){toast('Select shapes first');return}if(!colorCommitted){commit();colorCommitted=true}L2.forEach(o=>o.color=c);render();if(final){colorCommitted=false;props();if(ST.tab==='layers')lib()}}
 // ---------- properties ----------
 function props(){const L2=selList(),P=$('#props');
  if(!L2.length){P.innerHTML=`<div><div class="lbl mute" style="font-size:11px">PROJECT</div><input class="field" id="ptitle" aria-label="Project name" value="${esc(ST.title)}" style="margin-top:6px;font-weight:800"></div><div class="mute" style="font-size:14px;font-weight:600">Click a shape to edit it. Left-drag on empty space to select several, Shift + click to add one by one.</div><div class="lbl">${nObj(ST.scene)} OBJECTS</div><div><div class="lbl" style="margin-bottom:8px">START FROM A TEMPLATE</div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${['villa','court','tower','pavilion','steps','stack','plaza','compound','empty'].map(k=>`<button class="tile" data-tpl="${k}" style="font-size:11px;padding:6px"><canvas data-tplc="${k}" width="160" height="96" style="height:54px"></canvas>${TPLNAME[k]}</button>`).join('')}</div><div class="mute" style="font-size:11px;font-weight:600;margin-top:6px">Replaces the scene · Ctrl+Z to undo</div></div><button class="btn" id="clearB">Clear scene</button>`;P.querySelectorAll('[data-tplc]').forEach(c=>{const sc=TEMPLATES[c.dataset.tplc]();draw(c.getContext('2d'),sc,fitCam(sc,45,35.26,160,96,.82),{mode:'simple',lw:1.4})});return}
  const o=L2.length===1?L2[0]:null,pt0=paintTargets(L2)[0],cur=(pt0.color||MAT[pt0.mat]);
  const sw=`<div><div class="lbl" style="margin-bottom:8px">MATERIAL</div><div style="display:flex;gap:8px;flex-wrap:wrap">${Object.keys(MATNAME).map(k=>`<button class="sw ${L2.every(q=>q.mat===k&&!q.color)?'on':''}" style="width:34px;height:34px;background:${MAT[k]}${k==='fins'?';background-image:repeating-linear-gradient(90deg,#15131A 0 1.5px,transparent 1.5px 6px)':''}" title="${MATNAME[k]}" aria-label="${MATNAME[k]}" data-mat="${k}"></button>`).join('')}</div>
   ${zones(L2).length>1?zones(L2).map(z=>{const m=paintTargets(L2,z)[0],v=m.color||MAT[m.mat]||'#C9B8FF';return `<label style="display:flex;align-items:center;gap:10px;margin-top:12px;font-size:13px;font-weight:800">${z} colour<input type="color" data-zone="${z}" value="${v}" style="margin-left:auto;width:44px;height:32px;border:2px solid #15131A;border-radius:8px;padding:0;background:none"></label>`}).join(''):`<label style="display:flex;align-items:center;gap:10px;margin-top:12px;font-size:13px;font-weight:800">Any colour<input type="color" id="pColor" value="${cur}" style="margin-left:auto;width:44px;height:32px;border:2px solid #15131A;border-radius:8px;padding:0;background:none"></label>`}</div>`;
  const grpBtn=L2.length>1?(isOneGroup(L2)?'<button class="btn sm" id="ungroupB" style="background:var(--lilac)">Ungroup</button>':'<button class="btn sm" id="groupB" style="background:var(--lilac)">Group</button>'):'';
  const opv=Math.round(L2[0].opacity!=null?L2[0].opacity:((L2[0].mat==='glass'||L2[0].mat==='water')?62:100));
  const opc=`<div><div class="lbl" style="margin-bottom:8px">OPACITY</div><div style="display:flex;align-items:center;gap:10px"><input type="range" min="0" max="100" value="${opv}" data-op="r" aria-label="Opacity" style="flex:1;accent-color:#6A3DF5"><label style="display:flex;align-items:center;gap:4px;font-weight:800"><input type="number" min="0" max="100" value="${opv}" data-op="n" aria-label="Opacity percent" style="width:62px;height:36px;border:2px solid #15131A;border-radius:8px;padding:0 6px;font-weight:700;background:var(--cream)">%</label></div></div>`;
  const isP=isOneGroup(L2)&&L2[0].ph!=null,phv=isP?L2[0].ph:0;const phc=isP?`<div><div class="lbl" style="margin-bottom:8px">HEIGHT</div><div style="display:flex;align-items:center;gap:10px"><input type="range" min="0.9" max="2.1" step="0.05" value="${phv}" data-ph="r" aria-label="Person height" style="flex:1;accent-color:#6A3DF5"><label style="display:flex;align-items:center;gap:4px;font-weight:800"><input type="number" min="0.9" max="2.1" step="0.05" value="${phv}" data-ph="n" aria-label="Person height in metres" style="width:62px;height:36px;border:2px solid #15131A;border-radius:8px;padding:0 6px;font-weight:700;background:var(--cream)">m</label></div></div>`:'';
  const acts=`<div style="display:flex;gap:8px;flex-wrap:wrap">${grpBtn}<button class="btn sm" id="rotB" title="Rotate 90° (R)">Rotate 90°</button><button class="btn sm" id="stackB">Drop on top</button><button class="btn sm" id="dupB">Duplicate</button><button class="btn sm" id="delB" style="background:var(--coral)">Delete</button></div>`;
  if(!o){P.innerHTML=`<div><div class="lbl mute" style="font-size:11px">SELECTED</div>${isOneGroup(L2)&&L2[0].ph!=null?`<input class="field" data-gname aria-label="Group name" value="${esc(L2[0].gname||'Person')}" style="margin-top:6px;font-weight:800">`:isOneGroup(L2)?`<input class="field" data-gname aria-label="Group name" value="${esc(L2[0].gname||'Group')}" style="margin-top:6px;font-weight:800"><div class="mute" style="font-size:12px;font-weight:700;margin-top:4px">Group · ${L2.length} shapes</div>`:`<div style="font-size:26px;font-weight:900;letter-spacing:-.5px;margin-top:4px">${L2.length} shapes</div>`}</div>${isP?`<label style="display:flex;align-items:center;gap:10px;font-size:13px;font-weight:800">Colour<input type="color" data-zone="Body" value="${(L2.find(q=>q.name==='Body')||{}).color||MAT[(L2.find(q=>q.name==='Body')||{}).mat]||'#FF5B3A'}" style="margin-left:auto;width:44px;height:32px;border:2px solid #15131A;border-radius:8px;padding:0;background:none"></label>`+phc:sw}${opc}${acts}<div class="mute" style="font-size:12px;font-weight:600">Arrows move them together. Drag any of them to move the group.</div>`;return}
  if(o.type==='label'&&o.dk&&o.dk!=='tag'){const T={arrow:'ARROW',wind:'WIND',zone:'ZONE',level:'LEVEL MARK'}[o.dk];P.innerHTML=`<div><div class="lbl mute" style="font-size:11px">${T}</div>${o.dk==='zone'||o.dk==='level'?`<input class="field" data-prop="text" aria-label="Text" value="${esc(o.text||'')}" placeholder="${o.dk==='level'?'Auto: '+((o.z>=0?'+':'')+o.z.toFixed(2)):'Zone name'}" maxlength="24" style="margin-top:6px;font-weight:800">`:''}</div>${o.dk==='arrow'?`<div><div class="lbl" style="margin-bottom:8px">LINE</div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm ${(o.st||'solid')==='solid'?'pri':''}" data-dst="solid">Solid</button><button class="btn sm ${(o.st||'solid')==='dash'?'pri':''}" data-dst="dash">Dashed</button><button class="btn sm ${(o.st||'solid')==='dot'?'pri':''}" data-dst="dot">Dotted</button></div></div><div><div class="lbl" style="margin-bottom:8px">SHAPE</div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm ${String(o.bend||0)==='0'?'pri':''}" data-dbend="0">Straight</button><button class="btn sm ${String(o.bend||0)==='0.6'?'pri':''}" data-dbend="0.6">Curve ↶</button><button class="btn sm ${String(o.bend||0)==='-0.6'?'pri':''}" data-dbend="-0.6">Curve ↷</button></div></div>`:''}<div><div class="lbl" style="margin-bottom:8px">COLOUR</div><div style="display:flex;gap:8px">${['#15131A','#6A3DF5','#C9B8FF','#FF5B3A','#FBF9F5'].map(c=>`<button class="sw ${(o.color||DIAG_COL[o.dk])===c?'on':''}" style="width:34px;height:34px;background:${c}" aria-label="${c}" data-lcol="${c}"></button>`).join('')}</div></div>${acts}<div class="mute" style="font-size:12px;font-weight:600">${o.dk==='level'?'Shows the height of the point you clicked.':'Drag it to move. Shows in snapshots when Labels & arrows is on.'}</div>`;return}
  if(o.type==='label'){P.innerHTML=`<div><div class="lbl mute" style="font-size:11px">${o.dk==='tag'?'TAG':'LABEL'}</div><input class="field" data-prop="text" aria-label="Label text" value="${esc(o.text||'')}" maxlength="40" style="margin-top:6px;font-weight:800"></div><div><div class="lbl" style="margin-bottom:8px">BOX COLOUR</div><div style="display:flex;gap:8px">${['#FBF9F5','#C9B8FF','#FF5B3A','#6A3DF5','#15131A'].map(c=>`<button class="sw ${ (o.color||'#FBF9F5')===c?'on':''}" style="width:34px;height:34px;background:${c}" aria-label="${c}" data-lcol="${c}"></button>`).join('')}</div></div><div class="pgrid"><label>Text height<input type="number" step="0.5" data-prop="dz" value="${o.dz}"></label></div>${acts}<div class="mute" style="font-size:12px;font-weight:600">Drag the label to move it with its arrow. The text always faces the camera.</div>`;return}
  if(o.rs!=null){const rv=+o.w.toFixed(2),cv=o.color||MAT[o.mat];P.innerHTML=`<div><div class="lbl mute" style="font-size:11px">SELECTED</div><input class="field" data-name aria-label="Name" value="${esc(o.name||'Rock')}" style="margin-top:6px;font-weight:800"></div><label style="display:flex;align-items:center;gap:10px;font-size:13px;font-weight:800">Colour<input type="color" id="pColor" value="${cv}" style="margin-left:auto;width:44px;height:32px;border:2px solid #15131A;border-radius:8px;padding:0;background:none"></label><div><div class="lbl" style="margin-bottom:8px">SIZE</div><div style="display:flex;align-items:center;gap:10px"><input type="range" min="0.2" max="4" step="0.05" value="${rv}" data-rs="r" aria-label="Rock size" style="flex:1;accent-color:#6A3DF5"><label style="display:flex;align-items:center;gap:4px;font-weight:800"><input type="number" min="0.2" max="4" step="0.05" value="${rv}" data-rs="n" aria-label="Rock size in metres" style="width:62px;height:36px;border:2px solid #15131A;border-radius:8px;padding:0 6px;font-weight:700;background:var(--cream)">m</label></div></div>${opc}${acts}`;return}
  const f=(k,l)=>`<label>${l}<input type="number" step="0.5" data-prop="${k}" value="${+o[k].toFixed(2)}"></label>`;
  P.innerHTML=`<div><div class="lbl mute" style="font-size:11px">SELECTED</div><input class="field" data-name aria-label="Name" value="${esc(o.name||(o.type==='tree'?'Tree':MATNAME[o.mat]))}" style="margin-top:6px;font-weight:800"></div>
  ${o.type==='tree'?`<div><div class="lbl" style="margin-bottom:8px">SIZE (M)</div><div class="pgrid">${f('w','Ø')}${f('h','H')}</div></div>`:`<div><div class="lbl" style="margin-bottom:8px">SIZE (M)</div><div class="pgrid">${f('w','W')}${f('l','L')}${f('h','H')}</div></div>`}
  <div><div class="lbl" style="margin-bottom:8px">POSITION</div><div class="pgrid">${f('x','X')}${f('y','Y')}${f('z','Z')}</div></div>
  ${o.type==='box'||o.type==='cyl'?sw:`<label style="display:flex;align-items:center;gap:10px;font-size:13px;font-weight:800">Colour<input type="color" id="pColor" value="${cur}" style="margin-left:auto;width:44px;height:32px;border:2px solid #15131A;border-radius:8px;padding:0;background:none"></label>`}${opc}${acts}
  <div class="mute" style="font-size:12px;font-weight:600;border-top:2px solid #15131A;padding-top:12px">Tip: Shift + click to add more shapes, then change them all at once.</div>`}
 const refresh=()=>{render();props();if(ST.tab==='layers'||ST.tab==='materials')lib()};ST.refresh=refresh;
 // ---------- tools ----------
 function armTool(tab,i){if(ST.tool&&ST.tool.tab===tab&&ST.tool.i===i){cancelTool();return}const it=LIB[tab][i];
  ST.tool={tab,i,it,place:tab==='assets',hint(){const dk=it[5]&&it[5].dk;if(dk&&dk!=='tag'){const N=it[0].toUpperCase();return dk==='level'?N+': click a point to mark its height':ST.phase==='lab'?(dk==='zone'?N+': move to size it · click to finish':N+': move to the end · click to finish'):(dk==='zone'?N+': click the centre':N+': click where it starts')}return it[1]==='label'?(ST.phase==='lab'?'LABEL: move to place the text box · click to finish':'LABEL: click the point the arrow should touch'):this.place?`${it[0].toUpperCase()}: click to place · Esc to stop`:(ST.phase==='h'?`${it[0].toUpperCase()}: move up/down for height · click to finish`:`${it[0].toUpperCase()}: drag on the ground to draw the base`)}};
  ST.phase=null;ST.ghost=null;cv.style.cursor='crosshair';lib();render()}
 function cancelTool(){ST.hoverPt=null;ST.tool=null;ST.ghost=null;ST.phase=null;ST.label=null;frozen=null;cv.style.cursor='default';lib();render()}
 ST.cancelTool=cancelTool;
 WORLD.fix(ST.scene);lib();props();ST.resize();
 $('#libBody').onclick=e=>{const rn=e.target.closest('[data-rename],[data-grename]');if(rn&&e.detail>=2){startRename(rn);return}const t=e.target.closest('button,[data-pick]');if(!t)return;
  if(t.dataset.gtog){const G=ST.gopen||(ST.gopen=new Set());G.has(t.dataset.gtog)?G.delete(t.dataset.gtog):G.add(t.dataset.gtog);lib();return}
  if(t.dataset.glock||t.dataset.ghide){commit();const k=t.dataset.glock?'locked':'hidden',g=t.dataset.glock||t.dataset.ghide,mem=ST.scene.filter(q=>q.g===g),v=!mem.every(q=>q[k]);if(k==='locked')SFX.lock();mem.forEach(q=>q[k]=v);if(k==='locked'){if(v)setSel(selList().map(q=>q.id).filter(id=>!mem.some(q=>q.id===id)));toast(v?'Group locked':'Group unlocked')}refresh();return}
  if(t.dataset.lock){commit();const o=ST.scene.find(q=>q.id===t.dataset.lock);o.locked=!o.locked;SFX.lock();if(o.locked)setSel(selList().map(q=>q.id));toast(o.locked?'Locked — it can\'t be selected on the canvas':'Unlocked');refresh();return}
  if(t.dataset.hide){commit();const o=ST.scene.find(q=>q.id===t.dataset.hide);o.hidden=!o.hidden;refresh();return}
  if(t.dataset.pick){const po=ST.scene.find(q=>q.id===t.dataset.pick);if(po&&po.locked&&!po.g){SFX.error();toast('Locked — unlock it to edit');return}const grp=groupOf(t.dataset.pick);if(e.shiftKey){let ids=selList().map(o=>o.id);ids=ids.includes(t.dataset.pick)?ids.filter(q=>!grp.includes(q)):ids.concat(grp.filter(q=>!ids.includes(q)));setSel(ids)}else setSel(grp);refresh();return}
  if(t.dataset.tpl){commit();ST.scene=TEMPLATES[t.dataset.tpl]();SFX.pop();setSel([]);ST.zoom=1;ST.pan=[0,0];ST.view=null;refresh();return}
  if(t.dataset.lib==null)return;const it=LIB[ST.tab][t.dataset.lib];
  if(ST.tab==='materials'){const L2=paintTargets(selList());if(!L2.length){toast('Select shapes first');return}commit();L2.forEach(o=>{if(o.type==='box'||o.type==='cyl')o.mat=it[1];delete o.color});refresh();return}
  armTool(ST.tab,+t.dataset.lib)};
 function startRename(sp){if(!sp||!sp.isConnected)return;const gid=sp.dataset.grename,o=gid?null:ST.scene.find(q=>q.id===sp.dataset.rename);
  const inp=document.createElement('input');inp.className='field';inp.style.cssText='height:32px;font-size:14px;padding:0 8px;flex:1';inp.value=gid?(ST.scene.find(q=>q.g===gid).gname||'Group'):objName(o);sp.replaceWith(inp);inp.focus();inp.select();
  let done=false;const fin=ok=>{if(done)return;done=true;if(ok&&inp.value.trim()){commit();if(gid)ST.scene.filter(q=>q.g===gid).forEach(q=>q.gname=inp.value.trim());else o.name=inp.value.trim();saveScene()}lib();props()};
  inp.onkeydown=ev=>{ev.stopPropagation();if(ev.key==='Enter')fin(true);if(ev.key==='Escape')fin(false)};inp.onblur=()=>fin(true);inp.onclick=ev=>ev.stopPropagation()}
 $('#libBody').ondblclick=e=>startRename(e.target.closest('[data-rename],[data-grename]'));
 $('.lib .tabs').onclick=e=>{const t=e.target.closest('[data-stab]');if(!t)return;ST.tab=t.dataset.stab;document.querySelectorAll('[data-stab]').forEach(b=>b.classList.toggle('on',b===t));lib()};
 const P=$('#props');
 let opCommitted=false;const setOp=(v,final)=>{const L=selList();if(!L.length)return;v=Math.max(0,Math.min(100,Math.round(+v||0)));if(!opCommitted){commit();opCommitted=true}L.forEach(o=>o.opacity=v);P.querySelectorAll('[data-op]').forEach(i=>{if(i!==document.activeElement)i.value=v});render();if(final)opCommitted=false};
 P.addEventListener('input',e=>{if(e.target.dataset.op)setOp(e.target.value,false)});P.addEventListener('change',e=>{if(e.target.dataset.op)setOp(e.target.value,true)});
 let rsCommitted=false;const setRS=(v,final)=>{const o=selObj();if(!o||o.rs==null)return;v=Math.max(.2,Math.min(4,+v||1));if(!rsCommitted){commit();rsCommitted=true}const cx=o.x+o.w/2,cy=o.y+o.l/2;o.w=o.l=o.h=v;o.x=cx-v/2;o.y=cy-v/2;P.querySelectorAll('[data-rs]').forEach(i=>{if(i!==document.activeElement)i.value=v});render();if(final){rsCommitted=false;saveScene()}};
 P.addEventListener('input',e=>{if(e.target.dataset.rs)setRS(e.target.value,false)});P.addEventListener('change',e=>{if(e.target.dataset.rs)setRS(e.target.value,true)});
 let phCommitted=false;const setPH=(v,final)=>{const L=selList();if(!isOneGroup(L)||L[0].ph==null)return;v=Math.max(.9,Math.min(2.1,+v||1.75));if(!phCommitted){commit();phCommitted=true}const body=L.find(q=>q.name==='Body'),rot=body.w>body.l,px=rot?body.x+.22:body.x+.17,py=rot?body.y+.17:body.y+.22,pz=Math.min(...L.map(q=>q.z));
  const np=ASSET.person(px,py,pz,body.mat,v);const nb=np.find(q=>q.name==='Body');if(body.color)nb.color=body.color;if(rot){rotate90(np,1);const b2=np.find(q=>q.name==='Body'),hd=np.find(q=>q.name==='Head');const dx=body.x-b2.x,dy=body.y-b2.y;np.forEach(q=>{q.x+=dx;q.y+=dy})}
  np.forEach((q,i)=>{q.id=L[i]?L[i].id:q.id;q.g=L[0].g;q.gname=L[0].gname;q.ak='person';if(L[0].pro)q.pro=1;q.aa=[body.mat,v];if(L[i]&&L[i].opacity!=null)q.opacity=L[i].opacity});const idx=ST.scene.indexOf(L[0]);ST.scene=ST.scene.filter(q=>!L.includes(q));ST.scene.splice(idx,0,...np);setSel(np.map(q=>q.id));P.querySelectorAll('[data-ph]').forEach(i=>{if(i!==document.activeElement)i.value=v});render();if(final){phCommitted=false;saveScene()}};
 P.addEventListener('input',e=>{if(e.target.dataset.ph)setPH(e.target.value,false)});P.addEventListener('change',e=>{if(e.target.dataset.ph)setPH(e.target.value,true)});
 P.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.target.blur()}});
 P.addEventListener('input',e=>{if(e.target.id==='pColor')applyColor(e.target.value,false);if(e.target.dataset.zone)applyColor(e.target.value,false,e.target.dataset.zone);if(e.target.dataset.prop==='text'){const o=selObj();if(o){o.text=e.target.value;render()}}});
 P.addEventListener('change',e=>{const t=e.target;if(t.id==='pColor'){applyColor(t.value,true);return}if(t.dataset.zone){applyColor(t.value,true,t.dataset.zone);return}if(t.id==='ptitle'){ST.title=t.value;saveScene();return}const o=selObj();if(!o)return;
  if(t.dataset.prop==='text'){commit();o.text=t.value;render();if(ST.tab==='layers')lib();return}
  if(t.dataset.prop){let v=parseFloat(t.value);if(isNaN(v))return;commit();if(['w','l','h'].includes(t.dataset.prop))v=Math.max(.05,v);if(t.dataset.prop==='z')v=Math.max(0,v);
   if(o.type==='tree'&&t.dataset.prop==='w'){o.w=o.l=v}else o[t.dataset.prop]=v;keepIn([o]);if(o[t.dataset.prop]!==v)t.value=o[t.dataset.prop];render()}
  if(t.dataset.name!==undefined){o.name=t.value;saveScene();if(ST.tab==='layers')lib()}});
 P.addEventListener('change',e=>{if(e.target.dataset.gname===undefined)return;const L2=selList();if(!isOneGroup(L2))return;commit();L2.forEach(o=>o.gname=e.target.value);saveScene();if(ST.tab==='layers')lib()});
 P.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const L2=selList();
  if(t.dataset.tpl){commit();ST.scene=TEMPLATES[t.dataset.tpl]();SFX.pop();setSel([]);ST.zoom=1;ST.pan=[0,0];ST.view=null;refresh();return}
  if(t.id==='clearB'){commit();ST.scene=TEMPLATES.empty();SFX.del();setSel([]);refresh();return}if(!L2.length)return;
  if(t.dataset.lcol){commit();L2.forEach(o=>o.color=t.dataset.lcol);refresh()}
  if(t.dataset.dst){commit();L2.forEach(o=>{if(o.dk==='arrow')o.st=t.dataset.dst});refresh();return}
  if(t.dataset.dbend!=null){commit();L2.forEach(o=>{if(o.dk==='arrow')o.bend=+t.dataset.dbend});refresh();return}
  if(t.dataset.mat){commit();paintTargets(L2).forEach(o=>{if(o.type==='box'||o.type==='cyl'||o.type==='canopy')o.mat=t.dataset.mat;delete o.color});refresh()}
  if(t.id==='rotB'){commit();SFX.rotate();rotate90(L2,1);keepIn(L2);refresh();return}
  if(t.id==='groupB'){commit();const gid='g'+nid(),gn='Group '+(new Set(ST.scene.map(o=>o.g).filter(Boolean)).size+1);L2.forEach(o=>{o.g=gid;o.gname=gn});toast('Grouped '+L2.length+' shapes');refresh();return}
  if(t.id==='ungroupB'){commit();L2.forEach(o=>{delete o.g;delete o.gname});toast('Ungrouped');refresh();return}
  if(t.id==='delB'){commit();SFX.del();const ids=L2.map(o=>o.id);ST.scene=ST.scene.filter(q=>!ids.includes(q.id));setSel([]);refresh()}
  if(t.id==='dupB'){if(!room(L2.length))return;commit();SFX.pop();const c=cloneWithGroups(L2,1,1);WORLD.keep(c);ST.scene.push(...c);setSel(c.map(o=>o.id));refresh()}
  if(t.id==='stackB'){commit();const ids=L2.map(o=>o.id);for(const o of L2.slice().sort((a,b)=>a.z-b.z)){const k=items(o);let z=0;for(const r of ST.scene){if(ids.includes(r.id)&&r.z>=o.z)continue;if(r===o||r.type!=='box'||r.hidden)continue;if(overlap2(k,items(r)))z=Math.max(z,r.z+r.h)}o.z=z}refresh()}});
 // ---------- viewport controls ----------
 vp.addEventListener('click',e=>{const t=e.target.closest('[data-mode],[data-zoom],[data-fit]');if(!t)return;
  if(t.dataset.mode){ST.mode=t.dataset.mode;vp.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('on',b===t))}
  if(t.dataset.zoom)zoomAt(ST.zoom*t.dataset.zoom);if(t.dataset.fit!==undefined){ST.zoom=1;ST.pan=[0,0];ST.view=null}render()});
 zr.oninput=()=>{zoomAt(r2z(+zr.value));render()};
 $('#sunAz').oninput=e=>{ST.sun.az=+e.target.value;render()};$('#sunAlt').oninput=e=>{ST.sun.alt=+e.target.value;render()};
 $('#undoB').onclick=()=>{if(!ST.undo.length){SFX.error();return}SFX.undo();ST.redo.push(JSON.stringify(ST.scene));ST.scene=JSON.parse(ST.undo.pop());setSel(selList().map(o=>o.id));refresh()};
 $('#sfxB').onclick=()=>{const v=SFX.toggle(),b=$('#sfxB');b.innerHTML=IC_SND(v);b.setAttribute('aria-pressed',v);toast(v?'Sounds on':'Sounds off')};
 $('#redoB').onclick=()=>{if(!ST.redo.length){SFX.error();return}SFX.undo();ST.undo.push(JSON.stringify(ST.scene));ST.scene=JSON.parse(ST.redo.pop());setSel(selList().map(o=>o.id));refresh()};
 // a snapshot needs an account; the drawing and the view are kept while the visitor logs in (see RESUME)
 const shoot=()=>PROG.gate(()=>{const keep=ST.multi.slice();setSel([]);render();snapshot();setSel(keep)});RESUME.shoot=shoot;RESUME.draw=render;
 $('#shotB').onclick=()=>{if(S.user||!CLOUD.on){shoot();return}if(ST.tool)cancelTool();RESUME.keep();requireAccount('Log in to take your snapshot',()=>{RESUME.clear();saveScene();RESUME.open()},'snap')};
 // ---------- view cube: faces, edges and corners ----------
 const ccv=$('#cubeCv'),cctx=ccv.getContext('2d');let cubeHits=[],cubeHover=null;
 const LBL={'0,0,1':'TOP','0,1,0':'FRONT','1,0,0':'RIGHT','0,-1,0':'BACK','-1,0,0':'LEFT'};
 const cuts=[[-1,-.55],[-.55,.55],[.55,1]],ivals=[-1,0,1];
 const dirToView=v=>{const el=Math.atan2(v[2],Math.hypot(v[0],v[1]))/D2R;return{az:Math.hypot(v[0],v[1])<1e-6?ST.az:((Math.atan2(v[0],v[1])/D2R)+360)%360,el:Math.max(0,Math.min(89.9,el))}};
 function drawCube(){const W=ccv.width,H=ccv.height;cctx.clearRect(0,0,W,H);const c=makeCam(ST.az,Math.min(89.9,Math.max(0,ST.el)),80,W/2,H/2+6,[0,0,0]);cubeHits=[];
  cctx.strokeStyle='rgba(21,19,26,.3)';cctx.lineWidth=3;cctx.beginPath();for(let k=0;k<=48;k++){const g=k/48*Math.PI*2,p=c.P(Math.cos(g)*1.55,Math.sin(g)*1.55,-1);k?cctx.lineTo(p[0],p[1]):cctx.moveTo(p[0],p[1])}cctx.stroke();
  const faces=[[[0,0,1],1],[[0,1,0],.9],[[1,0,0],.8],[[0,-1,0],.74],[[-1,0,0],.7]];
  for(const [n,t] of faces){const vis=n[0]*c.d[0]+n[1]*c.d[1]+n[2]*c.d[2];if(vis<=1e-3)continue;
   const ax=[0,1,2].filter(i=>n[i]===0);// tangent axes
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){const corner=(u,v)=>{const q=[0,0,0];q[ax[0]]=u;q[ax[1]]=v;const k=[0,1,2].find(m=>n[m]!==0);q[k]=n[k];return c.P(q[0],q[1],q[2])};
    const [u0,u1]=cuts[i],[v0,v1]=cuts[j],pts=[corner(u0,v0),corner(u1,v0),corner(u1,v1),corner(u0,v1)];
    const dir=n.slice();dir[ax[0]]+=ivals[i];dir[ax[1]]+=ivals[j];const key=dir.join();
    const p=new Path2D();pts.forEach((q,m)=>m?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();
    cctx.fillStyle=cubeHover===key?'#C9B8FF':tone(n[2]===1?'#FBF9F5':'#EEE8FF',t);cctx.fill(p);cctx.lineWidth=1;cctx.strokeStyle='rgba(21,19,26,.18)';cctx.stroke(p);cubeHits.push([dir,p,key])}
   const out=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{const q=[0,0,0];q[ax[0]]=u;q[ax[1]]=v;const k=[0,1,2].find(m=>n[m]!==0);q[k]=n[k];return c.P(q[0],q[1],q[2])});
   cctx.beginPath();out.forEach((q,m)=>m?cctx.lineTo(q[0],q[1]):cctx.moveTo(q[0],q[1]));cctx.closePath();cctx.lineJoin='round';cctx.lineWidth=4;cctx.strokeStyle='#15131A';cctx.stroke();
   if(vis>.3){const m=out.reduce((s,q)=>[s[0]+q[0]/4,s[1]+q[1]/4],[0,0]);cctx.font=`900 ${13+8*vis}px Inter`;cctx.fillStyle='#15131A';cctx.textAlign='center';cctx.textBaseline='middle';cctx.fillText(LBL[n.join()],m[0],m[1])}}}
 ST.drawCube=drawCube;drawCube();
 let anim=null;
 function animTo(az,el){pivot();const a0=ST.az,e0=ST.el,t0=performance.now(),da=((az-a0)%360+540)%360-180,me={};anim=me;
  const step=now=>{if(anim!==me||!cv.isConnected)return;const k=Math.min(1,(now-t0)/320),e=1-Math.pow(1-k,3);ST.az=a0+da*e;ST.el=e0+(el-e0)*e;render();if(k<1)requestAnimationFrame(step);else{ST.az=((ST.az%360)+360)%360;anim=null}};requestAnimationFrame(step)}
 const orbit=(dx,dy)=>{anim=null;pivot();ST.az=((ST.az-dx*.5)%360+360)%360;ST.el=Math.max(0,Math.min(89.9,ST.el+dy*.35));render()};
 let cdrag=null;const cpt=e=>{const r=ccv.getBoundingClientRect();return[(e.clientX-r.left)*ccv.width/r.width,(e.clientY-r.top)*ccv.height/r.height]};
 const cubeAt=e=>{const [x,y]=cpt(e);for(let i=cubeHits.length-1;i>=0;i--)if(cctx.isPointInPath(cubeHits[i][1],x,y))return cubeHits[i];return null};
 ccv.addEventListener('pointerdown',e=>{ccv.setPointerCapture(e.pointerId);cdrag={x:e.clientX,y:e.clientY,moved:0}});
 ccv.addEventListener('pointermove',e=>{if(cdrag){const dx=e.clientX-cdrag.x,dy=e.clientY-cdrag.y;cdrag.moved+=Math.abs(dx)+Math.abs(dy);cdrag.x=e.clientX;cdrag.y=e.clientY;if(cdrag.moved>4){ccv.style.cursor='grabbing';orbit(dx,dy)}return}
  const h=cubeAt(e),k=h&&h[2];if(k!==cubeHover){cubeHover=k;drawCube()}ccv.style.cursor=h?'pointer':'grab'});
 ccv.addEventListener('pointerleave',()=>{if(cubeHover){cubeHover=null;drawCube()}});
 ccv.addEventListener('pointerup',e=>{const m=cdrag&&cdrag.moved;cdrag=null;ccv.style.cursor='grab';if(m>4)return;const h=cubeAt(e);if(h){const v=dirToView(h[0]);animTo(v.az,v.el)}});
 // ---------- pointer: select, marquee, move, draw, orbit, pan ----------
 let drag=null,drag0=null,rdrag=null;const pt=e=>{const r=cv.getBoundingClientRect(),d=cv.width/r.width;return[(e.clientX-r.left)*d,(e.clientY-r.top)*d]};
 const hitAt=(x,y)=>{const ok=id=>{const o=id&&ST.scene.find(q=>q.id===id);return o&&!o.locked?id:null};for(let i=hits.length-1;i>=0;i--)if(ctx.isPointInPath(hits[i][1],x,y))return ok(hits[i][0]);return GLR.available()&&ST.pickData?ok(GLR.pick(x,y,ST.pickData,ST.scene.filter(o=>o.locked).map(o=>o.id))):null};
 const r10=v=>Math.round(v*10)/10;
 function finishGhost(){const g=ST.ghost,it=ST.tool.it;WORLD.keep([g]);commit();
  SFX.placeAt(g.z);const pieces=expandShape(it[0],g);if(pieces){ST.scene.push(...pieces);setSel(pieces.map(o=>o.id))}
  else if(it[0]==='Stairs'){const along=g.l>=g.w,len=along?g.l:g.w,n=Math.max(2,Math.round(len/.3)),st=len/n,grp=[];for(let k=0;k<n;k++)grp.push(B(along?g.x:g.x+k*st,along?g.y+k*st:g.y,g.z,along?g.w:st,along?st:g.l,r10((k+1)*g.h/n)||.1,'concrete',{name:'Step '+(k+1)}));ST.scene.push(...grp);setSel(grp.map(o=>o.id))}
  else{const o=Object.assign({},g,{id:nid()});ST.scene.push(o);setSel([o.id])}
  ST.ghost=null;ST.phase=null;ST.label=null;frozen=null;props();render()}
 cv.addEventListener('contextmenu',e=>{e.preventDefault();if(ST.tool&&!(rdrag&&rdrag.moved>4))cancelTool()});
 cv.addEventListener('pointerdown',e=>{
  if(e.button===1){const now=performance.now();if(ST.lastMid&&now-ST.lastMid<380){ST.lastMid=0;e.preventDefault();anim=null;ST.zoom=1;ST.pan=[0,0];ST.view=null;render();return}ST.lastMid=now}
  if(e.button===2||e.button===1){e.preventDefault();cv.setPointerCapture(e.pointerId);rdrag={x:e.clientX,y:e.clientY,moved:0,btn:e.button,p:ST.pan.slice(),sx:e.clientX,sy:e.clientY};return}
  if(e.button!==0)return;const [x,y]=pt(e);const id=hitAt(x,y);
  if(ST.tool){const it=ST.tool.it;
   if(ST.phase==='h'){finishGhost();return}
   const ho=id&&ST.scene.find(o=>o.id===id),z=ho&&ho.type==='box'?ho.z+ho.h:0;frozen=cam;const p=toPlane(x,y,z);if(!p){frozen=null;SFX.error();toast('Tilt the view a little to draw on the ground');return}
   if(it[1]==='label'){if(ST.phase==='lab'&&ST.ghost){commit();SFX.pop();const o=Object.assign({},ST.ghost,{id:nid()});if(o.dk==='zone'&&Math.hypot(o.dx,o.dy)<.4){o.dx=2.5;o.dy=0}if((o.dk==='arrow'||o.dk==='wind')&&Math.hypot(o.dx,o.dy)<.4){o.dx=3;o.dy=0}WORLD.keep([o]);ST.scene.push(o);ST.ghost=null;ST.phase=null;frozen=null;setSel([o.id]);props();render();setTimeout(()=>{const ti=$('#props [data-prop="text"]');if(ti){ti.focus();ti.select()}},0);return}
    const sp=surfacePoint(x,y,ho&&ho.type!=='label'?ho:null)||[p[0],p[1],z];if(sp[0]<WORLD.x0||sp[0]>WORLD.x1||sp[1]<WORLD.y0||sp[1]>WORLD.y1){frozen=null;SFX.error();edgeMsg();return}const r2=v=>Math.round(v*100)/100,dk=it[5]||null;ST.ghost=Object.assign({id:'ghostL',type:'label',x:r2(sp[0]),y:r2(sp[1]),z:r2(sp[2]),dx:0,dy:0,dz:2.2,text:'Label'},dk||{},dk&&dk.dk!=='tag'?{dz:0}:{},it[4]==='pro'?{pro:1}:{});if(!dk||dk.dk!=='tag')delete ST.ghost.text;if(dk&&dk.text)ST.ghost.text=dk.text;if(!dk)ST.ghost.text='Label';
    if(dk&&dk.dk==='level'){commit();SFX.pop();const o=Object.assign({},ST.ghost,{id:nid()});ST.scene.push(o);ST.ghost=null;frozen=null;setSel([o.id]);props();render();return}
    ST.phase='lab';render();return}
   const out=p[0]<WORLD.x0||p[0]>WORLD.x1||p[1]<WORLD.y0||p[1]>WORLD.y1;if(ST.tool.place&&(out||!room(40))){frozen=null;if(out){SFX.error();edgeMsg()}return}
   if(ST.tool.place&&it[3]){commit();const gid='g'+nid(),parts=ASSET[it[3]](Math.round(p[0]*10)/10,Math.round(p[1]*10)/10,z);parts.forEach(o=>{o.g=gid;o.gname=it[0];o.ak=it[3];if(it[4]==='pro')o.pro=1});WORLD.keep(parts);ST.scene.push(...parts);SFX.placeAt(z);setSel(parts.map(o=>o.id));frozen=null;props();render();if(ST.tab==='layers')lib();return}
   if(ST.tool.place){commit();let o;if(it[1]==='tree'&&it[2].length===1)o=T(Math.round(p[0]*2)/2,Math.round(p[1]*2)/2,z,it[2][0]);else{const [w,l,h]=it[2];o=B(r10(p[0]-w/2),r10(p[1]-l/2),z,w,l,h,it[1],{name:it[0]})}WORLD.keep([o]);ST.scene.push(o);SFX.placeAt(z);setSel([o.id]);frozen=null;props();render();return}
   cv.setPointerCapture(e.pointerId);if(p[0]<WORLD.x0||p[0]>WORLD.x1||p[1]<WORLD.y0||p[1]>WORLD.y1){frozen=null;SFX.error();edgeMsg();return}if(!room(20)){frozen=null;return}const sx=snap(p[0]),sy=snap(p[1]);ST.phase='b';drag={k:'draw',z,sx,sy,px:x,py:y};
   ST.ghost=B(sx,sy,z,.5,.5,.1,it[1],{name:it[0]});ST.labelAt=[x,y];ST.label='0.5 × 0.5 m';render();return}
  cv.setPointerCapture(e.pointerId);
  if(id){let ids=selList().map(o=>o.id);
   const grp=groupOf(id);if(e.shiftKey){if(ids.includes(id))ids=ids.filter(q=>!grp.includes(q));else ids=ids.concat(grp.filter(q=>!ids.includes(q)));setSel(ids);props();render();if(ST.tab!=='shapes')lib();drag=null;return}
   if(!ids.includes(id))ids=grp.slice();setSel(ids.filter(q=>q!==id).concat([id]));frozen=cam;
   drag={k:'move',sx:x,sy:y,orig:selList().map(o=>[o,o.x,o.y]),moved:false};props();render();if(ST.tab!=='shapes')lib();return}
  drag={k:'box',sx:x,sy:y,add:e.shiftKey,base:e.shiftKey?selList().map(o=>o.id):[]};marquee=null});
 const boxSelect=(x0,y0,x1,y1)=>{const rx0=Math.min(x0,x1),rx1=Math.max(x0,x1),ry0=Math.min(y0,y1),ry1=Math.max(y0,y1),out=[];
  for(const o of ST.scene){if(o.hidden||o.locked)continue;const k=items(o);let mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;for(const a of[k.x0,k.x1])for(const b of[k.y0,k.y1])for(const c of[k.z0,k.z1]){const p=cam.P(a,b,c);mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);mny=Math.min(mny,p[1]);mxy=Math.max(mxy,p[1])}
   const cx=(mnx+mxx)/2,cy=(mny+mxy)/2;if(cx>=rx0&&cx<=rx1&&cy>=ry0&&cy<=ry1)out.push(o.id)}return out};
 cv.addEventListener('pointermove',e=>{
  if(rdrag){const dx=e.clientX-rdrag.x,dy=e.clientY-rdrag.y;rdrag.moved+=Math.abs(dx)+Math.abs(dy);rdrag.x=e.clientX;rdrag.y=e.clientY;if(rdrag.btn===2)orbit(dx,dy);else{ST.pan=[ST.pan[0]+dx,ST.pan[1]+dy];render()}return}
  const [x,y]=pt(e);
  if(ST.tool&&ST.tool.it[1]==='label'&&!ST.phase){const id=hitAt(x,y),ho=id&&ST.scene.find(o=>o.id===id);ST.hoverPt=surfacePoint(x,y,ho&&ho.type!=='label'?ho:null);render();return}
  if(ST.tool&&ST.phase==='lab'&&ST.ghost){const g=ST.ghost,q=toPlane(x,y,g.z+g.dz);if(q){g.dx=Math.round((q[0]-g.x)*10)/10;g.dy=Math.round((q[1]-g.y)*10)/10}render();return}
  if(ST.tool&&ST.phase==='h'&&ST.ghost){const g=ST.ghost,base=ST.tool.it[2][2]||.1;let h=cam.ce>.15?(drag0.y-y)/(cam.S*cam.ce)+drag0.h:base;h=Math.min(WORLD.top-g.z,h);h=Math.max(.05,e.altKey?Math.round(h*100)/100:r10(h));g.h=h;ST.labelAt=[x,y];ST.label=`H ${h.toFixed(1)} m`;render();return}
  if(!drag){if(!ST.tool)cv.style.cursor=hitAt(x,y)?'move':'default';return}
  if(drag.k==='draw'){const p=toPlane(x,y,drag.z);if(!p)return;const ex=snap(Math.max(WORLD.x0,Math.min(WORLD.x1,p[0]))),ey=snap(Math.max(WORLD.y0,Math.min(WORLD.y1,p[1]))),g=ST.ghost;g.x=Math.min(drag.sx,ex);g.y=Math.min(drag.sy,ey);g.w=Math.max(.5,Math.abs(ex-drag.sx));g.l=Math.max(.5,Math.abs(ey-drag.sy));ST.labelAt=[x,y];ST.label=`${g.w.toFixed(1)} × ${g.l.toFixed(1)} m`;render();return}
  if(drag.k==='box'){if(Math.hypot(x-drag.sx,y-drag.sy)<6*dpr()&&!marquee)return;marquee=[drag.sx,drag.sy,x,y];const ids=expandGroups(boxSelect(...marquee));setSel(drag.add?[...new Set(drag.base.concat(ids))]:ids);render();return}
  const c=cam,a11=c.ca*c.S,a12=-c.sa*c.S,a21=c.se*c.sa*c.S,a22=c.se*c.ca*c.S,det=a11*a22-a12*a21;if(Math.abs(det)<1e-6)return;
  const dx=x-drag.sx,dy=y-drag.sy,wx=(dx*a22-a12*dy)/det,wy=(a11*dy-a21*dx)/det;if(!drag.moved&&Math.hypot(dx,dy)<3)return;
  if(!drag.moved){commit();drag.moved=true;ST.dragMoved=true}const st=e.altKey?.1:.5,mx=Math.round(wx/st)*st,my=Math.round(wy/st)*st;for(const [o,ox,oy] of drag.orig){o.x=r10(ox+mx);o.y=r10(oy+my)}keepIn(drag.orig.map(q=>q[0]));render()});
 const up=e=>{if(rdrag){rdrag=null;return}
  if(drag&&drag.k==='draw'){const g=ST.ghost,it=ST.tool.it,[ux,uy]=pt(e);const moved=Math.hypot(ux-drag.px,uy-drag.py)>6;
   if(!moved){const [w,l]=it[2];g.w=w;g.l=l;g.x=snap(drag.sx-w/2);g.y=snap(drag.sy-l/2)}
   const dh=it[2][2];drag=null;if(cam.ce<=.15){g.h=dh||3;finishGhost();return}
   g.h=.1;ST.phase='h';drag0={y:uy,h:g.h};ST.label=`H ${g.h.toFixed(1)} m — move up`;render();return}
  if(drag&&drag.k==='box'){if(!marquee&&!drag.add)setSel([]);marquee=null;drag=null;props();render();if(ST.tab!=='shapes')lib();return}
  if(drag&&drag.k==='move'){frozen=null;ST.dragMoved=false;props();render()}drag=null};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{drag=null;rdrag=null;marquee=null});
 cv.addEventListener('wheel',e=>{e.preventDefault();if(!e.deltaY)return;const r=cv.getBoundingClientRect();zoomAt(ST.zoom*(e.deltaY<0?1.1:1/1.1),e.clientX-r.left,e.clientY-r.top);const f=frozen;frozen=null;render();if(f)frozen=cam},{passive:false});
 // ---------- keyboard ----------
 const keysP=$('#keys'),toggleKeys=v=>{keysP.style.display=(v??keysP.style.display==='none')?'flex':'none'};
 $('#rotFloat').onclick=()=>{const L=selList();if(!L.length)return;commit();SFX.rotate();rotate90(L,1);keepIn(L);refresh()};
 $('#keysB').onclick=e=>{e.stopPropagation();toggleKeys()};
 const outKeys=e=>{if(!keysP.isConnected){document.removeEventListener('pointerdown',outKeys,true);return}if(keysP.style.display!=='none'&&!keysP.contains(e.target)&&!e.target.closest('#keysB'))toggleKeys(false)};document.addEventListener('pointerdown',outKeys,true);$('#keysX').onclick=()=>toggleKeys(false);$('#toolX').onclick=cancelTool;
 const key=e=>{if(!cv.isConnected){removeEventListener('keydown',key);return}if($('#modal').classList.contains('open')||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
  const L2=selList(),k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey,go=f=>{e.preventDefault();f()};
  if(mod&&k==='z')return go(()=>(e.shiftKey?$('#redoB'):$('#undoB')).click());
  if(mod&&k==='y')return go(()=>$('#redoB').click());
  if(mod&&k==='a')return go(()=>{setSel(ST.scene.filter(o=>!o.hidden&&!o.locked).map(o=>o.id));props();render()});
  if(mod&&k==='c'){if(L2.length){e.preventDefault();ST.clip=JSON.stringify(L2);ST.pasteN=0;toast(L2.length>1?`Copied ${L2.length} shapes`:'Copied')}return}
  if(mod&&k==='v'){if(ST.clip){e.preventDefault();const src=JSON.parse(ST.clip);if(!room(src.length))return;commit();ST.pasteN=(ST.pasteN||0)+1;const c=cloneWithGroups(src,ST.pasteN,ST.pasteN);WORLD.keep(c);SFX.pop();ST.scene.push(...c);setSel(c.map(o=>o.id));refresh()}return}
  if(mod&&k==='d'){if(L2.length)go(()=>$('#dupB').click());return}
  if(mod&&k==='g'){e.preventDefault();const b=$(e.shiftKey?'#ungroupB':'#groupB')||$('#ungroupB');b&&b.click();return}
  if(mod)return;
  if(e.key==='Escape'){if(ST.tool)cancelTool();else if(keysP.style.display!=='none')toggleKeys(false);else if(L2.length){setSel([]);props();render();lib()}return}
  if(e.key==='?'||(e.key==='/'&&e.shiftKey))return go(()=>toggleKeys());
  if(e.key==='Delete'||e.key==='Backspace'){if(L2.length)go(()=>$('#delB').click());return}
  const m={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k];
  if(m){if(L2.length){e.preventDefault();commit();const st=e.shiftKey?.1:.5;L2.forEach(o=>{o.x=r10(o.x+m[0]*st);o.y=r10(o.y+m[1]*st)});keepIn(L2);refresh()}return}
  const click=sel=>{const b=vp.querySelector(sel);b&&b.click()};
  if(k==='r'&&L2.length){e.preventDefault();commit();SFX.rotate();rotate90(L2,e.shiftKey?-1:1);keepIn(L2);refresh();return}
  ({b:()=>{ST.tab='shapes';document.querySelectorAll('[data-stab]').forEach(x=>x.classList.toggle('on',x.dataset.stab==='shapes'));armTool('shapes',0)},
   q:()=>animTo(Math.round((ST.az-45)/45)*45,ST.el>80?35.26:ST.el),e:()=>animTo(Math.round((ST.az+45)/45)*45,ST.el>80?35.26:ST.el),t:()=>animTo(ST.az,89.9),f:()=>click('[data-fit]'),
   '1':()=>click('[data-mode="simple"]'),'2':()=>click('[data-mode="shadow"]'),'3':()=>click('[data-mode="wire"]'),p:()=>$('#shotB').click()}[k]||(()=>{}))()};
 addEventListener('keydown',key)}
/* ================= ROUTER + EVENTS ================= */
function closeModal(){$('#modal').classList.remove('open');$('#mbox').onclick=null;$('#mbox').oninput=null;if(PROG.show()&&S.route==='studio'&&RESUME.draw)RESUME.draw()}
function rerender(){const y=scrollY;route(true);scrollTo(0,y)}
function route(keep){ST.tool=null;ST.ghost=null;ST.phase=null;let h=(location.hash||'#home').slice(1);const pid=h.startsWith('p/')?h.slice(2):null;if(pid)h='feed';if(h.startsWith('u/')){try{S.uview=decodeURIComponent(h.slice(2))}catch(e){S.uview=h.slice(2)}h='user'}S.route=['home','feed','studio','store','pro','challenge','contact','account','settings','user'].includes(h)?h:'home';if((S.route==='account'||S.route==='settings')&&!S.user){const want=S.route;S.route='home';setTimeout(()=>requireAccount('Log in to see your account.',()=>{location.hash=want}),50)}
 document.querySelectorAll('nav.main a').forEach(a=>a.classList.toggle('on',a.dataset.r===(S.route==='user'?'feed':S.route)));if($('#modal').classList.contains('open'))closeModal();
 document.querySelector('footer.ft').style.display=S.route==='studio'&&!isMobile()?'none':'';
 ({home,feed,studio,store:storeView,pro:proView,challenge:challengeView,contact:contactView,account:accountView,settings:settingsView,user:userView})[S.route]();paintUser();if(!keep)scrollTo(0,0);if(pid&&!keep)setTimeout(()=>{if(allPosts().some(q=>q.id===pid))openPost(pid);else toast('This post was removed')},60)}
addEventListener('hashchange',()=>{closeModal();route()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-vote],[data-follow],[data-tab],[data-range],[data-open],[data-remix],[data-close],[data-buy],[data-buy-pro],[data-buy-pack],[data-challenge],#loginBtn,canvas[data-post]');if(!t)return;
 if(t.dataset.vote){if(!S.voted[t.dataset.vote]&&(S.user||!CLOUD.on))SFX.like();const vp=allPosts().find(q=>q.id===t.dataset.vote);if(vp&&vp.db){CLOUD.toggleLike(vp);return}S.voted[t.dataset.vote]=!S.voted[t.dataset.vote];store.set('voted',S.voted);rerender()}
 else if(t.dataset.follow){if(!S.followed[t.dataset.follow]&&(S.user||!CLOUD.on))SFX.follow();if(CLOUD.on){const fh=t.dataset.follow;CLOUD.toggleFollow(fh).then(done=>{if(!done){S.followed[fh]=!S.followed[fh];store.set('followed',S.followed);rerender()}});return}S.followed[t.dataset.follow]=!S.followed[t.dataset.follow];store.set('followed',S.followed);rerender()}
 else if(t.dataset.tab){S.tab=t.dataset.tab;rerender()}else if(t.dataset.range){S.range=t.dataset.range;rerender()}
 else if(t.dataset.open||t.dataset.post){openPost(t.dataset.open||t.dataset.post)}
 else if(t.dataset.remix){const p=allPosts().find(q=>q.id===t.dataset.remix);if(!p)return;if(!canRemix(p)){toast('The author turned Remix off');return}if(isMobile()){toast('Remix opens in the Studio on a computer');return}if(p.db){CLOUD.remix(p);return}if(ST.scene&&ST.scene.length>1)store.set('sceneBackup',SCN.pack(ST.scene));closeModal();ST.scene=SCN.unpack(SCN.pack(p.objs));ST.remixOf=p.id;ST.title=p.title+' (remix)';toast('Remix opened — your last draft is kept as a backup');ST.sel=null;ST.multi=[];ST.view=null;ST.zoom=1;ST.pan=[0,0];location.hash='studio'}
 else if(t.hasAttribute('data-close')){closeModal()}
 else if(t.dataset.buy){toast('Payments open soon. Follow @vibe_studio1 for the launch.')}
 else if(t.id==='loginBtn'){if(S.user)location.hash='account';else requireAccount('Log in or create a free account.',()=>{})}
 else if(t.hasAttribute('data-buy-pro')||t.dataset.buyPack){toast('Payments open soon. Follow @vibe_studio1 for the launch.')}
 else if(t.hasAttribute('data-challenge')){ST.scene=TEMPLATES.empty();ST.title='Challenge — One Courtyard';ST.view=null;setSel([])}});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
