/* ================= ISO ENGINE ================= */
const MAT={water:'#C9B8FF',white:'#FBF9F5',coral:'#FF5B3A',ink:'#15131A',glass:'#C9B8FF',wood:'#C99A6B',sand:'#E3D3BB',violet:'#6A3DF5',concrete:'#D6D0C6',fins:'#FBF9F5',tree:'#C9B8FF'};
const MATNAME={water:'Water',white:'Solid · White',coral:'Solid · Coral',ink:'Solid · Ink',glass:'Glass · Lilac',wood:'Wood',sand:'Sand / Deck',violet:'Violet',concrete:'Concrete',fins:'Fins / Louvres'};
const tone=(hex,t)=>{const n=parseInt(hex.slice(1),16),f=v=>Math.min(255,Math.round(v*t));return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
const D2R=Math.PI/180;
let uid=1;const nid=()=>'o'+(uid++)+Math.random().toString(36).slice(2,5);
const B=(x,y,z,w,l,h,mat,extra)=>Object.assign({id:nid(),type:'box',x,y,z,w,l,h,mat},extra||{});
const T=(x,y,z,r)=>({id:nid(),type:'tree',x,y,z,w:r*2,l:r*2,h:r*2.4,mat:'tree'});
const CYL=(x,y,z,d,h,mat,name)=>({id:nid(),type:'cyl',x,y,z,w:d,l:d,h,mat,name});
// asset builders: (cx, cy, z) -> primitives, centred on the click point
const ASSET={
 car:(x,y,z,c='coral')=>{x-=2.2;y-=.95;const w=(dx,dy)=>B(x+dx,y+dy,z,.68,.16,.54,'ink',{name:'Wheel'});return[w(.62,-.16),w(3.1,-.16),w(.62,1.9),w(3.1,1.9),B(x,y,z+.26,4.4,1.9,.5,c,{name:'Body',paint:1}),B(x+1.3,y+.2,z+.76,1.95,1.5,.42,'glass',{name:'Cabin'}),B(x+1.3,y+.2,z+1.18,1.95,1.5,.08,c,{name:'Roof',paint:1})]},
 van:(x,y,z,c='white')=>{x-=2.5;y-=1;const w=(dx,dy)=>B(x+dx,y+dy,z,.72,.16,.56,'ink',{name:'Wheel'});return[w(.7,-.16),w(3.6,-.16),w(.7,2),w(3.6,2),B(x,y,z+.28,5,2,.92,c,{name:'Body',paint:1}),B(x+.1,y+.1,z+1.2,4.2,1.8,.42,'glass',{name:'Windows'}),B(x+4.3,y+.1,z+1.2,.6,1.8,.42,c,{name:'Pillar',paint:1}),B(x,y,z+1.62,5,2,.12,c,{name:'Roof',paint:1})]},
 planter:(x,y,z)=>{x-=1.7;y-=.6;return[B(x,y,z,3.4,1.2,.7,'concrete',{name:'Planter',paint:'Pot'}),B(x+.12,y+.12,z+.7,3.16,.96,.03,'wood',{name:'Soil'}),...[T(x+.75,y+.6,z+.73,.42),T(x+1.7,y+.6,z+.73,.52),T(x+2.65,y+.6,z+.73,.4)].map(t=>Object.assign(t,{paint:'Plants',name:'Shrub'}))]},
 roundPlanter:(x,y,z)=>[Object.assign(CYL(x-.6,y-.6,z,1.2,.55,'concrete','Pot'),{paint:'Pot'}),CYL(x-.49,y-.49,z+.55,.98,.03,'wood','Soil'),Object.assign(T(x,y,z+.58,.42),{paint:'Plants',name:'Plant'})],
 bench:(x,y,z)=>{x-=1.65;y-=.3;return[B(x+.2,y+.1,z,.18,.5,.42,'ink',{name:'Leg'}),B(x+2.9,y+.1,z,.18,.5,.42,'ink',{name:'Leg'}),B(x,y,z+.42,3.3,.6,.1,'wood',{name:'Seat'}),B(x,y+.5,z+.52,3.3,.1,.55,'wood',{name:'Back'})]},
 pool:(x,y,z)=>{x-=3.5;y-=2.3;const c=.5,E={name:'Edge',paint:'Edge'};return[B(x,y,z,7,c,.2,'sand',E),B(x,y+4.6-c,z,7,c,.2,'sand',E),B(x,y+c,z,c,4.6-2*c,.2,'sand',E),B(x+7-c,y+c,z,c,4.6-2*c,.2,'sand',E),B(x+c,y+c,z,7-2*c,4.6-2*c,.15,'water',{name:'Water',paint:'Water'})]},
 umbrella:(x,y,z)=>[CYL(x-.05,y-.05,z,.1,2.15,'ink','Pole'),{id:nid(),type:'canopy',x:x-1.2,y:y-1.2,z:z+1.95,w:2.4,l:2.4,h:.42,mat:'coral',name:'Canopy',paint:1}],
 person:(x,y,z,c='coral',h=1.75)=>{const t={ph:h};return[CYL(x-.09,y-.13,z,.16,h*.47,'ink','Leg'),CYL(x-.09,y,z,.16,h*.47,'ink','Leg'),B(x-.17,y-.22,z+h*.47,.34,.48,h*.36,c,{name:'Body',paint:'Body'}),{id:nid(),type:'globe',x:x-.13,y:y-.13,z:z+h*.84,w:.26,l:.26,h:.26,mat:'white',name:'Head'}].map(o=>Object.assign(o,t))},
 pergola:(x,y,z)=>{x-=3;y-=2;const o=[B(x,y,z,6,4,.15,'sand',{name:'Deck',paint:'Deck'})];for(const [a,b] of [[.3,.3],[5.4,.3],[.3,3.4],[5.4,3.4]])o.push(B(x+a,y+b,z+.15,.3,.3,2.6,'ink',{name:'Column',paint:'Frame'}));o.push(B(x+.2,y+.3,z+2.75,5.6,.3,.25,'ink',{name:'Beam',paint:'Frame'}),B(x+.2,y+3.4,z+2.75,5.6,.3,.25,'ink',{name:'Beam',paint:'Frame'}));for(let i=0;i<11;i++)o.push(B(x+.3+i*.52,y+.1,z+3,.14,3.8,.14,'wood',{name:'Slat',paint:'Slats'}));return o},
 timbers:(x,y,z)=>{x-=1.95;y-=.09;const o=[];for(let i=0;i<11;i++)o.push(B(x+i*.36,y,z+.06,.14,.18,3,'wood',{name:'Fin',paint:'Fins'}));o.push(B(x-.1,y-.02,z,3.9,.22,.06,'ink',{name:'Base',paint:'Base'}));return o},
 fountain:(x,y,z)=>{x-=1.5;y-=1.5;const G=(a,b,c,d)=>({id:nid(),type:'globe',x:a,y:b,z:c,w:d,l:d,h:d,mat:'white',name:'Jet'});return[Object.assign(CYL(x,y,z,3,.45,'concrete','Basin'),{paint:'Stone'}),Object.assign(CYL(x+.15,y+.15,z+.45,2.7,.04,'water','Water'),{paint:'Water'}),Object.assign(CYL(x+1.25,y+1.25,z+.45,.5,.9,'concrete','Stem'),{paint:'Stone'}),Object.assign(CYL(x+.9,y+.9,z+1.35,1.2,.25,'concrete','Bowl'),{paint:'Stone'}),Object.assign(CYL(x+.98,y+.98,z+1.6,1.04,.03,'water','Water'),{paint:'Water'}),G(x+1.35,y+1.35,z+1.6,.3)]},
 rock:(x,y,z,c='concrete',d=1.1)=>[{id:nid(),type:'globe',x:x-d/2,y:y-d/2,z,w:d,l:d,h:d,mat:c,color:MAT[c],name:'Rock',rs:1}],
 slatFence:(x,y,z)=>{x-=2.7;y-=.08;const o=[];for(let i=0;i<14;i++)o.push(B(x+i*.4,y,z,.18,.08,1.4,'wood',{name:'Slat',paint:'Slats'}));o.push(B(x,y+.08,z+.3,5.4,.08,.1,'ink',{name:'Rail',paint:'Rails'}),B(x,y+.08,z+1.1,5.4,.08,.1,'ink',{name:'Rail',paint:'Rails'}));return o},
 flag:(x,y,z)=>[B(x-.4,y-.4,z,.8,.8,.15,'concrete',{name:'Base'}),CYL(x-.09,y-.09,z+.15,.18,6,'ink','Pole'),B(x+.06,y-.05,z+4.7,1.8,.06,1.1,'coral',{name:'Flag',paint:1}),{id:nid(),type:'globe',x:x-.12,y:y-.12,z:z+6.15,w:.24,l:.24,h:.24,mat:'white',name:'Finial'}],
 crane:(x,y,z)=>{x-=.8;y-=.8;const o=[B(x,y,z,1.6,1.6,.3,'concrete',{name:'Footing'})];for(let k=0;k<10;k++)o.push(B(x+.4,y+.4,z+.3+k*.8,.8,.8,.8,'fins',{color:'#FF5B3A',name:'Mast',paint:1}));o.push(B(x-1.6,y+.5,z+8.3,9,.6,.5,'fins',{color:'#FF5B3A',name:'Jib',paint:1}),B(x-2.6,y+.4,z+7.9,1.2,.8,.9,'concrete',{name:'Counterweight'}),B(x+.45,y+.45,z+8.8,.7,.7,.9,'ink',{name:'Cab'}),B(x+6,y+.75,z+1.5,.06,.06,6.8,'ink',{name:'Cable'}),B(x+5.6,y+.4,z+.8,.9,.8,.7,'violet',{name:'Load'}));return o},
 lamp:(x,y,z)=>[CYL(x-.08,y-.08,z,.16,3.1,'ink','Pole'),CYL(x-.16,y-.16,z+3.02,.32,.08,'ink','Collar'),{id:nid(),type:'globe',x:x-.3,y:y-.3,z:z+3.1,w:.6,l:.6,h:.6,mat:'white',name:'Lamp'}]
};
function rotate90(L,dir=1){if(!L.length)return;const b=bounds(L.filter(o=>o.type!=='label').length?L.filter(o=>o.type!=='label'):L),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2,r2=v=>Math.round(v*100)/100;
 const rot=(x,y)=>{const dx=x-cx,dy=y-cy;return dir>0?[cx-dy,cy+dx]:[cx+dy,cy-dx]};
 for(const o of L){if(o.type==='label'){const [nx,ny]=rot(o.x,o.y);o.x=r2(nx);o.y=r2(ny);const ddx=o.dx,ddy=o.dy;o.dx=r2(dir>0?-ddy:ddy);o.dy=r2(dir>0?ddx:-ddx);continue}
  if(o.type==='tree'){const [nx,ny]=rot(o.x,o.y);o.x=r2(nx);o.y=r2(ny);continue}
  const [mx,my]=rot(o.x+o.w/2,o.y+o.l/2),w=o.w;o.w=o.l;o.l=w;o.x=r2(mx-o.w/2);o.y=r2(my-o.l/2)}}
// place an asset as a named group; r = quarter turns
const A=(k,x,y,z=0,r=0,...args)=>{const p=ASSET[k](x,y,z,...args),g='g'+nid();p.forEach(o=>{o.ak=k;if(args.length)o.aa=args});for(let i=0;i<r;i++)rotate90(p,1);const nm={person:'Person',pergola:'Pergola',timbers:'Timbers',fountain:'Fountain',rock:'Rock',slatFence:'Slat fence',flag:'Flag pole',crane:'Tower crane',car:'Car',van:'Van',bench:'Bench',pool:'Pool',planter:'Planter',roundPlanter:'Round planter',umbrella:'Umbrella',lamp:'Street lamp'}[k]||k;p.forEach(o=>{o.g=g;o.gname=nm});return p};
const PPL=(x,y,z=0)=>[...A('person',x,y,z,0,'coral',1.75),...A('person',x+1.1,y+.5,z,0,'violet',1.62),...A('person',x+2.2,y-.1,z,0,'white',1.82)];
const RCK=(x,y,z=0)=>[...A('rock',x,y,z,0,'concrete',1.1),...A('rock',x+1,y+.5,z,0,'concrete',.7),...A('rock',x+.3,y+1.1,z,0,'white',.5)];
// ---------- SCN: compact scene format (v2). Assets are stored as one reference row. ----------
const SCN=(()=>{const YT_OK=new Set(['box','cyl','tree','globe','label','canopy']),TY={box:'b',cyl:'c',tree:'t',globe:'g',label:'l',canopy:'n'},YT=Object.fromEntries(Object.entries(TY).map(([a,b])=>[b,a])),
 KEY={x:'x',y:'y',z:'z',w:'w',l:'d',h:'h',mat:'m',color:'c',opacity:'o',name:'n',paint:'p',hidden:'H',locked:'K',dx:'X',dy:'Y',dz:'Z',text:'T',ph:'P',rs:'R'},YEK=Object.fromEntries(Object.entries(KEY).map(([a,b])=>[b,a])),
 GEO=['x','y','z','w','l','h'],SKIP=new Set(['id','g','gname','ak','aa','type']),r3=v=>typeof v==='number'?Math.round(v*1000)/1000:v;
 const plain=(o,gi)=>{const e={t:TY[o.type]||o.type};for(const k in o){if(SKIP.has(k)||o[k]==null)continue;e[KEY[k]||('_'+k)]=r3(o[k])}if(gi!=null)e.g=gi;return e};
 const unplain=e=>{const o={id:nid(),type:YT[e.t]||e.t};for(const k in e){if(k==='t'||k==='g')continue;o[k[0]==='_'?k.slice(1):(YEK[k]||k)]=e[k]}return o};
 const regen=(ak,aa,r)=>{if(!ASSET[ak])return null;const p=ASSET[ak](0,0,0,...(aa||[]));for(let i=0;i<r;i++)rotate90(p,1);return p};
 const near=(a,b)=>Math.abs((a||0)-(b||0))<.006;
 function asRef(parts){const ak=parts[0].ak;if(!ak||parts.some(o=>o.ak!==ak))return null;const aa=parts[0].aa;
  for(let r=0;r<4;r++){const g=regen(ak,aa,r);if(!g||g.length!==parts.length)return null;const d=['x','y','z'].map(k=>parts[0][k]-g[0][k]);let ok=true;const ov={};
   for(let i=0;i<g.length&&ok;i++){const a=parts[i],b=g[i];if(a.type!==b.type){ok=false;break}
    for(const k of GEO){const bv=k==='x'?b.x+d[0]:k==='y'?b.y+d[1]:k==='z'?b.z+d[2]:b[k];if(!near(a[k],bv)){ok=false;break}}
    if(!ok)break;const diff={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if(SKIP.has(k)||GEO.includes(k))continue;if(JSON.stringify(a[k])!==JSON.stringify(b[k]))diff[KEY[k]||('_'+k)]=a[k]==null?null:r3(a[k])}
    if(Object.keys(diff).length)ov[i]=diff}
   if(ok)return{A:ak,a:aa,r,p:[r3(parts[0].x),r3(parts[0].y),r3(parts[0].z)],...(Object.keys(ov).length?{v:ov}:{})}}
  return null}
 function pack(scene){const gid=new Map(),G=[],O=[],done=new Set();const gi=o=>{if(!o.g)return null;if(!gid.has(o.g)){gid.set(o.g,G.length);G.push(o.gname||'Group')}return gid.get(o.g)};
  scene.forEach((o,i)=>{if(done.has(o))return;if(o.g&&o.ak){const parts=scene.filter(q=>q.g===o.g);const ref=asRef(parts);if(ref){ref.g=gi(o);O.push(ref);parts.forEach(q=>done.add(q));return}}O.push(plain(o,gi(o)));done.add(o)});
  return{v:2,G,o:O}}
 function unpack(pk){if(Array.isArray(pk))return pk;if(!pk||!pk.o)return[];const gs=(pk.G||[]).map(()=> 'g'+nid()),out=[];
  for(const e of pk.o){if(e.A){const g=regen(e.A,e.a,e.r||0);if(!g)continue;const d=[e.p[0]-g[0].x,e.p[1]-g[0].y,e.p[2]-g[0].z];
    g.forEach((q,i)=>{q.x+=d[0];q.y+=d[1];q.z+=d[2];const ov=e.v&&e.v[i];if(ov)for(const k in ov){const kk=k[0]==='_'?k.slice(1):(YEK[k]||k);if(ov[k]===null)delete q[kk];else q[kk]=ov[k]}q.ak=e.A;if(e.a)q.aa=e.a;if(e.g!=null){q.g=gs[e.g];q.gname=pk.G[e.g]}out.push(q)})}
   else{const o=unplain(e);if(e.g!=null){o.g=gs[e.g];o.gname=pk.G[e.g]}out.push(o)}}
  return safe(out)}
 const LIM=400,NUM=['x','y','z','w','l','h','dx','dy','dz'];
 function safe(L){const ok=[];for(const o of L){if(ok.length>=3000)break;if(!YT_OK.has(o.type))continue;let bad=false;for(const k of NUM){if(o[k]==null){if(k[0]!=='d'&&!(o.type==='label'&&'wlh'.includes(k)))bad=true;continue}const v=+o[k];if(!isFinite(v)){bad=true;break}o[k]=Math.max(-LIM,Math.min(LIM,v))}if(!bad)ok.push(o)}return ok}
 return{pack,unpack,load:v=>v==null?null:unpack(v),size:s=>JSON.stringify(pack(s)).length}})();
const TPLNAME={villa:'Villa',court:'Courtyard',tower:'Tower',pavilion:'Pavilion',steps:'Terraces',stack:'Construction',plaza:'Plaza',compound:'Compound',empty:'Empty'};
const TEMPLATES={
 villa:()=>[B(0,0,0,16,12,.5,'sand',{name:'Base slab'}),B(1,7.6,.5,5.5,3.6,.06,'wood',{name:'Deck'}),B(.8,.8,.5,.6,6.2,5.5,'coral',{name:'Feature wall'}),B(2,2.2,.5,9,4.3,2.7,'glass',{name:'Glass volume'}),B(11,2.2,.5,2.5,4.3,2.7,'white',{name:'Service block'}),...A('timbers',13.64,4.35,.5,1),B(1.6,1.4,3.2,12.6,6,.5,'ink',{name:'Roof'}),...A('pool',11.8,9.25,.5),...A('umbrella',4.6,9.4,.56),...PPL(7.5,13.2,0),T(14.9,1.2,.5,.9),T(-1.6,10.5,0,1.2),...A('car',19.2,3.2,0),...A('lamp',18.2,9.8,0)],
 court:()=>[B(0,0,0,14,14,.5,'sand',{name:'Base'}),B(1,1,.5,12,2.5,2.5,'fins',{name:'North wing'}),B(1,3.5,.5,2.5,9.5,2.5,'coral',{name:'West wing'}),B(6,6,.5,4.5,7,.2,'water',{name:'Pool'}),B(10.5,3.5,.5,2.5,9.5,2.5,'ink',{name:'East wing'}),...A('umbrella',4.75,7,.5),T(4.7,11.6,.5,.9),...A('roundPlanter',8.2,4.6,.5),...PPL(7,15.4,0),...A('lamp',16,9,0),...A('lamp',16,13,0),...A('car',18.6,4.2,0)],
 tower:()=>[B(0,0,0,10,10,.5,'ink',{name:'Plinth'}),B(2,2,.5,6,6,2,'fins',{name:'Podium'}),B(3,3,2.5,4.5,4.5,6.5,'glass',{name:'Tower'}),B(2.6,2.6,9,5.3,5.3,.5,'violet',{name:'Crown'}),...A('flag',5.25,5.25,9.5),T(9,1,.5,.6),T(1,9,.5,.6),...PPL(4.8,11.6,0),...A('car',14,3,0),...A('van',14,6.6,0),...A('lamp',12,10.5,0),...A('bench',8.2,9,.5)],
 pavilion:()=>[B(0,0,0,13,9,.4,'sand',{name:'Ground'}),B(1,1,.4,.4,.4,3,'ink',{name:'Column'}),B(11.6,1,.4,.4,.4,3,'ink',{name:'Column'}),B(1,7.6,.4,.4,.4,3,'ink',{name:'Column'}),B(11.6,7.6,.4,.4,.4,3,'ink',{name:'Column'}),B(3,2.5,.4,7,4,2.2,'glass',{name:'Glass room'}),B(.5,.5,3.4,12,8,.5,'white',{name:'Canopy'}),...A('bench',6.5,7.7,.4),...PPL(6.2,10.4,0),...RCK(11.4,4.4,.4),T(-1.6,7.5,0,1.1),T(14.6,1.5,0,.8)],
 steps:()=>[B(0,0,0,14,9,.5,'ink',{name:'Base'}),B(1,1,.5,12,7,2,'white',{name:'Terrace 1'}),B(1,1,2.5,8,7,2,'coral',{name:'Terrace 2'}),B(1,1,4.5,4,7,2,'glass',{name:'Terrace 3'}),...A('planter',11,1.9,2.5),...A('planter',11,7.1,2.5),...A('roundPlanter',7,2,4.5),...A('umbrella',3,4.5,6.5),...A('timbers',4.9,8.3,.5),T(12.3,8.4,.5,.6)],
 stack:()=>[B(0,0,0,12,12,.5,'white',{name:'Base'}),B(2,2,.5,8,8,2.5,'violet',{name:'Level 1'}),B(3,3,3,6,6,2.5,'fins',{name:'Level 2'}),B(4,4,5.5,4,4,2.5,'coral',{name:'Level 3'}),...A('crane',-3,6,0),...A('slatFence',3,13.2,0),...A('slatFence',8.7,13.2,0),...A('van',17,9.5,0),T(10.8,1.4,.5,.8)],
 plaza:()=>[B(0,0,0,18,14,.2,'concrete',{name:'Plaza'}),...A('fountain',9,7,.2),...A('bench',9,2.4,.2),...A('bench',9,11.8,.2,2),...A('lamp',3,3,.2),...A('lamp',15,3,.2),...A('lamp',3,11,.2),...A('lamp',15,11,.2),T(2.2,7,.2,1.1),T(15.8,7,.2,1.1),...PPL(13.2,5.2,.2),...RCK(4.6,12.4,.2),...A('flag',16.6,1.4,.2),...A('planter',5,1.4,.2)],
 compound:()=>{const o=[B(-1,11,0,32,4,.08,'ink',{name:'Street'})];for(let i=0;i<3;i++){const x=i*10,c=['coral','violet','wood'][i];o.push(B(x,0,0,9,10,.4,'sand',{name:'Plot '+(i+1)}),B(x+1,1.5,.4,6,5,3,'white',{name:'House '+(i+1)}),B(x+1,6.5,.4,4,2.2,2.6,'glass',{name:'Glass room'}),B(x+.6,1.1,3.4,6.8,5.8,.35,'ink',{name:'Roof'}),B(x+7,1.5,.4,.4,5,3,c,{name:'Feature wall'}),T(x+7.6,8.4,.4,.8));o.push(...A('car',x+5.5,12.4,.08))}o.push(...A('van',23,14,.08),...A('lamp',4.8,15.5,0),...A('lamp',14.8,15.5,0),...A('lamp',24.8,15.5,0),...PPL(16,9.6,.4));return o},
 empty:()=>[B(0,0,0,14,10,.4,'sand',{name:'Site'})]
};
const items=o=>o.type==='label'&&o.dk==='zone'?(r=>({x0:o.x-r,y0:o.y-r,z0:o.z,x1:o.x+r,y1:o.y+r,z1:o.z+.01}))(Math.max(.3,Math.hypot(o.dx,o.dy))):o.type==='label'&&o.dk==='level'?{x0:o.x-.5,y0:o.y-.5,z0:o.z,x1:o.x+.5,y1:o.y+.5,z1:o.z+.5}:o.type==='label'?{x0:Math.min(o.x,o.x+o.dx),y0:Math.min(o.y,o.y+o.dy),z0:o.z,x1:Math.max(o.x,o.x+o.dx),y1:Math.max(o.y,o.y+o.dy),z1:o.z+o.dz}:o.type==='tree'?{x0:o.x-o.w/2,y0:o.y-o.l/2,z0:o.z,x1:o.x+o.w/2,y1:o.y+o.l/2,z1:o.z+o.h}:{x0:o.x,y0:o.y,z0:o.z,x1:o.x+o.w,y1:o.y+o.l,z1:o.z+o.h};
function bounds(scene){let b={x0:1e9,y0:1e9,z0:1e9,x1:-1e9,y1:-1e9,z1:-1e9};for(const o of scene){const k=items(o);for(const a of['x0','y0','z0'])b[a]=Math.min(b[a],k[a]);for(const a of['x1','y1','z1'])b[a]=Math.max(b[a],k[a]);}if(!scene.length)b={x0:0,y0:0,z0:0,x1:10,y1:10,z1:3};return b}
// ---------- WORLD: the Studio ground is 40 × 40 m. Nothing can be placed, moved or stretched outside it ----------
const WORLD=(()=>{const x0=-8,y0=-11,x1=32,y1=29,top=40,max=1500,r2=v=>Math.round(v*100)/100;
 // pull a selection back inside as one piece; returns true when it had to be moved or trimmed
 function keep(L){if(!L.length)return false;let hit=false;
  for(const o of L){if(o.type==='label'){for(const [k,a,b] of[['x',x0,x1],['y',y0,y1]]){const d=k==='x'?'dx':'dy',v=Math.max(a,Math.min(b,o[k])),e=Math.max(a-3,Math.min(b+3,v+(o[d]||0)));if(v!==o[k]||Math.abs(e-v-(o[d]||0))>.01){o[k]=r2(v);o[d]=r2(e-v);hit=true}}continue}
   if(o.w>x1-x0){o.w=x1-x0;hit=true}if(o.l>y1-y0){o.l=y1-y0;hit=true}if(o.h>top){o.h=top;hit=true}}
  const S=L.filter(o=>o.type!=='label');if(!S.length)return hit;const b=bounds(S);
  const dx=b.x0<x0?x0-b.x0:b.x1>x1?x1-b.x1:0,dy=b.y0<y0?y0-b.y0:b.y1>y1?y1-b.y1:0,dz=b.z0<0?-b.z0:b.z1>top?Math.max(-b.z0,top-b.z1):0;
  if(Math.abs(dx)+Math.abs(dy)+Math.abs(dz)<1e-6)return hit;for(const o of L){o.x=r2(o.x+dx);o.y=r2(o.y+dy);if(o.type!=='label')o.z=r2(o.z+dz)}return true}
 // an older or edited project: every loose piece or group that is outside comes back on its own
 const fix=L=>{const G={};L.forEach((o,i)=>(G[o.g||'_'+i]=G[o.g||'_'+i]||[]).push(o));Object.values(G).forEach(keep);return L};
 return{x0,y0,x1,y1,top,max,keep,fix}})();
function makeCam(az,el,S,cx,cy,c){const sa=Math.sin(az*D2R),ca=Math.cos(az*D2R),se=Math.sin(el*D2R),ce=Math.cos(el*D2R);
 const P=(x,y,z)=>{x-=c[0];y-=c[1];z-=c[2];return[cx+(x*ca-y*sa)*S,cy-(-se*sa*x+ce*z-se*ca*y)*S]};
 return{P,d:[ce*sa,ce*ca,se],az,el,S,cx,cy,c,sa,ca,se,ce}}
// fit camera to scene inside w×h
function fitCam(scene,az,el,w,h,pad=.86){const b=bounds(scene);const c=[(b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2];const t=makeCam(az,el,1,0,0,c);
 let mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;for(const x of[b.x0,b.x1])for(const y of[b.y0,b.y1])for(const z of[b.z0,b.z1]){const p=t.P(x,y,z);mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);mny=Math.min(mny,p[1]);mxy=Math.max(mxy,p[1]);}
 const S=Math.min(w*pad/(mxx-mnx||1),h*pad/(mxy-mny||1));return makeCam(az,el,S,w/2-(mnx+mxx)/2*S,h/2-(mny+mxy)/2*S,c)}
const hull=pts=>{pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(const p of pts.reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}return lo.slice(0,-1).concat(up.slice(0,-1))};
const overlap2=(a,b)=>a.x0<b.x1-1e-6&&a.x1>b.x0+1e-6&&a.y0<b.y1-1e-6&&a.y1>b.y0+1e-6;
// receiver = highest box whose top is at/below o.z and footprint overlaps
function receiverOf(o,scene){const k=items(o);let best=null,bt=-1;for(const r of scene){if(r===o||r.type!=='box'||r.hidden)continue;const q=items(r);if(q.z1<=k.z0+1e-3&&q.z1>bt&&overlap2(k,q)){best=r;bt=q.z1}}return best}
// painter order: topological on separating axes
function order(scene,cam){const L=scene.filter(o=>!o.hidden&&o.type!=='label').map(o=>{const k=items(o);return{o,k,dep:((k.x0+k.x1)/2-cam.c[0])*cam.d[0]+((k.y0+k.y1)/2-cam.c[1])*cam.d[1]+((k.z0+k.z1)/2-cam.c[2])*cam.d[2]}});
 const behind=(a,b)=>{const A=a.k,Bk=b.k,d=cam.d,e=1e-4;
  if(A.z1<=Bk.z0+e&&overlap2(A,Bk))return true; if(Bk.z1<=A.z0+e&&overlap2(A,Bk))return false;
  if(d[0]>e&&A.x1<=Bk.x0+e)return true;if(d[0]<-e&&A.x0>=Bk.x1-e)return true;
  if(d[1]>e&&A.y1<=Bk.y0+e)return true;if(d[1]<-e&&A.y0>=Bk.y1-e)return true;
  if(d[0]>e&&Bk.x1<=A.x0+e)return false;if(d[0]<-e&&Bk.x0>=A.x1-e)return false;
  if(d[1]>e&&Bk.y1<=A.y0+e)return false;if(d[1]<-e&&Bk.y0>=A.y1-e)return false;
  if(d[2]>e&&A.z1<=Bk.z0+e)return true;if(d[2]>e&&Bk.z1<=A.z0+e)return false;
  return a.dep<b.dep};
 // screen-space box of each item: only pairs that overlap on screen get an order (avoids false cycles)
 for(const it of L){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const k=it.k;for(const x of[k.x0,k.x1])for(const y of[k.y0,k.y1])for(const z of[k.z0,k.z1]){const p=cam.P(x,y,z);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}it.sb=[x0,y0,x1,y1]}
 const sov=(a,b)=>a.sb[0]<b.sb[2]-.5&&a.sb[2]>b.sb[0]+.5&&a.sb[1]<b.sb[3]-.5&&a.sb[3]>b.sb[1]+.5;
 const n=L.length,indeg=new Array(n).fill(0),adj=L.map(()=>[]);
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(!sov(L[i],L[j]))continue;if(behind(L[i],L[j])){adj[i].push(j);indeg[j]++}else{adj[j].push(i);indeg[i]++}}
 const out=[],used=new Array(n).fill(false);
 for(let s=0;s<n;s++){let pick=-1;for(let i=0;i<n;i++)if(!used[i]&&indeg[i]===0&&(pick<0||L[i].dep<L[pick].dep))pick=i;
  if(pick<0){for(let i=0;i<n;i++)if(!used[i]&&(pick<0||L[i].dep<L[pick].dep))pick=i}
  used[pick]=true;out.push(L[pick].o);for(const j of adj[pick])indeg[j]--}
 return out}
const FACES=[[[0,0,-1],.55,(a)=>[[a.x0,a.y0,a.z0],[a.x1,a.y0,a.z0],[a.x1,a.y1,a.z0],[a.x0,a.y1,a.z0]]],[[-1,0,0],.70,a=>[[a.x0,a.y0,a.z0],[a.x0,a.y1,a.z0],[a.x0,a.y1,a.z1],[a.x0,a.y0,a.z1]]],[[0,-1,0],.74,a=>[[a.x0,a.y0,a.z0],[a.x1,a.y0,a.z0],[a.x1,a.y0,a.z1],[a.x0,a.y0,a.z1]]],[[1,0,0],.80,a=>[[a.x1,a.y0,a.z0],[a.x1,a.y1,a.z0],[a.x1,a.y1,a.z1],[a.x1,a.y0,a.z1]]],[[0,1,0],.90,a=>[[a.x0,a.y1,a.z0],[a.x1,a.y1,a.z0],[a.x1,a.y1,a.z1],[a.x0,a.y1,a.z1]]],[[0,0,1],1,a=>[[a.x0,a.y0,a.z1],[a.x1,a.y0,a.z1],[a.x1,a.y1,a.z1],[a.x0,a.y1,a.z1]]]];
/* draw scene. opts: mode simple|shadow|wire, sun{az,alt}, sel id, lw, hits[] (collect Path2D), grid */
/* ================= WEBGL RENDERER (depth buffer: no sorting errors) ================= */
const GLR=(()=>{let gl=null,cv=null,ok=null,P={},buf={},pickFB=null,pickSize=[0,0];
 function init(){if(ok!==null)return ok;try{cv=document.createElement('canvas');gl=cv.getContext('webgl',{antialias:true,stencil:true,premultipliedAlpha:true,preserveDrawingBuffer:true,alpha:true});if(!gl){ok=false;return ok}
  const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(s);return s};
  const prog=(vs,fs,attrs)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));attrs.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw gl.getProgramInfoLog(p);return p};
  P.face=prog('attribute vec3 p;attribute vec4 c;uniform mat4 m;varying vec4 v;void main(){gl_Position=m*vec4(p,1.);v=c;}','precision mediump float;varying vec4 v;void main(){gl_FragColor=vec4(v.rgb*v.a,v.a);}',['p','c']);
  P.line=prog('attribute vec3 a;attribute vec3 b;attribute vec2 s;attribute vec4 c;attribute float w;uniform mat4 m;uniform vec2 r;varying vec4 v;void main(){vec4 A=m*vec4(a,1.),B=m*vec4(b,1.);vec2 d=(B.xy-A.xy)*r;float L=length(d);d=L>1e-6?d/L:vec2(1.,0.);vec2 n=vec2(-d.y,d.x);vec4 P=mix(A,B,s.x);P.xy+=(n*s.y*w*.5+d*(s.x*2.-1.)*w*.5)/r*2.;P.z-=.00006;gl_Position=P;v=c;}',
   'precision mediump float;varying vec4 v;void main(){gl_FragColor=vec4(v.rgb*v.a,v.a);}',['a','b','s','c','w']);
  ['f','l','p'].forEach(k=>buf[k]=gl.createBuffer());ok=true}catch(e){console.warn('WebGL off',e);ok=false}return ok}
 const hexc=(h,a=1,t=1)=>{const n=parseInt(h.slice(1),16);return[Math.min(1,((n>>16)/255)*t),Math.min(1,(((n>>8)&255)/255)*t),Math.min(1,((n&255)/255)*t),a]};
 // tone from a world normal: top 1, +y .90, +x .80, -y .74, -x .70, bottom .55
 const toneN=n=>{const [x,y,z]=n;if(z<-.5)return .55;const hx=x*x,hy=y*y,h=hx+hy;let th=h>1e-9?(hx*(x>0?.8:.7)+hy*(y>0?.9:.74))/h:1;const zz=Math.max(0,z);return zz*zz+(1-zz*zz)*th};
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=v=>{const l=Math.hypot(...v)||1;return v.map(c=>c/l)};
 const PHI=(1+Math.sqrt(5))/2,IV=[[-1,PHI,0],[1,PHI,0],[-1,-PHI,0],[1,-PHI,0],[0,-1,PHI],[0,1,PHI],[0,-1,-PHI],[0,1,-PHI],[PHI,0,-1],[PHI,0,1],[-PHI,0,-1],[-PHI,0,1]].map(nrm),
  IF=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 const IE=(()=>{const s=new Set(),e=[];for(const f of IF)for(let i=0;i<3;i++){const a=f[i],b=f[(i+1)%3],k=a<b?a+'_'+b:b+'_'+a;if(!s.has(k)){s.add(k);e.push([a,b])}}return e})();
 // rotate the icosahedron so a vertex points straight up (matches the flat VIBE ISO tree look)
 const IVu=(()=>{const v0=IV[0],ax=nrm(crs(v0,[0,0,1])),ang=Math.acos(v0[2]),c=Math.cos(ang),s=Math.sin(ang);return IV.map(v=>{const d=ax[0]*v[0]+ax[1]*v[1]+ax[2]*v[2],cr=crs(ax,v);return[0,1,2].map(i=>v[i]*c+cr[i]*s+ax[i]*d*(1-c))})})();
 function matrix(cam,W,H){const r=[cam.ca,-cam.sa,0],u=[-cam.se*cam.sa,-cam.se*cam.ca,cam.ce],d=cam.d,c=cam.c,K=300;
  const rr=r.map(v=>v*2*cam.S/W),uu=u.map(v=>v*2*cam.S/H),dd=d.map(v=>-v/K),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const tx=-dot(rr,c)+2*cam.cx/W-1,ty=-dot(uu,c)+1-2*cam.cy/H,tz=-dot(dd,c);
  return new Float32Array([rr[0],uu[0],dd[0],0, rr[1],uu[1],dd[1],0, rr[2],uu[2],dd[2],0, tx,ty,tz,1])}
 // ---------- geometry ----------
 function build(scene,cam,opts){const mode=opts.mode||'simple',INK='#15131A',O=[],T=[],E=[],SH=[],PK=[];const lw=opts.lw||2.4;
  const tri=(arr,a,b,c,col)=>{arr.push(...a,...col,...b,...col,...c,...col)};
  const face=(o,pts,baseHex,alpha,trans,pickId,idx)=>{const n=nrm(crs(sub(pts[1],pts[0]),sub(pts[2],pts[0])));const col=hexc(baseHex,alpha,toneN(n));const arr=trans?(trans.arr):O;for(let k=1;k<pts.length-1;k++){tri(arr,pts[0],pts[k],pts[k+1],col);PK.push([pts[0],pts[k],pts[k+1],idx])}};
  const edge=(a,b,hex,w,al=1)=>E.push([a,b,hexc(hex,al),w]);
  const orient=(pts,cen)=>{const n=crs(sub(pts[1],pts[0]),sub(pts[2],pts[0])),m=pts.reduce((s,q)=>[s[0]+q[0]/pts.length,s[1]+q[1]/pts.length,s[2]+q[2]/pts.length],[0,0,0]);return (m[0]-cen[0])*n[0]+(m[1]-cen[1])*n[1]+(m[2]-cen[2])*n[2]<0?pts.slice().reverse():pts};
  const depthOf=k=>((k.x0+k.x1)/2-cam.c[0])*cam.d[0]+((k.y0+k.y1)/2-cam.c[1])*cam.d[1]+((k.z0+k.z1)/2-cam.c[2])*cam.d[2];
  scene.forEach((o,idx)=>{if(o.hidden||o.type==='label')return;const k=items(o),glass=o.mat==='glass'||o.mat==='water',OPV=o.opacity!=null?Math.max(0,Math.min(1,o.opacity/100)):(glass?.62:1),isT=OPV<.999,col=o.color||MAT[o.mat]||'#FBF9F5';
   const tr=isT?{arr:[],dep:depthOf(k)}:null;if(tr)T.push(tr);const ec=mode==='wire'&&glass?'#6A3DF5':(glass?'#2A2440':INK);
   if(o.type==='box'){const cen=[(k.x0+k.x1)/2,(k.y0+k.y1)/2,(k.z0+k.z1)/2];for(const [n,t,f] of FACES){const pts=orient(f(k),cen);face(o,pts,col,OPV,tr,o.id,idx)}
    const X=[k.x0,k.x1],Y=[k.y0,k.y1],Z=[k.z0,k.z1];for(const y of Y)for(const z of Z)edge([k.x0,y,z],[k.x1,y,z],ec,lw);for(const x of X)for(const z of Z)edge([x,k.y0,z],[x,k.y1,z],ec,lw);for(const x of X)for(const y of Y)edge([x,y,k.z0],[x,y,k.z1],ec,lw);
    if(o.mat==='fins'&&mode!=='wire'){const fl=(len,fn)=>{const F=Math.max(3,Math.round(len*2.2));for(let i=0;i<F;i++)fn((i+.5)/F)};fl(k.y1-k.y0,u=>{const y=k.y0+(k.y1-k.y0)*u;edge([k.x1,y,k.z0],[k.x1,y,k.z1],INK,lw*.5);edge([k.x0,y,k.z0],[k.x0,y,k.z1],INK,lw*.5)});fl(k.x1-k.x0,u=>{const x=k.x0+(k.x1-k.x0)*u;edge([x,k.y1,k.z0],[x,k.y1,k.z1],INK,lw*.5);edge([x,k.y0,k.z0],[x,k.y0,k.z1],INK,lw*.5)})}
    if(o.mat==='water'&&mode!=='wire'){const along=(k.x1-k.x0)>=(k.y1-k.y0),len=along?k.x1-k.x0:k.y1-k.y0,wid=along?k.y1-k.y0:k.x1-k.x0;for(let r=.35;r<wid;r+=.5){const N=Math.max(12,Math.round(len*10));let prev=null;for(let i=0;i<=N;i++){const uu=i/N*len,v=r+Math.sin(uu*5.5+r*3)*.07,q=along?[k.x0+uu,k.y0+v,k.z1+.002]:[k.x0+v,k.y0+uu,k.z1+.002];if(prev)edge(prev,q,'#FBF9F5',lw*.75);prev=q}}}}
   else if(o.type==='cyl'){const r=o.w/2,cx=o.x+r,cy=o.y+o.l/2,N=32,b=[],t=[];for(let i=0;i<N;i++){const g=i/N*Math.PI*2;b.push([cx+r*Math.cos(g),cy+r*Math.sin(g),o.z]);t.push([cx+r*Math.cos(g),cy+r*Math.sin(g),o.z+o.h])}
    const cen=[cx,cy,o.z+o.h/2];face(o,orient(t,cen),col,OPV,tr,o.id,idx);face(o,orient(b,cen),col,OPV,tr,o.id,idx);for(let i=0;i<N;i++){const j=(i+1)%N;face(o,orient([b[i],b[j],t[j],t[i]],cen),col,OPV,tr,o.id,idx)}
    for(let i=0;i<N;i++){const j=(i+1)%N;edge(t[i],t[j],ec,lw);edge(b[i],b[j],ec,lw)}const ang=Math.atan2(cam.d[1],cam.d[0]);for(const s of[1,-1]){const g=ang+s*Math.PI/2,p=[cx+r*Math.cos(g),cy+r*Math.sin(g)];edge([p[0],p[1],o.z],[p[0],p[1],o.z+o.h],ec,lw)}}
   else if(o.type==='tree'||o.type==='globe'){const R=o.w/2,c=o.type==='tree'?[o.x,o.y,o.z+o.h*.66]:[o.x+R,o.y+R,o.z+R],tc=o.type==='tree'?(o.color||'#C9B8FF'):(o.color||'#FBF9F5');const V=IVu.map(v=>[c[0]+v[0]*R,c[1]+v[1]*R,c[2]+v[2]*R]);
    for(const f of IF)face(o,orient(f.map(i=>V[i]),c),tc,OPV,tr,o.id,idx);for(const [a,b2] of IE)edge(V[a],V[b2],mode==='wire'?'#6A3DF5':INK,lw*.6);
    if(o.type==='tree')edge([o.x,o.y,o.z],[o.x,o.y,c[2]-R*.75],INK,lw*1.5)}
   else if(o.type==='canopy'){const r=o.w/2,cx=o.x+r,cy=o.y+r,N=8,rim=[],ap=[cx,cy,o.z+o.h];for(let i=0;i<N;i++){const g=(i*45+22.5)*D2R;rim.push([cx+r*Math.cos(g),cy+r*Math.sin(g),o.z])}
    const cen=[cx,cy,o.z+o.h*.3];face(o,orient(rim,cen),col,OPV,tr,o.id,idx);for(let i=0;i<N;i++){const j=(i+1)%N;face(o,orient([rim[i],rim[j],ap],cen),col,OPV,tr,o.id,idx);edge(rim[i],rim[j],INK,lw);edge(rim[i],ap,INK,lw*.6)}}
  });
  // shadows: world polygons on the receiving top face (clipped to it) or on the ground
  if(mode==='shadow'){const sz=Math.sin(opts.sun.alt*D2R),sxy=Math.cos(opts.sun.alt*D2R)/Math.max(.08,sz),dx=-Math.sin(opts.sun.az*D2R)*sxy,dy=-Math.cos(opts.sun.az*D2R)*sxy;
   const clip=(poly,r)=>{let out=poly;for(const [ax,v,sg] of [[0,r.x0,1],[0,r.x1,-1],[1,r.y0,1],[1,r.y1,-1]]){const inp=out;out=[];for(let i=0;i<inp.length;i++){const A=inp[i],Bp=inp[(i+1)%inp.length],ia=(A[ax]-v)*sg>=0,ib=(Bp[ax]-v)*sg>=0;if(ia)out.push(A);if(ia!==ib){const t=(v-A[ax])/(Bp[ax]-A[ax]);out.push([A[0]+(Bp[0]-A[0])*t,A[1]+(Bp[1]-A[1])*t])}}if(!out.length)break}return out};
   for(const o of scene){if(o.hidden||o.type==='label'||(o.type==='box'&&o.h<.12)||(opts.noShadow&&opts.noShadow(o)))continue;const rc=receiverOf(o,scene),T0=rc?rc.z+rc.h:0,k=items(o),pts=[];
    const push=(x,y,z)=>{const h=Math.max(0,z-T0);pts.push([x+dx*h,y+dy*h])};
    if(o.type==='tree'){const R=o.w/2,cz=o.z+o.h*.66;for(let a=0;a<360;a+=30){const x=o.x+R*Math.cos(a*D2R),y=o.y+R*Math.sin(a*D2R);push(x,y,cz-R*.7);push(x,y,cz+R*.7)}push(o.x,o.y,o.z)}
    else if(o.type!=='box'){const r=o.w/2,cx=o.x+r,cy=o.y+o.l/2;for(let a=0;a<360;a+=20){const x=cx+r*Math.cos(a*D2R),y=cy+(o.l/2)*Math.sin(a*D2R);push(x,y,k.z0);push(x,y,k.z1)}}
    else for(const x of[k.x0,k.x1])for(const y of[k.y0,k.y1])for(const z of[k.z0,k.z1])push(x,y,z);
    let h=hull(pts);if(rc)h=clip(h,items(rc));if(h.length>=3)SH.push(h.map(q=>[q[0],q[1],T0+.004]))}}
  return{O,T,E,SH,PK}}
 function lineVerts(E){const out=[];for(const [a,b,c,w] of E){const q=(sx,sy)=>out.push(...a,...b,sx,sy,...c,w);q(0,-1);q(1,-1);q(1,1);q(0,-1);q(1,1);q(0,1)}return new Float32Array(out)}
 function bindFace(arr){gl.bindBuffer(gl.ARRAY_BUFFER,buf.f);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12)}
 function render(ctx,scene,cam,opts){if(!init())return false;const W=ctx.canvas.width,H=ctx.canvas.height;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const g=build(scene,cam,opts),M=matrix(cam,W,H),mode=opts.mode||'simple';
  gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clearStencil(0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);
  gl.useProgram(P.face);gl.uniformMatrix4fv(gl.getUniformLocation(P.face,'m'),false,M);
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1);
  if(mode==='wire')gl.colorMask(false,false,false,false);
  if(g.O.length){bindFace(new Float32Array(g.O));gl.depthMask(true);gl.drawArrays(gl.TRIANGLES,0,g.O.length/7)}
  gl.colorMask(true,true,true,true);
  if(g.SH.length&&mode==='shadow'){const a=[],c=[21/255,19/255,26/255,.24];for(const s of g.SH)for(let k=1;k<s.length-1;k++)a.push(...s[0],...c,...s[k],...c,...s[k+1],...c);bindFace(new Float32Array(a));gl.depthMask(false);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.drawArrays(gl.TRIANGLES,0,a.length/7);gl.disable(gl.STENCIL_TEST)}
  if(mode!=='wire'&&g.T.length){g.T.sort((a,b)=>a.dep-b.dep);gl.depthMask(false);for(const t of g.T){if(!t.arr.length)continue;bindFace(new Float32Array(t.arr));gl.drawArrays(gl.TRIANGLES,0,t.arr.length/7)}}
  if(mode==='wire'&&g.T.length){gl.colorMask(false,false,false,false);gl.depthMask(true);for(const t of g.T){bindFace(new Float32Array(t.arr));gl.drawArrays(gl.TRIANGLES,0,t.arr.length/7)}gl.colorMask(true,true,true,true)}
  gl.disable(gl.POLYGON_OFFSET_FILL);
  // edges
  gl.useProgram(P.line);gl.uniformMatrix4fv(gl.getUniformLocation(P.line,'m'),false,M);gl.uniform2f(gl.getUniformLocation(P.line,'r'),W,H);
  const drawLines=(E)=>{if(!E.length)return;const v=lineVerts(E);gl.bindBuffer(gl.ARRAY_BUFFER,buf.l);gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW);for(let i=0;i<5;i++)gl.enableVertexAttribArray(i);const st=4*(3+3+2+4+1);gl.vertexAttribPointer(0,3,gl.FLOAT,false,st,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,st,12);gl.vertexAttribPointer(2,2,gl.FLOAT,false,st,24);gl.vertexAttribPointer(3,4,gl.FLOAT,false,st,32);gl.vertexAttribPointer(4,1,gl.FLOAT,false,st,48);gl.drawArrays(gl.TRIANGLES,0,v.length/13)};
  gl.depthMask(false);
  if(mode==='wire'){gl.disable(gl.DEPTH_TEST);drawLines(g.E.map(([a,b,c,w])=>[a,b,[c[0],c[1],c[2],.28],w*.55]));gl.enable(gl.DEPTH_TEST)}
  drawLines(g.E);gl.disableVertexAttribArray(2);gl.disableVertexAttribArray(3);gl.disableVertexAttribArray(4);gl.depthMask(true);
  ctx.drawImage(cv,0,0);GLR.last={scene,cam,W,H,PK:g.PK};return true}
 // GPU-free picking: front-most triangle under the point (ortho ray)
 function pick(x,y,L,skip){L=L||GLR.last;const sk=new Set(skip||[]);if(!L)return null;const cam=L.cam,sx=(x-cam.cx)/cam.S,uy=-(y-cam.cy)/cam.S,r=[cam.ca,-cam.sa,0],u=[-cam.se*cam.sa,-cam.se*cam.ca,cam.ce],d=cam.d,c=cam.c;
  const o=[c[0]+sx*r[0]+uy*u[0],c[1]+sx*r[1]+uy*u[1],c[2]+sx*r[2]+uy*u[2]];let best=-1e9,id=null;
  for(const [a,b,cc,idx] of L.PK){const e1=sub(b,a),e2=sub(cc,a),p=crs(d,e2),det=e1[0]*p[0]+e1[1]*p[1]+e1[2]*p[2];if(Math.abs(det)<1e-12)continue;const inv=1/det,s=sub(o,a),U=(s[0]*p[0]+s[1]*p[1]+s[2]*p[2])*inv;if(U<0||U>1)continue;const q=crs(s,e1),V=(d[0]*q[0]+d[1]*q[1]+d[2]*q[2])*inv;if(V<0||U+V>1)continue;const t=(e2[0]*q[0]+e2[1]*q[1]+e2[2]*q[2])*inv;if(t>best&&!sk.has(L.scene[idx].id)){best=t;id=L.scene[idx].id}}
  return id}
 return{render,pick,available:()=>init()}})();

function draw(ctx,scene,cam,opts={}){if(opts.painter||!GLR.available())return drawPainter(ctx,scene,cam,opts);
 if(opts.grid)drawPainter(ctx,[],cam,{grid:opts.grid});
 GLR.render(ctx,scene,cam,opts);
 // selection outline: one dashed hull per object or group
 const sel=new Set([].concat(opts.sel||[]));if(sel.size){const grp=new Map();for(const o of scene){if(!sel.has(o.id)||o.hidden||o.type==='label')continue;const k=items(o),key=o.g||o.id;if(!grp.has(key))grp.set(key,[]);for(const x of[k.x0,k.x1])for(const y of[k.y0,k.y1])for(const z of[k.z0,k.z1])grp.get(key).push(cam.P(x,y,z))}
  const lw=opts.lw||2.4;ctx.save();ctx.setLineDash([8,5]);ctx.lineWidth=lw*1.5;ctx.strokeStyle='#6A3DF5';ctx.lineJoin='round';for(const pts of grp.values()){const h=hull(pts);ctx.beginPath();h.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.stroke()}ctx.restore()}
 const labels=scene.filter(o=>o.type==='label');if(labels.length&&opts.labels!==false)drawPainter(ctx,labels,cam,Object.assign({},opts,{grid:null,mode:'simple'}))}
function drawPainter(ctx,scene,cam,opts={}){const mode=opts.mode||'simple',lw=opts.lw||2.4,INK='#15131A',hits=opts.hits;
 const poly=(pts,fill,alpha,w,stroke,dash)=>{const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();
  if(fill){ctx.globalAlpha=alpha??1;ctx.fillStyle=fill;ctx.fill(p);ctx.globalAlpha=1}
  if(w){ctx.lineJoin='round';ctx.lineWidth=w;ctx.strokeStyle=stroke||INK;ctx.setLineDash(dash||[]);ctx.stroke(p);ctx.setLineDash([])}return p};
 const vis=n=>n[0]*cam.d[0]+n[1]*cam.d[1]+n[2]*cam.d[2]>1e-3;
 if(opts.grid){ctx.save();ctx.strokeStyle='rgba(21,19,26,.09)';ctx.lineWidth=1;const g=opts.grid;for(let i=g.x0;i<=g.x1;i+=1){const a=cam.P(i,g.y0,0),b=cam.P(i,g.y1,0);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}for(let j=g.y0;j<=g.y1;j+=1){const a=cam.P(g.x0,j,0),b=cam.P(g.x1,j,0);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}if(g.edge){const q=[[WORLD.x0,WORLD.y0],[WORLD.x1,WORLD.y0],[WORLD.x1,WORLD.y1],[WORLD.x0,WORLD.y1]].map(v=>cam.P(v[0],v[1],0));ctx.beginPath();q.forEach((v,i)=>i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]));ctx.closePath();ctx.fillStyle='rgba(251,249,245,.35)';ctx.fill();ctx.strokeStyle='rgba(106,61,245,.75)';ctx.lineWidth=lw*1.2;ctx.setLineDash([lw*5,lw*3.4]);ctx.stroke();ctx.setLineDash([])}ctx.restore()}
 // shadows grouped by receiver
 const shadows=new Map();
 if(mode==='shadow'){const sz=Math.sin(opts.sun.alt*D2R),sxy=Math.cos(opts.sun.alt*D2R)/Math.max(.08,sz),dx=-Math.sin(opts.sun.az*D2R)*sxy,dy=-Math.cos(opts.sun.az*D2R)*sxy;
  for(const o of scene){if(o.hidden||o.type==='label'||(o.type==='box'&&o.h<.12)||(opts.noShadow&&opts.noShadow(o)))continue;const r=receiverOf(o,scene),T0=r?r.z+r.h:0,k=items(o),pts=[];
   if(o.type==='tree'){const R=o.w/2,cz=o.z+o.h*.66;for(const a of[0,60,120,180,240,300]){const x=o.x+R*Math.cos(a*D2R),y=o.y+R*Math.sin(a*D2R);for(const z of[cz-R*.6,cz+R*.6]){const h=z-T0;pts.push(cam.P(x+dx*h,y+dy*h,T0))}}pts.push(cam.P(o.x,o.y,T0))}
   else if(o.type==='canopy'||o.type==='globe'){const r=o.w/2,cx=o.x+r,cy=o.y+r;for(let a=0;a<360;a+=30){const x=cx+r*Math.cos(a*D2R),y=cy+r*Math.sin(a*D2R);for(const z of[k.z0,k.z1]){const h=Math.max(0,z-T0);pts.push(cam.P(x+dx*h,y+dy*h,T0))}}}
   else if(o.type==='cyl'){const r=o.w/2,cx=o.x+r,cy=o.y+o.l/2;for(let a=0;a<360;a+=30){const x=cx+r*Math.cos(a*D2R),y=cy+(o.l/2)*Math.sin(a*D2R);for(const z of[k.z0,k.z1]){const h=Math.max(0,z-T0);pts.push(cam.P(x+dx*h,y+dy*h,T0))}}}
   else for(const x of[k.x0,k.x1])for(const y of[k.y0,k.y1])for(const z of[k.z0,k.z1]){const h=Math.max(0,z-T0);pts.push(cam.P(x+dx*h,y+dy*h,T0))}
   const key=r?r.id:'_g';if(!shadows.has(key))shadows.set(key,[]);shadows.get(key).push(hull(pts))}}
 const paintShadows=(key,clip)=>{const S=shadows.get(key);if(!S)return;ctx.save();if(clip)ctx.clip(clip);const p=new Path2D();for(const h of S){h.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath()}ctx.fillStyle='rgba(21,19,26,.24)';ctx.fill(p,'nonzero');ctx.restore()};
 paintShadows('_g');
 const seq=order(scene,cam);const selSet=new Set([].concat(opts.sel||[])),selFaces=[];
 for(const o of seq){const a=items(o),OP=o.opacity!=null?Math.max(0,Math.min(1,o.opacity/100)):null;
  if(o.type==='tree'){const t0=cam.P(o.x,o.y,o.z),t1=cam.P(o.x,o.y,o.z+o.h*.42),c=cam.P(o.x,o.y,o.z+o.h*.66),R=o.w/2*cam.S*1.08;
   // icosahedron seen vertex-on: outer hexagon, inner triangle, 10 visible faces
   const hx=[],ins=[];for(let k=0;k<6;k++){const g=(-90+k*60)*D2R;hx.push([c[0]+R*Math.cos(g),c[1]+R*Math.sin(g)])}
   for(let k=0;k<3;k++){const g=(-90+k*120)*D2R;ins.push([c[0]+R*.5*Math.cos(g),c[1]+R*.5*Math.sin(g)])}
   const F=[[ins[0],ins[1],ins[2]]];for(let i=0;i<3;i++){const a=ins[i],b=ins[(i+1)%3],h0=hx[2*i],h1=hx[2*i+1],h2=hx[(2*i+2)%6];F.push([a,h0,h1],[a,h1,b],[b,h1,h2])}
   ctx.beginPath();ctx.moveTo(t0[0],t0[1]);ctx.lineTo(t1[0],t1[1]);ctx.lineWidth=mode==='wire'?lw:lw*1.5;ctx.strokeStyle=INK;ctx.stroke();
   if(mode==='wire'){for(const f of F)poly(f,null,1,lw*.55,'#6A3DF5');const p=poly(hx,null,1,lw,'#6A3DF5');hits&&hits.push([o.id,p])}
   else{const tc=o.color||'#C9B8FF';for(const f of F){const mx=(f[0][0]+f[1][0]+f[2][0])/3-c[0],my=(f[0][1]+f[1][1]+f[2][1])/3-c[1],t=1.02+(-mx*.55-my*.85)/R*.3;poly(f,tone(tc,Math.max(.68,Math.min(1.14,t))),OP??1,lw*.55)}const p=poly(hx,null,1,lw);hits&&hits.push([o.id,p])}
   if(selSet.has(o.id)){const a=hx.slice();a.k=o.g||o.id;selFaces.push(a)}continue}
  if(o.type==='canopy'){const r=o.w/2,cx=o.x+r,cy=o.y+r,col=o.color||MAT[o.mat]||'#FF5B3A',ap=cam.P(cx,cy,o.z+o.h),rim=[];for(let k=0;k<8;k++){const g=(k*45+22.5)*D2R;rim.push([cx+r*Math.cos(g),cy+r*Math.sin(g)])}
   const fc=rim.map((q,k)=>{const q2=rim[(k+1)%8],mx=(q[0]+q2[0])/2-cx,my=(q[1]+q2[1])/2-cy;return{pts:[ap,cam.P(q[0],q[1],o.z),cam.P(q2[0],q2[1],o.z)],dep:mx*cam.d[0]+my*cam.d[1],t:.86+.14*(-(mx*.6+my*.8)/r)}}).sort((a,b)=>a.dep-b.dep);
   for(const f of fc){if(mode==='wire')poly(f.pts,null,1,lw*.6,INK);else poly(f.pts,tone(col,Math.max(.72,Math.min(1.12,f.t+.08))),OP??1,lw*.6)}
   const out=hull(rim.map(q=>cam.P(q[0],q[1],o.z)).concat([ap]));const p=poly(out,null,1,lw);hits&&hits.push([o.id,p]);if(selSet.has(o.id)){const a=out.slice();a.k=o.g||o.id;selFaces.push(a)}continue}
  if(o.type==='globe'){const r=o.w/2,c=cam.P(o.x+r,o.y+r,o.z+r),R=r*cam.S,col=o.color||'#FBF9F5',p=new Path2D();p.arc(c[0],c[1],R,0,Math.PI*2);
   if(mode!=='wire'){ctx.globalAlpha=OP??1;ctx.fillStyle=tone(col,.86);ctx.fill(p);ctx.save();ctx.clip(p);ctx.beginPath();ctx.arc(c[0]-R*.22,c[1]-R*.26,R*.86,0,Math.PI*2);ctx.fillStyle=tone(col,1.02);ctx.fill();ctx.restore();ctx.globalAlpha=1}
   ctx.lineWidth=lw;ctx.strokeStyle=INK;ctx.stroke(p);hits&&hits.push([o.id,p]);if(selSet.has(o.id)){const sq=[];for(let k=0;k<24;k++)sq.push([c[0]+R*Math.cos(k/24*6.283),c[1]+R*Math.sin(k/24*6.283)]);sq.k=o.g||o.id;selFaces.push(sq)}continue}
  if(o.type==='cyl'){const col=o.color||MAT[o.mat]||'#FBF9F5',glass=o.mat==='glass',r=o.w/2,ry=o.l/2,cx=o.x+r,cy=o.y+ry,N=32,top=[],bot=[];
   for(let i=0;i<N;i++){const g=i/N*Math.PI*2,x=cx+r*Math.cos(g),y=cy+ry*Math.sin(g);top.push(cam.P(x,y,o.z+o.h));bot.push(cam.P(x,y,o.z))}
   const sil=hull(top.concat(bot));
   if(mode==='wire'){poly(bot,null,1,lw*.55,'rgba(21,19,26,.35)',[5,5]);const p=poly(sil,null,1,lw,glass?'#6A3DF5':INK);poly(top,null,1,lw,glass?'#6A3DF5':INK);hits&&hits.push([o.id,p]);if(selSet.has(o.id)){const a=sil.slice();a.k=o.g||o.id;selFaces.push(a)}continue}
   const p=poly(sil,tone(col,.82),(OP??(glass?.62:1)),lw,glass?'#2A2440':INK);
   // soft side shading band: lighter half facing +x+y
   if(cam.d[2]<.999){ctx.save();ctx.clip(p);const ang=Math.atan2(cam.d[1],cam.d[0]);const half=[];for(let i=0;i<=N/2;i++){const g=ang-Math.PI/2+i/(N/2)*Math.PI*.55,x=cx+r*Math.cos(g),y=cy+ry*Math.sin(g);half.push(cam.P(x,y,o.z))}for(let i=N/2;i>=0;i--){const g=ang-Math.PI/2+i/(N/2)*Math.PI*.55,x=cx+r*Math.cos(g),y=cy+ry*Math.sin(g);half.push(cam.P(x,y,o.z+o.h))}poly(half,tone(col,.93),OP!=null?OP*.85:(glass?.5:1),0);ctx.restore();poly(sil,null,1,lw,glass?'#2A2440':INK)}
   if(cam.d[2]>1e-3){poly(top,tone(col,1),(OP??(glass?.62:1)),lw,glass?'#2A2440':INK);if(shadows.has(o.id)){const clip=new Path2D();top.forEach((q,i)=>i?clip.lineTo(q[0],q[1]):clip.moveTo(q[0],q[1]));clip.closePath();paintShadows(o.id,clip);poly(top,null,1,lw)}}
   hits&&hits.push([o.id,p]);if(selSet.has(o.id)){const a=sil.slice();a.k=o.g||o.id;selFaces.push(a)}continue}
  const col=o.color||MAT[o.mat]||'#FBF9F5',glass=o.mat==='glass'||o.mat==='water',fs=[];
  for(const [n,t,f] of FACES){const pts=f(a).map(q=>cam.P(...q));
   if(mode==='wire'){if(!vis(n))poly(pts,null,1,lw*.55,'rgba(21,19,26,.35)',[5,5]);continue}
   if(!vis(n))continue;fs.push([n,pts,t])}
  if(mode==='wire'){for(const [n,t,f] of FACES){if(!vis(n))continue;const pts=f(a).map(q=>cam.P(...q));const p=poly(pts,null,1,lw,glass?'#6A3DF5':INK);hits&&hits.push([o.id,p]);fs.push([n,pts,t])}}
  else for(const [n,pts,t] of fs){const p=poly(pts,tone(col,t),(OP??(glass?.62:1)),lw,glass?'#2A2440':INK);hits&&hits.push([o.id,p]);
   if(o.mat==='fins'&&n[2]===0){const hor=n[0]!==0,F=Math.max(3,Math.round((hor?a.y1-a.y0:a.x1-a.x0)*2.2));for(let i=0;i<F;i++){const u=(i+.5)/F,xa=hor?(n[0]>0?a.x1:a.x0):a.x0+(a.x1-a.x0)*u,ya=hor?a.y0+(a.y1-a.y0)*u:(n[1]>0?a.y1:a.y0),p1=cam.P(xa,ya,a.z0),p2=cam.P(xa,ya,a.z1);ctx.beginPath();ctx.moveTo(p1[0],p1[1]);ctx.lineTo(p2[0],p2[1]);ctx.lineWidth=Math.max(1,lw*.5);ctx.strokeStyle=INK;ctx.stroke()}}
   if(o.mat==='water'&&n[2]===1&&mode!=='wire'){ctx.save();ctx.clip(p);ctx.strokeStyle='#FBF9F5';ctx.lineWidth=Math.max(1.2,lw*.75);ctx.lineCap='round';const W=a.x1-a.x0,Lw=a.y1-a.y0,along=W>=Lw;for(let r=.35;r<(along?Lw:W);r+=.5){ctx.beginPath();const len=along?W:Lw,N=Math.max(12,Math.round(len*10));for(let k=0;k<=N;k++){const u=k/N*len,v=r+Math.sin(u*5.5+r*3)*.07,q=along?cam.P(a.x0+u,a.y0+v,a.z1):cam.P(a.x0+v,a.y0+u,a.z1);k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.stroke()}ctx.restore();poly(pts,null,1,lw,'#2A2440')}
   if(n[2]===1&&shadows.has(o.id)){const clip=new Path2D();pts.forEach((q,i)=>i?clip.lineTo(q[0],q[1]):clip.moveTo(q[0],q[1]));clip.closePath();paintShadows(o.id,clip);poly(pts,null,1,lw)}}
  if(selSet.has(o.id)){const a=[].concat(...fs.map(f=>f[1]));a.k=o.g||o.id;selFaces.push(a)}}
 if(selFaces.length){const grp=new Map();for(const it of selFaces){const k=it.k||'_';if(!grp.has(k))grp.set(k,[]);grp.get(k).push(...it)}for(const [k,pts] of grp){if(k==='_'||pts.length<3)continue;poly(hull(pts),null,1,lw*1.6,'#6A3DF5',[8,5])}}
 // labels: arrow to the anchor, text box always facing the camera
 if(opts.labels!==false)for(const o of scene){if(o.type!=='label'||o.hidden)continue;if(o.dk&&o.dk!=='tag'){drawDiag(ctx,o,cam,lw,selSet.has(o.id),hits);continue}const A=cam.P(o.x,o.y,o.z),E=cam.P(o.x+o.dx,o.y+o.dy,o.z+o.dz),k=lw/2.4,fs=Math.max(9,13*k);
  ctx.font=`800 ${fs}px Inter`;const txt=(o.text||'Label').toUpperCase(),tw=ctx.measureText(txt).width,bw=tw+fs*1.4,bh=fs*2.1,bx=E[0]-bw/2,by=E[1]-bh/2;
  const ang=Math.atan2(A[1]-E[1],A[0]-E[0]),hl=fs*.9;
  ctx.strokeStyle=INK;ctx.lineWidth=Math.max(1.4,lw*.75);ctx.beginPath();ctx.moveTo(E[0],E[1]);ctx.lineTo(A[0]-Math.cos(ang)*hl*.6,A[1]-Math.sin(ang)*hl*.6);ctx.stroke();
  ctx.fillStyle=INK;ctx.beginPath();if(o.dk==='tag')ctx.arc(A[0],A[1],fs*.32,0,7);else{ctx.moveTo(A[0],A[1]);ctx.lineTo(A[0]-Math.cos(ang-.45)*hl,A[1]-Math.sin(ang-.45)*hl);ctx.lineTo(A[0]-Math.cos(ang+.45)*hl,A[1]-Math.sin(ang+.45)*hl);ctx.closePath()}ctx.fill();
  const box=new Path2D();box.roundRect(bx,by,bw,bh,o.dk==='tag'?bh/2:fs*.35);ctx.fillStyle=selSet.has(o.id)?'#C9B8FF':(o.color||'#FBF9F5');ctx.fill(box);ctx.lineWidth=Math.max(1.4,lw*.75);ctx.strokeStyle=selSet.has(o.id)?'#6A3DF5':INK;ctx.stroke(box);
  ctx.fillStyle=o.color==='#15131A'||o.color==='#6A3DF5'?'#FBF9F5':INK;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,E[0],E[1]+fs*.05);ctx.textBaseline='alphabetic';hits&&hits.push([o.id,box])}}

// ---------- diagram marks (PRO): arrows, wind, zones, level marks, tags. Stored as labels with o.dk ----------
const DIAG_COL={arrow:'#15131A',wind:'#6A3DF5',zone:'#6A3DF5',level:'#6A3DF5',tag:'#FBF9F5'};
function diagPath(o,cam){const len=Math.hypot(o.dx,o.dy)||1,ux=o.dx/len,uy=o.dy/len,vx=-uy,vy=ux,N=28,pts=[];
 for(let i=0;i<=N;i++){const t=i/N,b=(o.bend||0)*len*.35*4*t*(1-t);pts.push(cam.P(o.x+o.dx*t+vx*b,o.y+o.dy*t+vy*b,o.z))}return pts}
function strokeHit(pts,w){const L=[],R=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*w,ny=dx/l*w;L.push([pts[i][0]+nx,pts[i][1]+ny]);R.push([pts[i][0]-nx,pts[i][1]-ny])}const p=new Path2D();[...L,...R.reverse()].forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();return p}
function arrowLine(ctx,pts,col,w,st){ctx.save();ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';
 const a=pts[pts.length-2],b=pts[pts.length-1],ang=Math.atan2(b[1]-a[1],b[0]-a[0]),hl=w*3.2;
 if(st==='dash')ctx.setLineDash([w*2.6,w*2]);else if(st==='dot')ctx.setLineDash([.1,w*2]);
 ctx.beginPath();pts.forEach((q,i)=>{const e=i===pts.length-1?[q[0]-Math.cos(ang)*hl*.7,q[1]-Math.sin(ang)*hl*.7]:q;i?ctx.lineTo(e[0],e[1]):ctx.moveTo(e[0],e[1])});ctx.stroke();ctx.setLineDash([]);
 ctx.beginPath();ctx.moveTo(b[0],b[1]);ctx.lineTo(b[0]-Math.cos(ang-.5)*hl,b[1]-Math.sin(ang-.5)*hl);ctx.lineTo(b[0]-Math.cos(ang+.5)*hl,b[1]-Math.sin(ang+.5)*hl);ctx.closePath();ctx.fill();ctx.restore()}
function drawDiag(ctx,o,cam,lw,sel,hits){const k=lw/2.4,col=o.color||DIAG_COL[o.dk]||'#15131A',INK='#15131A',w=Math.max(2.5,4.2*k);
 if(sel){ctx.save();ctx.shadowColor='#6A3DF5';ctx.shadowBlur=10*k}
 if(o.dk==='arrow'){const pts=diagPath(o,cam);arrowLine(ctx,pts,col,w,o.st||'solid');hits&&hits.push([o.id,strokeHit(pts,w*2.5)])}
 else if(o.dk==='wind'){const len=Math.hypot(o.dx,o.dy)||1,ux=o.dx/len,uy=o.dy/len,vx=-uy,vy=ux,H=new Path2D();
  for(let i=0;i<3;i++){const off=(i-1)*len*.22,L=len*(1-i*.18),pts=[];for(let j=0;j<=24;j++){const t=j/24,wv=Math.sin(t*Math.PI*2)*len*.06;pts.push(cam.P(o.x+vx*(off+wv)+ux*L*t,o.y+vy*(off+wv)+uy*L*t,o.z))}
   if(i===0)arrowLine(ctx,pts,col,w,'solid');else{ctx.save();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();pts.forEach((q,j)=>j?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke();ctx.restore()}H.addPath(strokeHit(pts,w*2.5))}
  hits&&hits.push([o.id,H])}
 else if(o.dk==='zone'){const rx=Math.max(.3,Math.hypot(o.dx,o.dy)),ry=rx*.72,p=new Path2D();for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,q=cam.P(o.x+Math.cos(a)*rx,o.y+Math.sin(a)*ry,o.z);i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1])}p.closePath();
  ctx.save();ctx.globalAlpha=.85;ctx.fillStyle=col;ctx.fill(p);ctx.globalAlpha=1;ctx.setLineDash([w*2,w*1.6]);ctx.lineWidth=Math.max(1.4,lw*.75);ctx.strokeStyle=INK;ctx.stroke(p);ctx.setLineDash([]);
  const c=cam.P(o.x,o.y,o.z),fs=Math.max(9,13*k);ctx.font=`800 ${fs}px Inter`;ctx.letterSpacing=(fs*.12)+'px';ctx.fillStyle=col==='#6A3DF5'||col==='#15131A'||col==='#FF5B3A'?'#FBF9F5':INK;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText((o.text||'ZONE').toUpperCase(),c[0],c[1]);ctx.letterSpacing='0px';ctx.textBaseline='alphabetic';ctx.restore();hits&&hits.push([o.id,p])}
 else if(o.dk==='level'){const A=cam.P(o.x,o.y,o.z),fs=Math.max(9,13*k),s=fs*1.25,t=o.text||((o.z>=0?'+':'')+o.z.toFixed(2));ctx.save();ctx.font=`800 ${fs}px Inter`;const tw=ctx.measureText(t).width;
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(A[0]+s*.55,A[1]-s*.8);ctx.lineTo(A[0]-s*.55,A[1]-s*.8);ctx.closePath();ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=Math.max(1.4,lw*.75);ctx.beginPath();ctx.moveTo(A[0]-s*.9,A[1]);ctx.lineTo(A[0]+s*1.3+tw,A[1]);ctx.stroke();
  ctx.fillStyle=INK;ctx.textAlign='left';ctx.fillText(t,A[0]+s*.85,A[1]-s*.25);ctx.restore();const p=new Path2D();p.rect(A[0]-s,A[1]-s*1.3,s*2.4+tw,s*1.5);hits&&hits.push([o.id,p])}
 if(sel)ctx.restore()}
