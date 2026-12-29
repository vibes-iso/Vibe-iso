/* ================= TUTORIAL VIDEO (plays from YouTube, nothing is stored on the site) =================
   Paste the video id between the quotes to switch it on everywhere: the card on Home, the Tutorial button
   behind "?" in the Studio, and Vibo's answer. While it is empty, none of them show.
   https://youtu.be/ABC123xyz_0  ->  'ABC123xyz_0' */
const TUT=(()=>{
 const ID='';
 const id=ID||(location.hostname==='localhost'&&new URLSearchParams(location.search).get('tut'))||'',on=/^[\w-]{11}$/.test(id);
 const CH=[[0,'The idea'],[29,'The Studio'],[55,'Build it'],[86,'Materials'],[123,'Bring it to life'],[145,'Make it a diagram'],[175,'Look around'],[204,'Export it']],LEN='4:15';
 const mm=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 // closed once = closed for good: in this browser, and on the account too when logged in
 const gone=()=>store.get('tutx',false);
 function dismiss(){store.set('tutx',true);const c=document.querySelector('#tutc');if(c)c.remove();sync()}
 async function sync(){try{if(typeof CLOUD==='undefined'||!CLOUD.on||!CLOUD.db)return;const {data}=await CLOUD.db.auth.getSession(),s=data&&data.session;if(!s)return;const m=s.user.user_metadata||{};
  if(m.tutorial_closed&&!gone()){store.set('tutx',true);const c=document.querySelector('#tutc');if(c)c.remove()}
  else if(gone()&&!m.tutorial_closed)await CLOUD.db.auth.updateUser({data:{tutorial_closed:true}})}catch(e){}}
 const card=()=>!on||gone()?'':`<section class="wrap" id="tutc" style="padding-block:10px 26px"><div class="tutc"><button type="button" class="tutt" data-tut="0" aria-label="Watch the tutorial, ${LEN}"><img src="covers/tutorial.webp" alt="" loading="lazy"><i></i><span>${LEN}</span></button><div class="tutx"><div class="lbl">NEW HERE?</div><h2>Your first isometric view in 4 minutes.</h2><p>Vibo builds a house from zero and shows you every button.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn dark" data-tut="0">Watch the video</button><a class="btn no-m" href="#studio">Open the Studio →</a></div></div><button type="button" class="ico tutq" data-tutx aria-label="Hide this video">✕</button></div></section>`;
 let box=null;
 const src=t=>`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&start=${t}`;
 function open(t=0){if(!on)return;t=+t||0;const k=document.querySelector('#keys');if(k)k.style.display='none';if(!box){box=document.createElement('div');box.id='tutw';box.setAttribute('role','dialog');box.setAttribute('aria-label','Tutorial video');
   box.innerHTML=`<div class="th"><b>Tutorial</b><select aria-label="Chapter">${CH.map(([s,n])=>`<option value="${s}">${mm(s)} · ${n}</option>`).join('')}</select><button type="button" data-tbig aria-label="Bigger or smaller">⤢</button><button type="button" data-tclose aria-label="Close">✕</button></div><div class="tv"><iframe allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="VIBE ISO Studio tutorial"></iframe></div>`;
   document.body.appendChild(box);box.querySelector('select').onchange=e=>play(+e.target.value);drag(box.querySelector('.th'))}
  play(t)}
 function play(t){const c=CH.filter(x=>x[0]<=t).pop()||CH[0];box.querySelector('select').value=c[0];box.querySelector('iframe').src=src(t)}
 function close(){if(box){box.remove();box=null}}
 function drag(h){h.onpointerdown=e=>{if(e.target.closest('button,select')||matchMedia('(max-width:760px)').matches)return;const r=box.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;h.setPointerCapture(e.pointerId);box.classList.add('mv');
   h.onpointermove=m=>{box.style.left=Math.max(4,Math.min(innerWidth-r.width-4,m.clientX-dx))+'px';box.style.top=Math.max(4,Math.min(innerHeight-60,m.clientY-dy))+'px';box.style.right=box.style.bottom='auto'};
   h.onpointerup=h.onpointercancel=()=>{h.onpointermove=null;box&&box.classList.remove('mv')}}}
 // open at the chapter that matches the open Studio tab
 const here=()=>{const t=document.querySelector('[data-stab].on');return S.route!=='studio'?0:({materials:86,assets:123}[t&&t.dataset.stab]||0)};
 document.addEventListener('click',e=>{const t=e.target.closest('[data-tut],[data-tutx],[data-tclose],[data-tbig]');if(!t)return;if('tutx'in t.dataset)dismiss();else if('tclose'in t.dataset)close();else if('tbig'in t.dataset){box.classList.toggle('big');const r=box.getBoundingClientRect();if(box.style.left)box.style.left=Math.max(4,Math.min(innerWidth-r.width-4,r.left))+'px';if(box.style.top)box.style.top=Math.max(4,Math.min(innerHeight-r.height-4,r.top))+'px'}else open(t.dataset.tut)});
 document.head.insertAdjacentHTML('beforeend',`<style>
.tutc{position:relative;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);background:var(--lilac);border:2.5px solid var(--ink);border-radius:22px;overflow:hidden;box-shadow:0 6px 0 var(--ink)}
.tutt{position:relative;border:0;border-right:2.5px solid var(--ink);padding:0;background:var(--lilac);cursor:pointer;display:block}.tutt img{display:block;width:100%;height:100%;aspect-ratio:16/9;object-fit:cover}.tutt i{position:absolute;left:50%;top:50%;width:78px;height:78px;margin:-39px;border-radius:50%;background:var(--coral);border:3px solid var(--ink);box-shadow:0 5px 0 var(--ink);transition:transform .15s}.tutt i:after{content:'';position:absolute;left:29px;top:21px;border-left:24px solid var(--white);border-block:15px solid transparent}@media (hover:hover){.tutt:hover i{transform:scale(1.08)}}.tutt span{position:absolute;left:12px;bottom:12px;background:var(--ink);color:var(--white);font:800 13px Inter,sans-serif;border-radius:8px;padding:6px 9px}
.tutx{padding:30px 34px;display:flex;flex-direction:column;justify-content:center;gap:14px}.tutx h2{font-size:clamp(28px,3.4vw,46px);letter-spacing:-.04em;line-height:1;margin:0;padding-right:34px}.tutx p{margin:0;font-weight:600;font-size:16px;line-height:1.45}.tutq{position:absolute;right:12px;top:12px;font:800 14px Inter,sans-serif;color:var(--ink)}
@media (max-width:760px){.tutc{grid-template-columns:1fr}.tutt{border-right:0;border-bottom:2.5px solid var(--ink)}.tutx{padding:18px 18px 20px;gap:11px}.tutx h2{padding-right:0}.tutt i{transform:scale(.8)}}
#tutw{position:fixed;right:16px;bottom:112px;z-index:55;width:min(480px,calc(100vw - 24px));background:var(--ink);border:2.5px solid var(--ink);border-radius:18px;overflow:hidden;box-shadow:0 6px 0 rgba(21,19,26,.9),0 18px 50px rgba(21,19,26,.35)}#tutw.big{width:min(860px,calc(100vw - 24px),calc((100dvh - 190px)*1.7))}#tutw.mv iframe{pointer-events:none}
#tutw .th{display:flex;gap:8px;align-items:center;background:var(--violet);color:var(--white);padding:8px 8px 8px 14px;cursor:grab;touch-action:none;border-bottom:2.5px solid var(--ink)}#tutw .th b{flex:1;font-weight:900;font-size:16px}#tutw select,#tutw .th button{height:36px;border:2px solid var(--ink);border-radius:999px;background:var(--white);color:var(--ink);font:800 13px Inter,sans-serif;cursor:pointer}#tutw select{padding:0 10px;max-width:190px}#tutw .th button{width:36px;padding:0}
#tutw .tv{aspect-ratio:16/9;background:#000}#tutw iframe{width:100%;height:100%;border:0;display:block}
@media (max-width:760px){#tutw,#tutw.big{left:8px!important;right:8px!important;top:auto!important;bottom:84px!important;width:auto}#tutw [data-tbig]{display:none}}</style>`);
 if(on)setTimeout(sync,3500);
 return{on,card,open,close,here}})();
