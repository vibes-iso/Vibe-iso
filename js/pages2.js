/* ================= SOUND: tiny synthesized effects, no audio files ================= */
const SFX=(()=>{let AC,M;const on=()=>store.get('sfx',true);
 try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}
 function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();M=AC.createGain();M.gain.value=.5;const k=AC.createDynamicsCompressor();k.threshold.value=-14;M.connect(k).connect(AC.destination)}if(AC.state==='suspended')AC.resume();return AC}
 function env(g,t,a,d,p){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
 function tone(f,{t=0,type='sine',a=.004,d=.12,v=.5,to=null,dt=null,hp=null}={}){const c=AC,T=c.currentTime+t,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,T);if(to)o.frequency.exponentialRampToValueAtTime(to,T+(dt||d));let n=o;if(hp){const h=c.createBiquadFilter();h.type='highpass';h.frequency.value=hp;n.connect(h);n=h}n.connect(g).connect(M);env(g,T,a,d,v);o.start(T);o.stop(T+a+d+.05)}
 function noise({t=0,d=.08,v=.3,f=2000,q=1,type='bandpass',to=null}={}){const c=AC,T=c.currentTime+t,n=Math.ceil(c.sampleRate*(d+.05)),b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,T);if(to)fl.frequency.exponentialRampToValueAtTime(to,T+d);fl.Q.value=q;const g=c.createGain();s.connect(fl).connect(g).connect(M);env(g,T,.002,d,v);s.start(T);s.stop(T+d+.05)}
 function clack(t,v,bands){const c=AC,T=c.currentTime+t,n=Math.ceil(c.sampleRate*.006),b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=c.createBufferSource();s.buffer=b;const out=c.createGain();out.gain.value=v;out.connect(M);const dry=c.createGain();dry.gain.value=.5;s.connect(dry).connect(out);for(const [f,q,g] of bands){const fl=c.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q;const gg=c.createGain();gg.gain.value=g;s.connect(fl).connect(gg).connect(out)}s.start(T)}
 const PENTA=[0,2,4,7,9,12,14,16,19,21,24],hz=s=>392*Math.pow(2,s/12);
 const FX={
  place(l=0){const f=hz(PENTA[Math.max(0,Math.min(l,PENTA.length-1))]);tone(f,{type:'triangle',d:.09,v:.55,to:f*.92,dt:.05});tone(f*2,{d:.05,v:.12});noise({d:.025,v:.18,f:3200,q:.8})},
  pop(){tone(520,{d:.08,v:.45,to:880,dt:.04});tone(1300,{t:.02,d:.05,v:.1})},
  del(){noise({d:.16,v:.28,f:1800,to:300,q:.9});tone(300,{type:'triangle',d:.12,v:.25,to:150})},
  rotate(){noise({d:.018,v:.25,f:5000,q:2});noise({t:.055,d:.018,v:.18,f:4200,q:2})},
  undo(){tone(700,{type:'triangle',d:.07,v:.3,to:500});tone(500,{t:.05,type:'triangle',d:.07,v:.2,to:380})},
  lock(){noise({d:.015,v:.3,f:3000,q:3});tone(900,{t:.01,type:'square',d:.025,v:.08,hp:600})},
  shutter(){clack(0,1,[[1100,9,2.2],[2600,12,1.8],[5200,10,1.2],[180,3,1.4]]);noise({d:.04,v:.12,f:3500,q:.6});clack(.075,.85,[[1250,10,2],[3000,13,1.6],[6000,9,1],[220,3,1]]);noise({t:.075,d:.05,v:.1,f:2800,q:.6})},
  like(){tone(660,{d:.07,v:.35,to:990,dt:.05});tone(1320,{t:.06,d:.12,v:.22})},
  follow(){tone(587,{type:'triangle',d:.08,v:.3});tone(880,{t:.07,type:'triangle',d:.12,v:.28})},
  publish(){[523,659,784,1046].forEach((f,i)=>tone(f,{t:i*.075,type:'triangle',d:.22-i*.02,v:.3}));noise({t:.3,d:.25,v:.06,f:6000,q:.5,type:'highpass'})},
  welcome(){[392,494,587,784].forEach((f,i)=>tone(f,{t:i*.06,d:.3,v:.2}));tone(1175,{t:.24,type:'triangle',d:.35,v:.12})},
  cash(){clack(0,.6,[[2400,12,1.5],[4800,10,1]]);[2093,2637,3136].forEach((f,i)=>tone(f,{t:.06+i*.03,d:.35,v:.12}));noise({t:.06,d:.35,v:.05,f:9000,q:.5,type:'highpass'})},
  // Vibo: tiny chirps, quieter than the Studio sounds
  vOpen(){tone(620,{d:.07,v:.16,to:930,dt:.05});tone(930,{t:.075,d:.09,v:.14,to:1240,dt:.06})},
  vClose(){tone(900,{d:.08,v:.34,to:600,dt:.06})},
  vTap(){tone(1050,{d:.04,v:.24,to:1250,dt:.02})},
  vSay(){tone(780,{d:.05,v:.1,to:900,dt:.03});tone(1040,{t:.08,d:.06,v:.1,to:1180,dt:.04})},
  vStep(){tone(880,{d:.07,v:.32,to:1100,dt:.04})},
  vDone(){[784,988,1319].forEach((f,i)=>tone(f,{t:i*.07,d:.12,v:.13}))},
  vwink(){tone(1200,{d:.07,v:.36,to:1900,dt:.05});tone(1900,{t:.07,d:.05,v:.12})},
  vtongue(){for(let i=0;i<4;i++)tone(300+i*18,{t:i*.055,type:'triangle',d:.045,v:.14,to:220})},
  vwow(){tone(420,{d:.26,v:.4,to:1150,dt:.2})},
  vlove(){tone(784,{d:.1,v:.12,to:830});tone(1175,{t:.11,d:.18,v:.11,to:1245})},
  vdizzy(){for(let i=0;i<5;i++)tone(i%2?620:900,{t:i*.1,d:.1,v:.1,to:i%2?900:620,dt:.09})},
  vsquint(){for(let i=0;i<4;i++)tone(980-i*70,{t:i*.075,d:.045,v:.12,to:1150-i*70,dt:.03})},
  vhappy(){[660,880,1100].forEach((f,i)=>tone(f,{t:i*.065,d:.07,v:.12,to:f*1.1,dt:.04}))},
  error(){tone(220,{type:'square',d:.07,v:.12,hp:200});tone(196,{t:.09,type:'square',d:.1,v:.12,hp:200})}};
 const api={on,toggle(){store.set('sfx',!on());if(on())FX.pop();return on()}};
 for(const k in FX)api[k]=(...a)=>{if(!on())return;try{if(ac())FX[k](...a)}catch(e){}};
 // stacking level from height in metres: each storey (~2.5 m) is one note higher
 api.placeAt=z=>api.place(Math.round((z||0)/2.5));return api})();
const IC_SND=on=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/>${on?'<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>':'<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`;
const allPosts=()=>(CLOUD.on?S.remote:S.mine).concat(SEEDS());
const likesOf=p=>p.likes!=null?p.likes:p.v.month;
const fmt=n=>n>=1000?(n/1000).toFixed(1).replace('.0','')+'k':String(n);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s),app=$('#app');
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2200)};
const isMobile=()=>matchMedia('(max-width:760px)').matches;
/* live post canvases: render + gentle look-at-pointer — drawn only while on screen */
const live=new Set();
const io=new IntersectionObserver(es=>{for(const e of es){const o=e.target._o;if(!o)continue;o.vis=e.isIntersecting;if(o.vis&&!o.drawn){o.drawn=true;o.render()}}},{rootMargin:'300px 0px'});
function mountPost(cv,p,opts={}){const ctx=cv.getContext('2d');const st={az:45,el:35.26,taz:45,tel:35.26};
 const render=()=>{const r=cv.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),W=Math.max(10,r.width*dpr),H=Math.max(10,r.height*dpr);if(cv.width!==Math.round(W)){cv.width=Math.round(W);cv.height=Math.round(H)}
  ctx.fillStyle=p.bg||'#F1ECE3';ctx.fillRect(0,0,cv.width,cv.height);const cam=fitCam(p.objs,st.az,st.el,cv.width,cv.height,opts.pad||.8);
  draw(ctx,p.objs,cam,{mode:p.mode,sun:p.sun||{az:135,alt:45},lw:Math.max(1.2,1.6*dpr)});
  if(p.bg==='#15131A'){/* keep edges readable on ink */}
  ctx.font=`900 ${11*dpr}px Inter`;ctx.fillStyle=p.bg==='#15131A'?'#F1ECE3':'#15131A';ctx.textAlign='right';ctx.fillText('vibe ISO',cv.width-10*dpr,cv.height-10*dpr)};
 const o={cv,st,render,vis:false,drawn:false};live.add(o);
 io.observe(cv);cv._o=o;
 cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();st.taz=45+((e.clientX-r.left)/r.width-.5)*24;st.tel=35.26-((e.clientY-r.top)/r.height-.5)*12});
 cv.addEventListener('pointerleave',()=>{st.taz=45;st.tel=35.26});if(opts.now){o.vis=true;o.drawn=true;render()}return o}
let rafOn=false;function loop(){for(const o of live){if(!o.cv.isConnected){live.delete(o);io.unobserve(o.cv);continue}if(!o.vis)continue;const s=o.st,da=s.taz-s.az,de=s.tel-s.el;if(Math.abs(da)>.05||Math.abs(de)>.05){s.az+=da*.12;s.el+=de*.12;o.render()}}requestAnimationFrame(loop)}
if(!rafOn){rafOn=true;requestAnimationFrame(loop)}
addEventListener('resize',()=>{for(const o of live)if(o.vis)o.render();else o.drawn=false;if(S.route==='studio'&&ST.resize)ST.resize()});
const safeImg=u=>typeof u==='string'&&(/^https:\/\/diqktecyhdbsliakxfvg\.supabase\.co\/storage\/v1\/object\/public\/avatars\/[\w\-\/.]+$/.test(u)||/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(u))?u:'';
const pAv=(p,st='')=>{const ph=safeImg(p.photo);return ph?`<span class="av" style="${st}background:url('${ph}') center/cover;color:transparent" aria-hidden="true">${esc(p.init)}</span>`:`<span class="av" style="${st}background:${p.av}">${esc(p.init)}</span>`};
function postCard(p){const on=!!S.voted[p.id],f=!!S.followed[p.author],n=p.v[S.tab==='popular'?S.range:'month']+(on&&!p.db?1:0),cmts=p.comments.length+(S.extraComments[p.id]||[]).length;
 return `<article class="card post"><div class="who"><a href="#u/${encodeURIComponent(p.author)}" class="ulink" style="display:flex;align-items:center;gap:10px;flex:1;min-width:0">${pAv(p)}<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:14px">${esc(p.author)}</div><div class="mute" style="font-size:12px;font-weight:600">${esc(p.when)} · ${catName(p.cat).toUpperCase()}</div></div></a>${(S.user&&p.author===S.user.handle)||S.mine.includes(p)?'':`<button class="btn sm ${f?'on':''}" data-follow="${esc(p.author)}">${f?'Following':'Follow'}</button>`}</div>
 <canvas data-post="${p.id}" aria-label="${esc(p.title)}" role="img"></canvas>
 <div class="pmeta"><h3>${esc(p.title)}</h3><div class="prow"><button class="vote ${on?'on':''}" data-vote="${p.id}" aria-label="Upvote"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l9 12H3z"/></svg>${fmt(n)}</button>
 <button class="vote" data-open="${p.id}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 5h16v11H9l-5 4z"/></svg>${cmts}</button>
 ${canRemix(p)?`<button class="btn sm no-m" style="margin-left:auto;background:var(--lilac)" data-remix="${p.id}">Remix</button>`:'<span class="lbl mute" style="margin-left:auto;font-size:10px" title="The author turned Remix off">REMIX OFF</span>'}</div></div></article>`}
function hydratePosts(root){root.querySelectorAll('canvas[data-post]').forEach(cv=>{const p=allPosts().find(q=>q.id===cv.dataset.post);if(p)mountPost(cv,p)})}
/* ================= HOME ================= */
function home(){const top=allPosts().slice().sort((a,b)=>likesOf(b)-likesOf(a)).slice(0,3);
 app.innerHTML=`<div class="grid"><section class="wrap hero">
 <div><div class="lbl v">VIBE ISO — BY VIBE STUDIO</div><h1 style="margin-top:18px">BOXES IN.<br><span>BEAUTY OUT.</span></h1>
 <p>Isometric massing diagrams for your projects in minutes. No 3D skills needed — stack, style, shoot.</p>
 <a class="btn big no-m" href="#studio">BUILD →</a><a class="btn big desk" href="#feed">EXPLORE THE FEED →</a>
 <div class="desk mute" style="margin-top:16px;font-size:13px;font-weight:700">Building works on desktop — open VIBE ISO on your laptop.</div></div>
 <div class="fig"><canvas id="heroCv" width="1400" height="1000" role="img" aria-label="3D isometric house that looks toward your cursor"></canvas></div></section></div>
 ${typeof TUT!=='undefined'?TUT.card():''}
 ${top.length||loadingFeed()?`<section class="wrap sec"><div class="sech"><h2>TRENDING <span class="v">NOW.</span></h2><span class="lbl mute">MOST LIKED</span></div>
 <div class="tgrid">${loadingFeed()?skCard()+skCard()+skCard():top.map(postCard).join('')}</div><div style="display:flex;justify-content:center;margin-top:28px"><a class="btn dark" style="min-height:56px;padding:0 36px;letter-spacing:3px" href="#feed">SHOW MORE IN THE FEED →</a></div></section>`:''}
 <section class="wrap sec"><div class="sech"><h2>BEST-SELLING <span class="v">PACKS.</span></h2><span class="lbl mute">REVIT · PHOTOSHOP · AUTOCAD</span></div>
 <div class="tgrid">${[0,11,10,17].map(i=>packCard(PACKS[i],i)).join('')}</div><div style="display:flex;justify-content:center;margin-top:28px"><a class="btn" style="min-height:56px;padding:0 36px;letter-spacing:3px" href="#store">SEE ALL PACKS →</a></div></section>
 <section class="wrap sec"><div class="about"><div><div class="lbl" style="color:var(--lilac)">ABOUT</div><h2>MADE BY <span style="color:var(--lilac)">VIBE.</span></h2><p>Vibe Studio is an architecture, interior and 3D studio. VIBE ISO is the look we built for our own reels — now it's a free tool for students and architects to present their projects.</p></div>
 <div class="soc"><a class="btn" href="#contact" style="background:var(--violet);border-color:var(--ink);box-shadow:4px 4px 0 var(--lilac)"><span>QUESTION OR IDEA? WRITE TO US</span><span>→</span></a><a class="btn" href="https://www.instagram.com/vibe_studio1/"><span>INSTAGRAM</span><span>@vibe_studio1 →</span></a><a class="btn" href="https://www.youtube.com/@vibe_studio1"><span>YOUTUBE</span><span>@vibe_studio1 →</span></a><a class="btn" href="https://www.tiktok.com/@vibe_studio1"><span>TIKTOK</span><span>@vibe_studio1 →</span></a></div></div></section>`;
 hydratePosts(app);mountPacks(app);
 const cv=$('#heroCv'),ctx=cv.getContext('2d'),scene=TEMPLATES.villa(),st={az:45,el:35.26,ta:45,te:35.26};const base=fitCam(scene,45,35.26,cv.width,cv.height,.84);
 const r=()=>{ctx.clearRect(0,0,cv.width,cv.height);const cam=makeCam(st.az,st.el,base.S,base.cx,base.cy,base.c);draw(ctx,scene,cam,{mode:'shadow',sun:{az:150,alt:48},lw:4})};
 const mv=e=>{st.ta=45+Math.max(-1,Math.min(1,(e.clientX/innerWidth-.5)*2))*9;st.te=35.26-Math.max(-1,Math.min(1,(e.clientY/innerHeight-.5)*2))*6};
 addEventListener('pointermove',mv);r();
 const tick=()=>{if(!cv.isConnected){removeEventListener('pointermove',mv);return}const da=st.ta-st.az,de=st.te-st.el;if(Math.abs(da)>.02||Math.abs(de)>.02){st.az+=da*.06;st.el+=de*.06;r()}requestAnimationFrame(tick)};requestAnimationFrame(tick)}
/* ================= FEED ================= */
function feed(){let list=allPosts();
 if(S.cat!=='all')list=list.filter(p=>(p.cat||'concepts')===S.cat);
 if(S.q){const q=S.q.toLowerCase();list=list.filter(p=>p.title.toLowerCase().includes(q)||p.author.toLowerCase().includes(q))}
 if(S.tab==='popular'||S.q)list=list.slice().sort((a,b)=>b.v[S.range]-a.v[S.range]);else list=list.filter(p=>S.followed[p.author]||S.mine.includes(p));
 const creators=CLOUD.on?(()=>{const m={};for(const p of S.remote){const c=m[p.author]||(m[p.author]=[p.author,p.init,p.av,0,0,p.photo]);c[3]++;c[4]+=p.likes||0}return Object.values(m).sort((a,b)=>b[4]-a[4]||b[3]-a[3]).slice(0,4).map(([h,i,bg,n,l,ph])=>[h,i,bg,n+(n===1?' project':' projects')+' · '+fmt(l)+(l===1?' like':' likes'),ph])})():[['@vibe_studio1','V','#6A3DF5','42 projects · 18k votes'],['@lina.arch','L','#C9B8FF','17 projects · 6.1k votes'],['@k.hassan','K','#FF5B3A','11 projects · 4.4k votes'],['@omar.studio','O','#E3D3BB','9 projects · 3.2k votes']];
 const used=hdUsed();
 app.innerHTML=`<section class="wrap" style="padding-block:36px 10px"><div class="lbl v">01 — FEED</div><h1 style="font-size:clamp(48px,7vw,100px);letter-spacing:-.04em;margin-top:12px">STACK IT. <span class="v">SHOOT IT.</span></h1></section>
 <section class="wrap sec" style="padding-top:20px"><div class="flay"><div>
 <div class="bar"><div class="seg" role="tablist"><button class="${S.tab==='following'?'on':''}" data-tab="following">Following</button><button class="${S.tab==='popular'?'on':''}" data-tab="popular">Popular</button></div>
 ${S.tab==='popular'?`<div style="display:flex;gap:6px;flex-wrap:wrap">${[['today','TODAY'],['month','MONTH'],['year','YEAR']].map(([k,l])=>`<button class="chip ${S.range===k?'on':''}" data-range="${k}">${l}</button>`).join('')}</div>`:'<span class="lbl mute">NEWEST FROM PEOPLE YOU FOLLOW</span>'}</div>
 <div class="bar" style="margin-top:-6px"><label class="fsel ${S.cat!=='all'?'on':''}" title="Filter by category">${FILTER_ICON}<span style="position:absolute;left:-9999px">Category</span><select id="fcat" data-v>${[['all','All categories'],...CATS].map(([k,l])=>`<option value="${k}" ${S.cat===k?'selected':''}>${l}</option>`).join('')}</select></label><label style="position:relative;min-width:200px;flex:1;max-width:280px"><span style="position:absolute;left:-9999px">Search projects or people</span><input class="field" id="fq" value="${esc(S.q)}" placeholder="Search projects or @people" style="height:40px"></label></div>
 ${loadingFeed()?skCards(6):list.length||(CLOUD.on&&S.feedMore)?`<div class="fgrid">${list.map(postCard).join('')}</div>${CLOUD.on&&S.feedMore?`<div id="feedMore" style="margin-top:18px">${skCards(list.length?2:4)}</div>`:''}`:`<div class="panel">${S.q||S.cat!=='all'?'Nothing matches. Try another category or search.':S.tab==='following'?'Follow people to fill this tab.':'No projects yet. Be the first — <a href="#studio" style="font-weight:800;color:var(--violet)">build one in the Studio →</a>'}</div>`}</div>
 <aside class="side">${CLOUD.on?`<div class="panel chal"><div class="lbl" style="opacity:.85">WEEKLY CHALLENGES</div><h3>COMING SOON.</h3><p style="margin:0 0 14px;font-size:14px">One theme a week, community votes, winner featured on @vibe_studio1.</p><a class="btn" href="#studio">PRACTISE IN THE STUDIO →</a></div>`:`<div class="panel chal"><div class="lbl" style="opacity:.85">WEEKLY CHALLENGE</div><h3>ONE COURTYARD.</h3><p style="margin:0 0 14px;font-size:14px">Max 6 boxes, one tree. Top voted gets featured on @vibe_studio1.</p><a class="btn" href="#challenge">SEE THE CHALLENGE →</a></div>`}
 ${loadingFeed()?`<div class="panel"><div class="lbl" style="margin-bottom:8px">TOP CREATORS</div>${skRows(4)}</div>`:creators.length?`<div class="panel"><div class="lbl" style="margin-bottom:8px">TOP CREATORS</div>${creators.map(([h,i,bg,m,ph])=>{const f=!!S.followed[h];return `<div class="crow"><a href="#u/${encodeURIComponent(h)}" class="ulink" style="display:flex;align-items:center;gap:10px;flex:1;min-width:0">${pAv({photo:ph,init:i,av:bg})}<div style="flex:1"><div style="font-weight:800;font-size:14px">${h}</div><div class="mute" style="font-size:12px;font-weight:600">${m}</div></div></a>${S.user&&S.user.handle===h?'':`<button class="btn sm ${f?'on':''}" data-follow="${h}">${f?'Following':'Follow'}</button>`}</div>`}).join('')}</div>`:''}
 <div class="panel no-m" style="background:var(--ink);color:var(--cream)">${S.user&&store.get('pro',false)?`<div class="lbl" style="color:var(--lilac)">VIBE ISO PRO</div><div style="font-size:46px;font-weight:900;letter-spacing:-2px">UNLIMITED</div><div style="font-size:13px;color:#D8D2E6">HD shots, video and exports — no watermark.</div>`:S.user?`<div class="lbl" style="color:var(--lilac)">YOUR HD SHOTS TODAY</div><div style="font-size:46px;font-weight:900;letter-spacing:-2px">${Math.max(0,2-used)} / 2</div><div style="font-size:13px;color:#D8D2E6">left without watermark. Watermarked shots are always free.</div>`:`<div class="lbl" style="color:var(--lilac)">FREE HD SHOTS</div><div style="font-size:46px;font-weight:900;letter-spacing:-2px">2 / DAY</div><div style="font-size:13px;color:#D8D2E6">with a free account. Watermarked shots are always free.</div>`}</div></aside></div></section>`;
 hydratePosts(app);
 const fm=$('#feedMore');if(fm){const ob=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;ob.disconnect();CLOUD.loadMore().then(()=>{if(S.route==='feed')rerender()})},{rootMargin:'900px 0px'});ob.observe(fm)}
 $('#fcat').onchange=e=>{S.cat=e.target.value;rerender()};
 const fq=$('#fq');let ft;fq.oninput=()=>{clearTimeout(ft);ft=setTimeout(()=>{S.q=fq.value.trim();const pos=fq.selectionStart;rerender();const f2=$('#fq');f2.focus();f2.setSelectionRange(pos,pos)},250)}}
/* ================= STORE ================= */
const COVER_BASE=location.hostname.endsWith('workers.dev')||/vibe-iso\./.test(location.hostname)?'covers/':'https://vibe-iso.vibestudio404.workers.dev/covers/';
const PACKS=[
['Ultimate Revit Pack','1,200+ families from every pack','REVIT','ultimate-pack','all bundle furniture'],
['Beds Pack','37 beds','REVIT','beds-pack','bedroom furniture'],
['Doors Pack','500+ doors','REVIT','doors-pack','door interior exterior'],
['Kitchen Pack','67 families','REVIT','kitchen-pack','kitchen appliances cabinets'],
['Seating Pack','420+ seats','REVIT','seating-pack','sofa chair furniture'],
['Storage Pack','160+ units','REVIT','storage-pack','shelves cabinets furniture'],
['Gym Pack','18 machines','REVIT','gym-revit-pack','fitness sport'],
['Playground Pack','26 families','REVIT','playground-pack','park kids landscape'],
['Railing Pack','17 railings','REVIT','railing-pack','balcony stairs'],
['Cars Pack','19 vehicles','REVIT','cars-pack','vehicles parking'],
['Gym Blocks','40+ AutoCAD blocks','AUTOCAD','gym-autocad-blocks','fitness sport cad dwg'],
['Complete Brushes','110+ brushes · 5 sets','PHOTOSHOP','complete-brushes','all bundle'],
['People Brushes','38 brushes','PHOTOSHOP','people-brushes','silhouettes human'],
['Trees Brushes','25 brushes','PHOTOSHOP','trees-brushes','plants landscape'],
['Clouds Brushes','16 brushes','PHOTOSHOP','clouds-brushes','sky'],
['Light Brushes','12 brushes','PHOTOSHOP','light-brushes','lighting spot'],
['Architecture Brushes','20 brushes','PHOTOSHOP','architecture-brushes','north arrow symbols'],
['Landscape Park Kit','33 PNG + brush set','PHOTOSHOP','landscape-park-kit','park playground png']];
const SWC={REVIT:'#6A3DF5',PHOTOSHOP:'#FF5B3A',AUTOCAD:'#15131A'};
function packCard(k,i){return `<article class="card post" data-pk="${i}"><img class="sk" onload="this.classList.remove('sk')" src="${COVER_BASE}${k[3]}.webp" alt="${esc(k[0])} cover" loading="lazy" width="900" height="900" style="border-radius:0;display:block;width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-bottom:2px solid var(--ink)"><div class="pmeta"><span class="lbl" style="font-size:10px;border:1.5px solid ${SWC[k[2]]};color:${SWC[k[2]]};border-radius:999px;padding:3px 8px">${k[2]}</span><h3 style="margin-top:10px">${esc(k[0])}</h3><div class="mute" style="font-size:13px;font-weight:600">${esc(k[1])}</div><div class="prow" style="justify-content:space-between">${CLOUD.on?'<span class="lbl v" style="font-size:11px">COMING SOON</span>':`<b style="font-size:20px">Price TBA</b><button class="btn pri sm" data-buy="${i}">Buy with PayPal</button>`}</div></div></article>`}
function mountPacks(){}
function storeView(){app.innerHTML=`<section class="wrap" style="padding-block:36px 10px"><div class="lbl v">STORE</div><h1 style="font-size:clamp(48px,7vw,100px);letter-spacing:-.04em;margin-top:12px">${CLOUD.on?'COMING <span class="v">SOON.</span>':'VIBE <span class="v">PACKS.</span>'}</h1><p class="mute" style="max-width:560px;font-weight:600">${CLOUD.on?'Architectural packs made by Vibe Studio — opening soon. Here is a first look at what is coming.':'Architectural packs made by Vibe Studio. Payment through PayPal; your download unlocks after the payment is confirmed.'}</p>${CLOUD.on?'<a class="btn" href="https://www.instagram.com/vibe_studio1/" style="margin-top:16px;min-height:52px;padding:0 24px;background:var(--white);color:var(--ink)">FOLLOW @VIBE_STUDIO1 →</a>':''}</section>
 <section class="wrap sec"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:18px"><label class="fsel ${(S.pcat||'ALL')!=='ALL'?'on':''}" id="pkF" title="Filter by software">${FILTER_ICON}<span style="position:absolute;left:-9999px">Software</span><select id="pkSel" data-v>${[['ALL','All software'],['REVIT','Revit'],['PHOTOSHOP','Photoshop'],['AUTOCAD','AutoCAD']].map(([c,l])=>`<option value="${c}" ${(S.pcat||'ALL')===c?'selected':''}>${l}</option>`).join('')}</select></label><input class="field" id="pkQ" type="search" placeholder="Search packs — doors, kitchen, trees…" value="${esc(S.pq||'')}" style="flex:1;min-width:200px;max-width:360px" aria-label="Search packs"></div><div class="sgrid" id="pkGrid"></div></section>`;
 const draw=()=>{const q=(S.pq||'').trim().toLowerCase(),c=S.pcat||'ALL';const L=PACKS.map((k,i)=>[k,i]).filter(([k])=>(c==='ALL'||k[2]===c)&&(!q||(k[0]+' '+k[1]+' '+k[2]+' '+k[4]).toLowerCase().includes(q)));$('#pkGrid').innerHTML=L.length?L.map(([k,i])=>packCard(k,i)).join(''):'<div class="panel">No packs match that search.</div>'};draw();
 $('#pkSel').onchange=e=>{S.pcat=e.target.value;$('#pkF').classList.toggle('on',S.pcat!=='ALL');draw()};
 $('#pkQ').oninput=e=>{S.pq=e.target.value;draw()};
 mountPacks(app)}
/* ================= POST DETAIL ================= */
function openPost(id){const p=allPosts().find(q=>q.id===id);if(!p)return;if(p.db&&!p._cl){p._cl=1;CLOUD.loadComments(p).then(()=>{p._cld=1;if($('#modal').classList.contains('open')&&$('#bigCv'))openPost(id)})}const cm=p.comments.concat(S.extraComments[id]||[]);
 $('#mbox').innerHTML=`<div class="l"><div style="display:flex;align-items:center;gap:10px"><a href="#u/${encodeURIComponent(p.author)}" class="ulink" style="display:flex;align-items:center;gap:10px">${pAv(p)}<div><b>${esc(p.author)}</b><div class="mute" style="font-size:12px">${esc(p.when)}</div></div></a><button class="ico x" data-close aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" stroke="#15131A" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
 <canvas id="bigCv" style="width:100%;aspect-ratio:4/3;border:2px solid var(--ink);border-radius:14px" role="img" aria-label="${esc(p.title)}"></canvas><h2 style="font-size:30px;letter-spacing:-1px">${esc(p.title)}</h2>${p.caption?`<p style="margin:0;font-weight:600">${esc(p.caption)}</p>`:''}<div class="mute" style="font-size:12px;font-weight:700;letter-spacing:.5px">${catName(p.cat).toUpperCase()} · ${nObj(p.objs)} OBJECTS · ${p.mode.toUpperCase()}${p.remixOf?' · REMIX':''}</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" id="fsB">⤢ FULL SCREEN</button><button class="btn sm" id="shB">🔗 SHARE LINK</button>${canRemix(p)?`<button class="btn sm" style="background:var(--lilac)" data-remix="${p.id}">REMIX</button>`:''}${p.db&&p.uid===CLOUD.uid?`<button class="btn sm" id="delPost" style="background:var(--cream)">DELETE</button>`:''}</div></div>
 <div class="r"><div class="lbl">WHAT PEOPLE SAY · ${cm.length}</div><div>${p.db&&!p._cld?skRows(3):''}${cm.map(([w,t])=>`<div class="cm"><span class="av" style="width:30px;height:30px;font-size:12px;background:var(--sand)">${esc(w[1].toUpperCase())}</span><div><b>${esc(w)}</b> ${esc(t)}</div></div>`).join('')||(p.db&&!p._cld?'':'<div class="mute">No comments yet — be the first.</div>')}</div>
 ${CLOUD.on&&!S.user?`<button type="button" class="btn" id="cLogin" style="margin-top:auto;width:100%;min-height:48px">LOG IN TO COMMENT</button>`:`<form id="cf" style="display:flex;gap:8px;margin-top:auto"><label style="flex:1"><span style="position:absolute;left:-9999px">Comment</span><input class="field" id="ci" placeholder="Write a comment" maxlength="280"></label><button class="btn pri">Post</button></form>`}</div>`;
 $('#modal').classList.add('open');mountPost($('#bigCv'),p,{pad:.78,now:1});
 $('#fsB').onclick=()=>fullView(p);const dp=$('#delPost');if(dp){let arm=false;dp.onclick=()=>{if(!arm){arm=true;dp.textContent='CLICK AGAIN TO DELETE';setTimeout(()=>{arm=false;if(dp.isConnected)dp.textContent='DELETE'},4000);return}closeModal();CLOUD.deletePost(p)}}$('#shB').onclick=()=>shareLink(p);
 if($('#cLogin'))$('#cLogin').onclick=()=>requireAccount('Log in to comment.',()=>openPost(id));if($('#cf'))$('#cf').onsubmit=async e=>{e.preventDefault();const v=$('#ci').value.trim();if(!v)return;if(p.db){if(await CLOUD.comment(p,v.slice(0,500))){openPost(id);rerender()}return}(S.extraComments[id]=S.extraComments[id]||[]).push(['@you',v]);store.set('cm',S.extraComments);openPost(id);rerender()}}
function publishSheet(SN){const u=S.user,def=!(u.privacy&&u.privacy.remix===false),guess=ST.scene.some(o=>o.ak==='crane')?'buildings':ST.scene.some(o=>o.type==='cyl'&&o.h>8)?'buildings':'villas';
 $('#mbox').innerHTML=`<div class="l" style="gap:14px"><div style="display:flex;align-items:center"><div class="lbl v">PUBLISH TO THE FEED</div><button class="ico x" data-close aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" stroke="#15131A" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><canvas id="pubCv" style="width:100%;aspect-ratio:4/3;border:2px solid var(--ink);border-radius:14px"></canvas></div>
 <div class="r" style="gap:12px"><label class="cf">TITLE<input class="field" id="pT" maxlength="60" value="${esc(SN.title||ST.title||'')}" placeholder="Courtyard house, Jeddah"></label>
 <label class="cf">CAPTION (OPTIONAL)<textarea class="field" id="pC" maxlength="280" rows="3" style="height:auto;padding:10px 12px;resize:vertical" placeholder="What's the idea?"></textarea></label>
 <div><div class="lbl" style="margin-bottom:8px">CATEGORY</div><div style="display:flex;gap:6px;flex-wrap:wrap">${CATS.map(([k,l])=>`<button type="button" class="chip ${k===guess?'on':''}" data-pcat="${k}">${l}</button>`).join('')}</div></div>
 <label class="perk" style="cursor:pointer;border:0"><span style="flex:1"><b style="display:block">Allow Remix</b><span class="mute" style="font-size:12px;font-weight:600">Others can open a copy in their Studio. Your post never changes.</span></span><input type="checkbox" id="pR" ${def?'checked':''} style="width:22px;height:22px;accent-color:#6A3DF5"></label>
 <div class="mute" style="font-size:12px;font-weight:700">${nObj(ST.scene)} objects · ${(JSON.stringify(SCN.pack(ST.scene)).length/1024).toFixed(1)} KB</div>
 <button class="btn pri" id="pGo" style="min-height:52px;margin-top:auto">Publish →</button></div>`;
 $('#modal').classList.add('open');let cat=guess;const pv={id:'pv',objs:ST.scene.filter(o=>!o.phid),bg:SN.bg,mode:ST.mode,sun:ST.sun};mountPost($('#pubCv'),pv,{pad:.8,now:1});
 $('#mbox').querySelectorAll('[data-pcat]').forEach(b=>b.onclick=()=>{cat=b.dataset.pcat;$('#mbox').querySelectorAll('[data-pcat]').forEach(q=>q.classList.toggle('on',q===b))});
 $('#pGo').onclick=async()=>{const title=$('#pT').value.trim();if(!title){toast('Give it a title');$('#pT').focus();return}
  if(CLOUD.on){const b=$('#pGo');b.disabled=true;b.textContent='Publishing…';try{await CLOUD.publish({title,caption:$('#pC').value.trim().slice(0,280),cat,allowRemix:$('#pR').checked,remixOf:ST.remixOf||null,mode:ST.mode,bg:SN.bg,sun:ST.sun});closeModal();S.tab='following';S.cat='all';S.q='';location.hash='feed';rerender();SFX.publish();toast('Published to the feed')}catch(x){b.disabled=false;b.textContent='Publish →';toast(x.message||'Could not publish — check your connection')}return}
  const id='m'+Date.now(),snap=SCN.pack(ST.scene.filter(o=>!o.phid));
  S.mine.unshift({id,sc:snap,objs:SCN.unpack(snap),bg:SN.bg,title,caption:$('#pC').value.trim().slice(0,280),cat,allowRemix:$('#pR').checked,remixOf:ST.remixOf||null,author:S.user.handle,init:S.user.handle[1].toUpperCase(),av:'#FF5B3A',mode:ST.mode,sun:ST.sun,v:{today:0,month:0,year:0},when:'now',comments:[]});
  saveMine(S.mine.slice(0,12));closeModal();S.tab='following';S.cat='all';S.q='';location.hash='feed';SFX.publish();toast('Published to your feed')}}
function shareLink(p){const url=(CLOUD.on?location.origin+location.pathname:SITE_URL)+'#p/'+p.id;const done=()=>toast('Link copied');if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(done,()=>prompt('Copy this link:',url));else prompt('Copy this link:',url)}
function fullView(p){const w=document.createElement('div');w.className='fv';w.style.background=p.bg||'#F1ECE3';
 w.innerHTML=`<canvas aria-label="${esc(p.title)}" role="img"></canvas><div class="fvbar" style="color:${p.bg==='#15131A'||p.bg==='#6A3DF5'?'#F1ECE3':'#15131A'}"><b>${esc(p.title)}</b><span>${esc(p.author)} · ${nObj(p.objs)} objects · drag to turn</span><button class="btn sm" data-fvx>CLOSE ✕</button></div>`;
 document.body.appendChild(w);const cv=w.querySelector('canvas'),ctx=cv.getContext('2d');let az=45,el=35.26,drag=null;
 const R2=()=>{const d=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*d;cv.height=innerHeight*d;ctx.fillStyle=p.bg||'#F1ECE3';ctx.fillRect(0,0,cv.width,cv.height);draw(ctx,p.objs,fitCam(p.objs,az,el,cv.width,cv.height,.82),{mode:p.mode,sun:p.sun||{az:135,alt:45},lw:2*d})};R2();
 cv.onpointerdown=e=>{drag=[e.clientX,e.clientY,az,el];cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(!drag)return;az=drag[2]-(e.clientX-drag[0])*.4;el=Math.max(8,Math.min(85,drag[3]+(e.clientY-drag[1])*.25));R2()};cv.onpointerup=()=>drag=null;
 const close=()=>{w.remove();removeEventListener('resize',R2);removeEventListener('keydown',kd)},kd=e=>{if(e.key==='Escape')close()};addEventListener('resize',R2);addEventListener('keydown',kd);w.querySelector('[data-fvx]').onclick=close;
 if(w.requestFullscreen&&!isMobile())w.requestFullscreen().catch(()=>{})}
/* ================= SNAPSHOT ================= */
const today=()=>new Date().toISOString().slice(0,10);
function useCredit(){store.set('credits',Math.max(0,store.get('credits',0)-1));if(CLOUD.on&&CLOUD.db)CLOUD.db.rpc('use_hd_credit').then(()=>{},()=>{})}
function hdUsed(){const h=store.get('hd',{});return h.d===today()?h.n:0}
/* ================= 3D EXPORT (OBJ / DAE / DXF) ================= */
const EXP=(()=>{const PHI=(1+Math.sqrt(5))/2;
 const icoV=[[-1,PHI,0],[1,PHI,0],[-1,-PHI,0],[1,-PHI,0],[0,-1,PHI],[0,1,PHI],[0,-1,-PHI],[0,1,-PHI],[PHI,0,-1],[PHI,0,1],[-PHI,0,-1],[-PHI,0,1]].map(v=>{const l=Math.hypot(...v);return v.map(c=>c/l)});
 const icoF=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 const hex=c=>{const n=parseInt(c.slice(1),16);return[(n>>16)/255,((n>>8)&255)/255,(n&255)/255]};
 // every object -> list of parts {name, color, alpha, polys:[[ [x,y,z],... ], ...]}
 function meshes(scene){const out=[];const orient=(polys,c)=>polys.map(p=>{const a=p[0],b=p[1],d=p[2],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],m=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length,s[2]+q[2]/p.length],[0,0,0]);return (m[0]-c[0])*n[0]+(m[1]-c[1])*n[1]+(m[2]-c[2])*n[2]<0?p.slice().reverse():p});
  const box=(x0,y0,z0,x1,y1,z1)=>orient(FACES.map(f=>f[2]({x0,y0,z0,x1,y1,z1})),[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2]);
  const ring=(cx,cy,r,z,N)=>Array.from({length:N},(_,i)=>[cx+r*Math.cos(i/N*Math.PI*2),cy+r*Math.sin(i/N*Math.PI*2),z]);
  const ico=(cx,cy,cz,r)=>orient(icoF.map(f=>f.map(i=>[cx+icoV[i][0]*r,cy+icoV[i][1]*r,cz+icoV[i][2]*r])),[cx,cy,cz]);
  for(const o of scene){if(o.hidden||o.type==='label')continue;const col=o.color||MAT[o.mat]||'#FBF9F5',alpha=o.opacity!=null?o.opacity/100:((o.mat==='glass'||o.mat==='water')?.6:1),name=(o.name||objName(o)),part={name,group:o.g?(o.gname||'Group'):null,color:col,alpha,mat:o.mat||'tree',polys:[]};
   if(o.type==='box')part.polys=box(o.x,o.y,o.z,o.x+o.w,o.y+o.l,o.z+o.h);
   else if(o.type==='cyl'){const r=o.w/2,cx=o.x+r,cy=o.y+o.l/2,N=24,b=ring(cx,cy,r,o.z,N),t=ring(cx,cy,r,o.z+o.h,N);const P=[b.slice(),t.slice()];for(let i=0;i<N;i++)P.push([b[i],b[(i+1)%N],t[(i+1)%N],t[i]]);part.polys=orient(P,[cx,cy,o.z+o.h/2])}
   else if(o.type==='tree'){const R=o.w/2,cz=o.z+o.h*.66;part.polys=ico(o.x,o.y,cz,R);out.push({name:name+' trunk',group:part.group,color:'#15131A',alpha:1,mat:'ink',polys:box(o.x-.05,o.y-.05,o.z,o.x+.05,o.y+.05,cz-R*.8)})}
   else if(o.type==='canopy'){const r=o.w/2,cx=o.x+r,cy=o.y+r,N=8,rim=ring(cx,cy,r,o.z,N),ap=[cx,cy,o.z+o.h];const P=[rim.slice()];for(let i=0;i<N;i++)P.push([rim[i],rim[(i+1)%N],ap]);part.polys=orient(P,[cx,cy,o.z+o.h/3])}
   else if(o.type==='globe'){const r=o.w/2;part.polys=ico(o.x+r,o.y+r,o.z+r,r)}
   if(part.polys.length)out.push(part)}return out}
 const clean=s=>String(s).replace(/[^\w\-]+/g,'_').slice(0,40)||'part';
 function obj(scene,base){const M=meshes(scene),mats=new Map();let o=`# VIBE ISO export · units: metres · Z up\nmtllib ${base}.mtl\n`,vi=1;
  for(const m of M){const key=m.color+'_'+m.alpha;if(!mats.has(key))mats.set(key,'vibe_'+m.color.slice(1)+(m.alpha<1?'_glass':''));
   o+=`o ${clean((m.group?m.group+'__':'')+m.name)}\n${m.group?`g ${clean(m.group)}\n`:''}usemtl ${mats.get(key)}\n`;
   for(const p of m.polys){for(const v of p)o+=`v ${v[0].toFixed(4)} ${v[1].toFixed(4)} ${v[2].toFixed(4)}\n`;o+='f '+p.map((_,i)=>vi+i).join(' ')+'\n';vi+=p.length}}
  let mtl='# VIBE ISO materials\n';for(const [key,n] of mats){const [c,a]=key.split('_'),[r,g,b]=hex(c);mtl+=`newmtl ${n}\nKd ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)}\nKa 0 0 0\nd ${(+a).toFixed(2)}\nillum 1\n\n`}
  return{obj:o,mtl}}
 function dae(scene){const M=meshes(scene),eff=new Map();let geo='',nodes=new Map();
  M.forEach((m,i)=>{const key=m.color+'_'+m.alpha;if(!eff.has(key))eff.set(key,'m'+eff.size);const tris=[];for(const p of m.polys)for(let k=1;k<p.length-1;k++)tris.push(p[0],p[k],p[k+1]);
   const pos=tris.map(v=>v.map(c=>c.toFixed(4)).join(' ')).join(' ');const id='g'+i;
   geo+=`<geometry id="${id}" name="${clean(m.name)}"><mesh><source id="${id}-p"><float_array id="${id}-pa" count="${tris.length*3}">${pos}</float_array><technique_common><accessor source="#${id}-pa" count="${tris.length}" stride="3"><param name="X" type="float"/><param name="Y" type="float"/><param name="Z" type="float"/></accessor></technique_common></source><vertices id="${id}-v"><input semantic="POSITION" source="#${id}-p"/></vertices><triangles material="${eff.get(key)}" count="${tris.length/3}"><input semantic="VERTEX" source="#${id}-v" offset="0"/><p>${tris.map((_,k)=>k).join(' ')}</p></triangles></mesh></geometry>`;
   const node=`<node id="n${i}" name="${clean(m.name)}"><instance_geometry url="#${id}"><bind_material><technique_common><instance_material symbol="${eff.get(key)}" target="#${eff.get(key)}-mat"/></technique_common></bind_material></instance_geometry></node>`;
   const g=m.group||'';if(!nodes.has(g))nodes.set(g,[]);nodes.get(g).push(node)});
  let effects='',materials='';for(const [key,id] of eff){const [c,a]=key.split('_'),[r,g,b]=hex(c);effects+=`<effect id="${id}-fx"><profile_COMMON><technique sid="t"><lambert><diffuse><color>${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} 1</color></diffuse><transparency><float>${(+a).toFixed(2)}</float></transparency></lambert></technique></profile_COMMON></effect>`;materials+=`<material id="${id}-mat" name="vibe_${c.slice(1)}"><instance_effect url="#${id}-fx"/></material>`}
  let scn='';let gi=0;for(const [g,list] of nodes){scn+=g?`<node id="grp${gi++}" name="${clean(g)}">${list.join('')}</node>`:list.join('')}
  return `<?xml version="1.0" encoding="utf-8"?>\n<COLLADA xmlns="http://www.collada.org/2005/11/COLLADASchema" version="1.4.1"><asset><contributor><authoring_tool>VIBE ISO</authoring_tool></contributor><unit name="meter" meter="1"/><up_axis>Z_UP</up_axis></asset><library_effects>${effects}</library_effects><library_materials>${materials}</library_materials><library_geometries>${geo}</library_geometries><library_visual_scenes><visual_scene id="scene" name="VIBE_ISO">${scn}</visual_scene></library_visual_scenes><scene><instance_visual_scene url="#scene"/></scene></COLLADA>`}
 function dxf(scene){const M=meshes(scene),ACI={ '#FBF9F5':7,'#FF5B3A':30,'#15131A':250,'#C9B8FF':171,'#C99A6B':32,'#E3D3BB':51,'#6A3DF5':170,'#D6D0C6':8};
  const layers=new Map();let ent='';
  for(const m of M){const L=clean(m.group?m.group:'VIBE_'+(m.mat||'part')).toUpperCase();if(!layers.has(L))layers.set(L,ACI[m.color.toUpperCase()]||ACI[m.color]||7);
   for(const p of m.polys){const tris=p.length<=4?[p]:p.slice(1,-1).map((_,k)=>[p[0],p[k+1],p[k+2]]);
    for(const t of tris){const q=t.length===3?[t[0],t[1],t[2],t[2]]:t;ent+=`0\n3DFACE\n8\n${L}\n`;q.forEach((v,i)=>{ent+=`${10+i}\n${v[0].toFixed(4)}\n${20+i}\n${v[1].toFixed(4)}\n${30+i}\n${v[2].toFixed(4)}\n`})}}}
  let tab=`0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLAYER\n70\n${layers.size}\n`;for(const [n,c] of layers)tab+=`0\nLAYER\n2\n${n}\n70\n0\n62\n${c}\n6\nCONTINUOUS\n`;tab+='0\nENDTAB\n0\nENDSEC\n';
  return `0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n6\n0\nENDSEC\n${tab}0\nSECTION\n2\nENTITIES\n${ent}0\nENDSEC\n0\nEOF\n`}
 // GLB (glTF 2.0 binary): colours, glass transparency, names, groups. Y up, metres.
 function glb(scene){const M=meshes(scene),lin=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);const mats=[],mIdx=new Map(),meshesJ=[],nodes=[],groups=new Map(),chunks=[],views=[],acc=[];let off=0;
  const push=(arr,target)=>{const b=new Uint8Array(arr.buffer);views.push({buffer:0,byteOffset:off,byteLength:b.byteLength,target});chunks.push(b);off+=b.byteLength;const pad=(4-off%4)%4;if(pad){chunks.push(new Uint8Array(pad));off+=pad}return views.length-1};
  for(const m of M){const key=m.color+'_'+m.alpha;if(!mIdx.has(key)){const c=hex(m.color).map(lin);mats.push({name:'vibe_'+m.color.slice(1)+(m.alpha<1?'_glass':''),pbrMetallicRoughness:{baseColorFactor:[c[0],c[1],c[2],m.alpha],metallicFactor:0,roughnessFactor:m.alpha<1?.1:.85},...(m.alpha<1?{alphaMode:'BLEND'}:{}),doubleSided:true});mIdx.set(key,mats.length-1)}
   const P=[],N=[];const Y=v=>[v[0],v[2],-v[1]];
   for(const p of m.polys)for(let k=1;k<p.length-1;k++){const a=Y(p[0]),b=Y(p[k]),c=Y(p[k+1]),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(const q of[a,b,c]){P.push(...q);N.push(n[0]/l,n[1]/l,n[2]/l)}}
   if(!P.length)continue;const pa=new Float32Array(P),mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<pa.length;i+=3)for(let j=0;j<3;j++){mn[j]=Math.min(mn[j],pa[i+j]);mx[j]=Math.max(mx[j],pa[i+j])}
   const vp=push(pa,34962),vn=push(new Float32Array(N),34962);acc.push({bufferView:vp,componentType:5126,count:pa.length/3,type:'VEC3',min:mn,max:mx},{bufferView:vn,componentType:5126,count:pa.length/3,type:'VEC3'});
   meshesJ.push({name:m.name,primitives:[{attributes:{POSITION:acc.length-2,NORMAL:acc.length-1},material:mIdx.get(key)}]});nodes.push({name:m.name,mesh:meshesJ.length-1});
   if(m.group){if(!groups.has(m.group))groups.set(m.group,[]);groups.get(m.group).push(nodes.length-1)}}
  const root=[];const inG=new Set([].concat(...groups.values()));nodes.forEach((n,i)=>{if(!inG.has(i))root.push(i)});for(const [g,ch] of groups){nodes.push({name:g,children:ch});root.push(nodes.length-1)}
  const json={asset:{version:'2.0',generator:'VIBE ISO'},scene:0,scenes:[{name:'VIBE ISO',nodes:root}],nodes,meshes:meshesJ,materials:mats,accessors:acc,bufferViews:views,buffers:[{byteLength:off}]};
  let js=new TextEncoder().encode(JSON.stringify(json));const jp=(4-js.length%4)%4;if(jp){const t=new Uint8Array(js.length+jp);t.set(js);t.fill(32,js.length);js=t}
  const total=12+8+js.length+8+off,out=new Uint8Array(total),dv=new DataView(out.buffer);dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);dv.setUint32(12,js.length,true);dv.setUint32(16,0x4E4F534A,true);out.set(js,20);
  let p=20+js.length;dv.setUint32(p,off,true);dv.setUint32(p+4,0x004E4942,true);p+=8;for(const c of chunks){out.set(c,p);p+=c.length}return new Blob([out],{type:'model/gltf-binary'})}
 // tiny ZIP (stored, no compression) for OBJ + MTL
 const crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
 const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
 function zip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  for(const [name,text] of files){const d=enc.encode(text),n=enc.encode(name),c=crc(d),h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,n.length,true);parts.push(new Uint8Array(h.buffer),n,d);
   const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint32(16,c,true);ch.setUint32(20,d.length,true);ch.setUint32(24,d.length,true);ch.setUint16(28,n.length,true);ch.setUint32(42,off,true);cen.push(new Uint8Array(ch.buffer),n);off+=30+n.length+d.length}
  const cs=cen.reduce((s,a)=>s+a.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:'application/zip'})}
 return{obj,dae,dxf,glb,zip,meshes}})();
function snapshot(){const SN=ST.snap||(ST.snap={kind:'image',ratio:'4:5',bg:'#F1ECE3',hd:false,grid:false,shadows:true,labels:true,showTitle:true,scale:false,north:false,vtype:'spin',vq:'std'});SN.title=ST.title;
 const R={'1:1':[1,1],'4:5':[4,5],'9:16':[9,16],'16:9':[16,9]};
 const dims=base=>{const [a,b]=R[SN.ratio];return a>=b?[Math.round(base*a/b),base]:[base,Math.round(base*b/a)]};
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,back=t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)};
 // one frame of the poster: background, model, title, watermark
 function paint(c,W,H,scene,az,el,fitS,wm){const dark=SN.bg==='#15131A'||SN.bg==='#6A3DF5';c.fillStyle=SN.bg;c.fillRect(0,0,W,H);
  const vis=ST.scene.filter(o=>!o.hidden);const b=bounds(vis);const cam=makeCam(az,el,fitS,W/2,H*.54,[(b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2]);
  const lw=Math.max(2,W/430),mode=ST.mode==='shadow'&&!SN.shadows?'simple':ST.mode;
  draw(c,scene.filter(o=>!o.hidden),cam,{mode,sun:ST.sun,lw,labels:SN.labels,grid:SN.grid?{x0:Math.floor(b.x0)-4,x1:Math.ceil(b.x1)+4,y0:Math.floor(b.y0)-4,y1:Math.ceil(b.y1)+4}:null});

  // scale bar (true to the model's ground scale) and north arrow, both optional
  {const fg=dark?'#F1ECE3':'#15131A',bgc=dark?'#15131A':'#FBF9F5',u=W/1080;
   if(SN.scale){const ppm=cam.S*Math.hypot(cam.ca,cam.se*cam.sa)||cam.S;let m=[1,2,5,10,20,50,100,200].find(v=>v*ppm>=W*.16)||200;const L=m*ppm,x=W*.06,y=H-62*u,h=12*u;c.lineWidth=2.5*u;c.strokeStyle=fg;
    for(let i=0;i<4;i++){c.fillStyle=i%2?bgc:fg;c.fillRect(x+i*L/4,y,L/4,h);c.strokeRect(x+i*L/4,y,L/4,h)}c.fillStyle=fg;c.font=`700 ${15*u}px Inter`;c.textAlign='center';[0,m/2,m].forEach((v,i)=>c.fillText(i===2?v+' m':String(v),x+i*L/2,y+h+20*u))}
   if(SN.north){const r=30*u,x=W-W*.06-r,y=(SN.showTitle&&SN.title?H*.075-r*.4:H*.06+r);const nx=cam.sa,ny=-cam.se*cam.ca,l=Math.hypot(nx,ny)||1,a=Math.atan2(ny/l,nx/l)+Math.PI/2;
    c.save();c.translate(x,y);c.lineWidth=2.5*u;c.strokeStyle=fg;c.fillStyle=bgc;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.stroke();c.rotate(a);c.fillStyle=fg;c.beginPath();c.moveTo(0,-r*.75);c.lineTo(r*.4,r*.5);c.lineTo(0,r*.25);c.closePath();c.fill();c.fillStyle='#6A3DF5';c.beginPath();c.moveTo(0,-r*.75);c.lineTo(-r*.4,r*.5);c.lineTo(0,r*.25);c.closePath();c.fill();
    c.fillStyle=fg;c.font=`900 ${15*u}px Inter`;c.textAlign='center';c.fillText('N',0,-r-8*u);c.restore()}}
  if(SN.showTitle&&SN.title){c.fillStyle=dark?'#F1ECE3':'#6A3DF5';c.font=`900 ${W*.034}px Inter`;c.textAlign='left';c.fillText(SN.title.toUpperCase(),W*.06,H*.075)}
  if(wm){const s=W/1080,x=W-30*s,y=H-30*s;c.font=`900 ${34*s}px Inter`;const w1=c.measureText('vibe').width,pw=58*s,ph=26*s,bx=x-w1-pw-26*s,by=y-44*s;
   c.fillStyle='rgba(251,249,245,.92)';c.strokeStyle='#15131A';c.lineWidth=2*s;c.beginPath();c.roundRect(bx,by,w1+pw+26*s,56*s,10*s);c.fill();c.stroke();
   c.fillStyle='#15131A';c.textAlign='left';c.fillText('vibe',bx+10*s,by+40*s);c.fillStyle='#6A3DF5';c.beginPath();c.roundRect(bx+16*s+w1,by+15*s,pw,ph,4*s);c.fill();c.fillStyle='#FBF9F5';c.font=`800 ${15*s}px Inter`;c.fillText('ISO',bx+24*s+w1,by+33*s)}}
 // scale that fits the model at every angle used
 function fitScale(W,H,azs,el){const vis=ST.scene.filter(o=>!o.hidden);let S=1e9;for(const az of azs){const f=fitCam(vis,az,el,W,H*.8,.84);S=Math.min(S,f.S)}return S}
 function still(scale){const [W,H]=dims(1080*scale),cv=document.createElement('canvas');cv.width=W;cv.height=H;paint(cv.getContext('2d'),W,H,ST.scene,ST.az,ST.el,fitScale(W,H,[ST.az],ST.el),!SN.hd);return cv}
 // build animation: each block rises / drops / pops in turn
 const buildOrder=()=>ST.scene.filter(o=>!o.hidden).slice().sort((a,b)=>(a.type==='label')-(b.type==='label')||a.z-b.z||(a.x+a.y)-(b.x+b.y));
 function frameScene(t,ord){if(SN.vtype!=='build')return ST.scene;const n=ord.length,span=4.1,dur=.55;return ord.map((o,i)=>{const t0=.3+i*(span/Math.max(1,n)),k=Math.max(0,Math.min(1,(t-t0)/dur));if(k<=0)return Object.assign({},o,{hidden:true});if(k>=1)return o;const e=back(k),q=Object.assign({},o);
  if(o.type==='label')return q;if(o.type==='tree'){q.w=o.w*e;q.l=o.l*e;q.h=o.h*e;return q}if(o.h<.7&&o.type==='box'){q.z=o.z+3*(1-ease(k));return q}q.h=Math.max(.02,o.h*e);return q})}
 function record(onDone){const hd=SN.vq==='hd',[W,H]=dims(hd?1080:720),cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  const types=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'];const mime=window.MediaRecorder?types.find(t=>MediaRecorder.isTypeSupported(t)):null;
  if(!mime||!cv.captureStream){toast('Video recording is not supported in this browser');onDone(null);return}
  const azs=SN.vtype==='spin'?[0,45,90,135,180,225,270,315]:[ST.az,ST.az+20];const S=fitScale(W,H,azs,ST.el),ord=buildOrder(),D=6;
  const stream=cv.captureStream(30),rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:hd?9e6:5e6}),chunks=[];rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  rec.onstop=()=>onDone(new Blob(chunks,{type:mime.split(';')[0]}),mime.includes('mp4')?'mp4':'webm');
  const t0=performance.now();paint(c,W,H,frameScene(0,ord),ST.az,ST.el,S,!hd);rec.start();
  const step=()=>{const t=(performance.now()-t0)/1000,k=Math.min(1,t/D);let az=ST.az;if(SN.vtype==='spin')az=ST.az+360*ease(k);else az=ST.az+20*ease(Math.max(0,(t-4.6)/1.4));
   paint(c,W,H,frameScene(t,ord),az,ST.el,S,!hd);const pr=$('#recBar');if(pr)pr.style.width=(k*100)+'%';if(t<D)requestAnimationFrame(step);else setTimeout(()=>rec.stop(),120)};requestAnimationFrame(step)}
 async function save(blob,fname){let ok=false;try{const dl=window.claude&&await window.claude.use('downloads');if(dl){await dl.save({filename:fname,data:blob});ok=true}}catch(err){}
  if(!ok){try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fname;document.body.appendChild(a);a.click();a.remove()}catch(err){}}return ok}
 const fname=ext=>(SN.title||'vibe-iso').replace(/\W+/g,'-').toLowerCase()+'.'+ext;
 const chk=(k,l,dis)=>`<label style="display:flex;align-items:center;gap:10px;font-size:14px;font-weight:700;cursor:pointer;${dis?'opacity:.45':''}"><input type="checkbox" data-chk="${k}" ${SN[k]?'checked':''} ${dis?'disabled':''} style="width:20px;height:20px;accent-color:#6A3DF5">${l}</label>`;
 SN.fmt=SN.fmt||'obj';
 const modelUI=()=>{const pro=store.get('pro',false),trial=!store.get('trial3d',false),F=[['obj','3ds Max','OBJ + MTL (zip) · colours and names'],['dae','SketchUp','DAE (Collada) · groups stay groups'],['dxf','Revit / AutoCAD','DXF · 3D faces on layers'],['glb','Blender / Web / AR','GLB (glTF) · colours, glass and groups']];
  return `<div><div class="lbl" style="margin-bottom:8px">EXPORT FOR</div><div style="display:flex;flex-direction:column;gap:8px">${F.map(([k,t,d])=>`<button class="opt ${SN.fmt===k?'on':''}" data-fmt="${k}"><span><b>${t}</b><br><span class="mute" style="font-size:12px">${d}</span></span><b>.${k==='obj'?'zip':k}</b></button>`).join('')}</div></div>
  <div class="mute" style="font-size:12px;font-weight:600">Metres, Z up. Arrows and labels are left out.${pro?'':trial?'<br><b style="color:var(--violet)">Part of Pro. Your first file is free.</b>':'<br><b style="color:var(--violet)">You used your free file. Pro has no limit.</b>'}</div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:auto">${pro?'<button class="btn pri" style="flex:1" id="exp3d">Download file</button>':trial?'<button class="btn pri" style="flex:1" id="exp3d">Try 1 free file</button><a class="btn" style="flex:1" href="#pro">Go Pro</a>':'<a class="btn pri" style="flex:1" href="#pro">🔒 Pro feature · Go Pro</a>'}</div>`};
 const ui=()=>{const left=2-hdUsed(),credits=store.get('credits',0),pro=store.get('pro',false),canHDv=pro||credits>0;
  $('#mbox').innerHTML=`<div class="l"><div style="display:flex;align-items:center;gap:12px"><div class="lbl v">${({image:'SNAPSHOT',video:'VIDEO',model:'EXPORT FILE'})[SN.kind]}</div><button class="ico x" data-close aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" stroke="#15131A" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><div class="stage" id="stg"></div></div>
  <div class="r"><div class="seg" role="tablist" style="align-self:flex-start"><button data-kind="image" class="${SN.kind==='image'?'on':''}">Image</button><button data-kind="video" class="${SN.kind==='video'?'on':''}">Video</button><button data-kind="model" class="${SN.kind==='model'?'on':''}">Export file <span class="pchip">PRO</span></button></div>
  ${SN.kind==='video'?`<div><div class="lbl" style="margin-bottom:8px">VIDEO</div><div style="display:flex;gap:6px"><button class="chip ${SN.vtype==='spin'?'on':''}" data-vtype="spin">SPIN 360°</button><button class="chip ${SN.vtype==='build'?'on':''}" data-vtype="build">BUILD-UP</button></div><div class="mute" style="font-size:12px;margin-top:6px">${SN.vtype==='spin'?'The model turns a full circle in 6 seconds.':'Blocks rise and drop in one by one, then a slow turn. 6 seconds.'}</div></div>`:''}
  ${SN.kind==='model'?modelUI():`<div><div class="lbl" style="margin-bottom:8px">FORMAT</div><div style="display:flex;gap:6px;flex-wrap:wrap">${Object.keys(R).map(k=>`<button class="chip ${SN.ratio===k?'on':''}" data-ratio="${k}">${k}</button>`).join('')}</div></div>
  <div><div class="lbl" style="margin-bottom:8px">BACKGROUND</div><div style="display:flex;gap:8px;flex-wrap:wrap">${[['Cream','#F1ECE3'],['White','#FBF9F5'],['Lilac','#C9B8FF'],['Violet','#6A3DF5'],['Sand','#E3D3BB'],['Ink','#15131A']].map(([n,c])=>`<button class="sw ${SN.bg===c?'on':''}" style="background:${c}" aria-label="${n}" data-bg="${c}"></button>`).join('')}</div></div>
  <div><div class="lbl" style="margin-bottom:8px">SHOW</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${chk('grid','Ground grid')}${chk('shadows','Shadows',ST.mode!=='shadow')}${chk('labels','Labels & arrows')}${chk('showTitle','Title')}${chk('scale','Scale bar')}${chk('north','North arrow')}</div>
   <input class="field" id="snT" value="${esc(SN.title||'')}" maxlength="40" aria-label="Title" style="margin-top:10px;${SN.showTitle?'':'display:none'}"></div>
  ${SN.kind==='image'?`<div style="display:flex;flex-direction:column;gap:8px"><div class="lbl">EXPORT</div>
   <button class="opt ${!SN.hd?'on':''}" data-hd="0"><span><b>With watermark</b><br><span class="mute" style="font-size:12px">1080 px · unlimited · free</span></span><b>FREE</b></button>
   <button class="opt ${SN.hd?'on':''}" data-hd="1" ${pro||left>0||credits>0?'':'disabled'}><span><b>No watermark · HD</b><br><span class="mute" style="font-size:12px">2160 px · ${pro?'included in Pro':left>0?left+' of 2 free today':credits+' paid exports left'}</span></span><b class="v">${pro?'PRO':(Math.max(0,left)+credits)+' LEFT'}</b></button></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:auto"><button class="btn" style="flex:1" id="dl">Download PNG</button><button class="btn pri" style="flex:1" id="pub">Publish →</button></div>`
  :`<div style="display:flex;flex-direction:column;gap:8px"><div class="lbl">QUALITY</div>
   <button class="opt ${SN.vq==='std'?'on':''}" data-vq="std"><span><b>Standard</b><br><span class="mute" style="font-size:12px">720p · with watermark · free</span></span><b>FREE</b></button>
   <button class="opt ${SN.vq==='hd'?'on':''}" data-vq="hd" ${canHDv?'':'data-locked="1"'}><span><b>HD · no watermark</b><br><span class="mute" style="font-size:12px">1080p · ${pro?'included in Pro':credits>0?credits+' HD exports left':'Pro or HD export pack'}</span></span><b class="v">${canHDv?'HD':'🔒 GO PRO'}</b></button></div>
   <div style="height:8px;border:2px solid #15131A;border-radius:999px;overflow:hidden;display:none" id="recWrap"><div id="recBar" style="height:100%;width:0;background:#6A3DF5"></div></div>
   <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:auto"><button class="btn pri" style="flex:1" id="rec">Make video</button><button class="btn" style="flex:1;display:none" id="vdl">Download</button><button class="btn" style="flex:1" id="pub">Publish →</button></div>`}
  `}<div class="mute" style="font-size:12px" id="dlNote"></div></div>`;
  const st=$('#stg');if(SN.kind==='image'){const p=still(.5);st.appendChild(p)}else{const p=still(.5);st.appendChild(p)}};
 ui();$('#modal').classList.add('open');let lastVideo=null;
 $('#mbox').onclick=e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.kind){SN.kind=t.dataset.kind;ui()}else if(t.dataset.fmt){SN.fmt=t.dataset.fmt;ui()}
  else if(t.id==='exp3d'){const base=(SN.title||'vibe-iso').replace(/\W+/g,'-').toLowerCase();let blob,name;
   if(SN.fmt==='obj'){const r=EXP.obj(ST.scene,base);blob=EXP.zip([[base+'.obj',r.obj],[base+'.mtl',r.mtl]]);name=base+'-3dsmax.zip'}else if(SN.fmt==='dae'){blob=new Blob([EXP.dae(ST.scene)],{type:'model/vnd.collada+xml'});name=base+'-sketchup.dae'}else if(SN.fmt==='glb'){blob=EXP.glb(ST.scene);name=base+'.glb'}else{blob=new Blob([EXP.dxf(ST.scene)],{type:'application/dxf'});name=base+'-revit.dxf'}
   const claim=async()=>{if(!(CLOUD.on&&CLOUD.db)){if(!store.get('pro',false))store.set('trial3d',true);return true}const {data,error}=await CLOUD.db.rpc('use_model_export');if(error){SFX.error();toast('No connection. Please try again');return null}if(!store.get('pro',false))store.set('trial3d',true);return data};
   t.disabled=true;claim().then(ok=>{if(!ok){t.disabled=false;if(ok===false){SFX.error();toast('You used your free file. Go Pro for more');ui()}return}save(blob,name).then(()=>{ui();$('#dlNote').innerHTML='Saved <b>'+esc(name)+'</b>. <button type="button" id="exAgain" style="background:none;border:0;padding:0;font:inherit;font-weight:800;text-decoration:underline;color:var(--violet);cursor:pointer">Download again</button>';$('#exAgain').onclick=ev=>{ev.stopPropagation();save(blob,name)}})})}else if(t.dataset.ratio){SN.ratio=t.dataset.ratio;ui()}else if(t.dataset.bg){SN.bg=t.dataset.bg;ui()}
  else if(t.dataset.vtype){SN.vtype=t.dataset.vtype;ui()}
  else if(t.dataset.vq){if(t.dataset.locked){closeModal();location.hash='pro';return}SN.vq=t.dataset.vq;ui()}
  else if(t.dataset.hd){if(t.dataset.hd==='1'&&!S.user){requireAccount('Create a free account to export HD shots.',()=>{SN.hd=true;snapshot()});return}SN.hd=t.dataset.hd==='1';ui()}
  else if(t.id==='dl'){if(SN.hd&&!store.get('pro',false)){const h={d:today(),n:hdUsed()+1};if(h.n<=2)store.set('hd',h);else if(store.get('credits',0)>0)useCredit();else{SFX.error();toast('No HD shots left today');return}}SFX.shutter();
   const out=still(SN.hd?2:1),url=out.toDataURL('image/png');$('#stg').innerHTML=`<img src="${url}" alt="Your snapshot">`;
   out.toBlob(async blob=>{const ok=await save(blob,fname('png'));$('#dlNote').textContent=ok?'Saved.':'If the download did not start, right-click the image → Save image as.';toast('Shot ready')},'image/png')}
  else if(t.id==='rec'){t.disabled=true;t.textContent='Recording… 6 s';$('#recWrap').style.display='block';
   if(SN.vq==='hd'&&!store.get('pro',false))useCredit();
   record((blob,ext)=>{t.disabled=false;t.textContent='Make again';if(!blob)return;lastVideo=[blob,ext];const u=URL.createObjectURL(blob);$('#stg').innerHTML=`<video src="${u}" autoplay loop muted playsinline style="max-width:100%;max-height:60vh;border:2px solid #15131A;box-shadow:8px 8px 0 #15131A"></video>`;const d=$('#vdl');d.style.display='';$('#dlNote').textContent=ext==='mp4'?'MP4 ready for Instagram.':'Saved as WebM (this browser cannot record MP4). Instagram accepts it after a quick convert.'})}
  else if(t.id==='vdl'&&lastVideo){save(lastVideo[0],fname(lastVideo[1])).then(ok=>{$('#dlNote').textContent=ok?'Saved.':'If the download did not start, right-click the video → Save video as.'})}
  else if(t.id==='pub'){requireAccount('Create a free account to publish to the feed.',()=>publishSheet(SN))}};
 $('#mbox').onchange=e=>{const k=e.target.dataset.chk;if(k){SN[k]=e.target.checked;ui()}};
 $('#mbox').oninput=e=>{if(e.target.id==='snT'){SN.title=e.target.value;ST.title=SN.title;saveScene();const s=$('#stg');s.innerHTML='';s.appendChild(still(.5))}}}
