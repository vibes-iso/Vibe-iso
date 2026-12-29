/* ================= CUSTOM DROPDOWN (brand-styled select) ================= */
function vSel(sel){if(sel.dataset.vd)return;sel.dataset.vd='1';const inF=!!sel.closest('.fsel'),srch=sel.hasAttribute('data-vsearch');
 const b=document.createElement('button');b.type='button';b.className='vsb '+(inF?'vsb-in':sel.className);if(!inF)b.style.cssText=sel.style.cssText;b.setAttribute('aria-haspopup','listbox');b.setAttribute('aria-label',sel.getAttribute('aria-label')||'Choose');
 const lab=()=>{const o=sel.options[sel.selectedIndex];b.innerHTML=`<span style="overflow:hidden;text-overflow:ellipsis">${esc(o?o.textContent:'')}</span>`};lab();
 sel.style.display='none';sel.after(b);sel.addEventListener('change',lab);
 if(inF){const L=sel.closest('.fsel');L.addEventListener('click',e=>{if(e.target===L||!b.contains(e.target)&&!e.target.closest('.vpop')){e.preventDefault();b.click()}})}
 b.onclick=e=>{e.preventDefault();e.stopPropagation();if(document.querySelector('.vpop'))return vClose();
  const r=(inF?sel.closest('.fsel'):b).getBoundingClientRect(),pop=document.createElement('div');pop.className='vpop';pop.setAttribute('role','listbox');
  const opts=[...sel.options].map((o,i)=>({i,t:o.textContent,v:o.value}));
  const row=o=>{const m=o.t.match(/^(\S+)\s+(\+\d+)$/);return `<button type="button" class="vo" role="option" data-i="${o.i}" aria-selected="${o.i===sel.selectedIndex}">${m?`<span>${esc(m[1])}</span><small>${esc(m[2])}</small>`:esc(o.t)}</button>`};
  pop.innerHTML=(srch?'<input class="field" type="search" placeholder="Search…" aria-label="Search">':'')+`<div class="vl">${opts.map(row).join('')}</div>`;
  document.body.appendChild(pop);const w=Math.max(r.width,srch?200:170);pop.style.minWidth=w+'px';
  const below=innerHeight-r.bottom,up=below<260&&r.top>below;pop.style.left=Math.max(8,Math.min(r.left,innerWidth-pop.offsetWidth-8))+'px';
  if(up)pop.style.bottom=(innerHeight-r.top+6)+'px';else pop.style.top=(r.bottom+6)+'px';
  const list=pop.querySelector('.vl'),cur=list.querySelector('[aria-selected=true]');if(cur)cur.scrollIntoView({block:'center'});
  const pick=i=>{sel.selectedIndex=i;sel.dispatchEvent(new Event('change',{bubbles:true}));vClose();b.focus()};
  list.onclick=ev=>{const o=ev.target.closest('.vo');if(o)pick(+o.dataset.i)};
  const inp=pop.querySelector('input');if(inp){inp.oninput=()=>{const q=inp.value.trim().toLowerCase().replace(/^\+/,'');list.innerHTML=opts.filter(o=>!q||o.t.toLowerCase().replace('+','').includes(q)).map(row).join('')||'<div class="mute" style="padding:10px 12px;font-weight:600">No match</div>'};if(matchMedia('(pointer:fine)').matches)inp.focus()}else (cur||list.querySelector('.vo')).focus();
  pop.onkeydown=ev=>{const items=[...list.querySelectorAll('.vo')],k=items.indexOf(document.activeElement);
   if(ev.key==='Escape'){vClose();b.focus()}else if(ev.key==='ArrowDown'){ev.preventDefault();(items[k+1]||items[0]).focus()}else if(ev.key==='ArrowUp'){ev.preventDefault();(items[k-1]||items[items.length-1]).focus()}else if(ev.key==='Enter'&&ev.target===inp&&items[0]){ev.preventDefault();pick(+items[0].dataset.i)}};
  setTimeout(()=>{document.addEventListener('pointerdown',vOut,true);addEventListener('resize',vClose);addEventListener('scroll',vScroll,true)},0)}}
function vOut(e){if(!e.target.closest('.vpop')&&!e.target.closest('.vsb'))vClose()}
function vScroll(e){if(!(e.target.closest&&e.target.closest('.vpop')))vClose()}
function vClose(){document.querySelectorAll('.vpop').forEach(p=>p.remove());document.removeEventListener('pointerdown',vOut,true);removeEventListener('resize',vClose);removeEventListener('scroll',vScroll,true)}
new MutationObserver(()=>document.querySelectorAll('select[data-v]:not([data-vd])').forEach(vSel)).observe(document.body,{childList:true,subtree:true});
/* ================= INSTALL (Add to Home Screen) ================= */
const A2HS=(()=>{let deferred=null;
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const mobile=()=>matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,screen.width)<900;
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;const b=document.querySelector('#a2hsGo');if(b)b.style.display=''});
 addEventListener('appinstalled',()=>{store.set('a2hs','installed');close()});
 const svg={share:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>',
  plus:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
  dots:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
  phone:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M12 8v6M9 11l3 3 3-3"/></svg>'};
 const step=(n,ic,t)=>`<li style="display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1.5px dashed rgba(21,19,26,.18)"><b style="flex:none;width:28px;height:28px;border-radius:50%;background:var(--ink);color:var(--cream);display:grid;place-items:center;font-size:13px">${n}</b><span style="flex:1;font-weight:600;font-size:15px;line-height:1.35">${t}</span><span style="flex:none;width:40px;height:40px;border:2px solid var(--ink);border-radius:10px;display:grid;place-items:center;background:var(--white);color:${n===2?'var(--violet)':'var(--ink)'}">${ic}</span></li>`;
 function close(){const el=document.getElementById('a2hs');if(el){el.style.transform='translateY(110%)';setTimeout(()=>el.remove(),260)}}
 function show(force){if(document.getElementById('a2hs'))return;if(!force&&document.querySelector('#vbp.on')){setTimeout(()=>show(force),15000);return}
  const steps=ios?step(1,svg.share,'Tap the <b>Share</b> button in Safari\u2019s bar.')+step(2,svg.plus,'Scroll down and tap <b>Add to Home Screen</b>.')+step(3,'<b style="font-size:13px">Add</b>','Tap <b>Add</b> — VIBE ISO is on your home screen.')
   :step(1,svg.dots,'Tap the <b>⋮ menu</b> at the top right of Chrome.')+step(2,svg.phone,'Tap <b>Add to Home screen</b> or <b>Install app</b>.')+step(3,'<b style="font-size:12px">Install</b>','Tap <b>Install</b> — done.');
  const el=document.createElement('div');el.id='a2hs';el.setAttribute('role','dialog');el.setAttribute('aria-label','Add VIBE ISO to your home screen');
  el.style.cssText='position:fixed;left:10px;right:10px;bottom:10px;z-index:9999;background:var(--cream);border:2.5px solid var(--ink);border-radius:22px;box-shadow:0 6px 0 var(--ink);padding:16px 16px 12px;transform:translateY(110%);transition:transform .25s cubic-bezier(.2,.8,.2,1);max-width:480px;margin:0 auto';
  el.innerHTML=`<button type="button" id="a2hsX" aria-label="Close" style="position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:50%;border:2px solid var(--ink);background:var(--white);font-size:20px;line-height:1;font-weight:700;cursor:pointer">×</button>
  <div style="display:flex;gap:12px;align-items:center;padding-right:40px"><img src="icons/icon-192.png" alt="" width="52" height="52" style="border-radius:13px;border:2px solid var(--ink);flex:none"><div><div style="font-weight:900;font-size:19px;letter-spacing:-.02em;line-height:1.1">Get VIBE ISO on your phone</div><div class="mute" style="font-size:13px;font-weight:600;margin-top:2px">Open it like an app — full screen, one tap away.</div></div></div>
  <button type="button" class="btn pri" id="a2hsGo" style="display:${deferred?'':'none'};width:100%;margin-top:14px;min-height:50px">INSTALL VIBE ISO</button>
  <ol style="list-style:none;margin:12px 0 0;padding:0">${steps}</ol>
  ${ios&&!/Safari/.test(navigator.userAgent)||/CriOS|FxiOS/.test(navigator.userAgent)?'<div class="mute" style="font-size:12px;font-weight:600;margin-top:6px">Tip: works best in Safari.</div>':''}`;
  document.body.appendChild(el);requestAnimationFrame(()=>requestAnimationFrame(()=>el.style.transform='none'));
  el.querySelector('#a2hsX').onclick=()=>{store.set('a2hs',Date.now());close()};
  el.querySelector('#a2hsGo').onclick=async()=>{if(!deferred)return;deferred.prompt();const r=await deferred.userChoice;deferred=null;if(r&&r.outcome==='accepted'){store.set('a2hs','installed');close()}};
 }
 function init(){if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude/.test(location.hostname)){navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('message',e=>{if(!e.data||e.data.type!=='viso-update')return;
  // a newer site arrived: reload right away while the page is still opening, otherwise offer it
  if(performance.now()<4000&&!document.querySelector('#modal.open'))location.reload();
  else if(!document.getElementById('updBar')){const d=document.createElement('button');d.id='updBar';d.className='btn pri';d.textContent='New version · tap to refresh';d.style.cssText='position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:400';d.onclick=()=>location.reload();document.body.appendChild(d)}});}
  if(!CLOUD.on&&!/[?&]a2hs=1/.test(location.search))return;if(standalone()||!mobile())return;
  const st=store.get('a2hs',0);if(st==='installed'||(typeof st==='number'&&Date.now()-st<7*864e5))return;
  setTimeout(()=>{if(!/#studio/.test(location.hash))show()},3500)}
 return{init,show};
})();
RESUME.restore();
route();
CLOUD.init();
A2HS.init();
if(CLOUD.on)setTimeout(()=>{if(S.feedReady||document.getElementById('slowBar'))return;const b=document.createElement('div');b.id='slowBar';b.className='slow';b.setAttribute('role','status');b.innerHTML='Taking longer than usual… <button type="button" class="btn sm" style="min-height:34px">TRY AGAIN</button>';b.querySelector('button').onclick=()=>location.reload();document.body.appendChild(b)},8000);
(()=>{const L=document.getElementById('ldr');if(!L)return;const t0=performance.now(),go=()=>{const wait=Math.max(0,300-(performance.now()-(window.__ldr0||t0)));setTimeout(()=>{L.classList.add('out');setTimeout(()=>L.remove(),400)},wait)};(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>requestAnimationFrame(go));setTimeout(go,4000)})();
