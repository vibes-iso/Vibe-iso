/* ================= STORE + ADMIN DASHBOARD ================= */
// Products, prices and download links live in Supabase (tables products / product_files).
// Buy -> RPC checkout(): records the order and returns the download link. No payment yet.
// The dashboard (#admin) only opens for accounts listed in public.admins; the database checks it too.
const STORE=(()=>{
 const db=()=>CLOUD.on&&CLOUD.db;let items=null,loading=null,admin=null,country='';
 const fromPacks=()=>PACKS.map((k,i)=>({id:k[3],title:k[0],subtitle:k[1],software:k[2],cover_url:k[3],keywords:k[4],price:null,currency:'USD',description:'',sort:i,active:true}));
 async function load(force){if(items&&!force)return items;if(loading&&!force)return loading;
  loading=(async()=>{if(!db()){items=fromPacks();return items}
   const {data,error}=await db().from('products').select('*').order('sort',{ascending:true});
   items=error||!data||!data.length?fromPacks():data;return items})();return loading}
 const byId=id=>(items||[]).find(p=>p.id===id);
 const cover=p=>!p.cover_url?COVER_BASE+p.id+'.webp':/^https?:/.test(p.cover_url)?p.cover_url:COVER_BASE+p.cover_url+'.webp';
 const price=p=>p.price==null?'Price TBA':(p.currency==='USD'?'$':'')+(+p.price).toFixed(+p.price%1?2:0)+(p.currency!=='USD'?' '+p.currency:'');
 async function isAdmin(){if(!db()||!S.user)return false;
  // S.user comes from local storage before the session is ready: wait for the real id first
  for(let i=0;i<40&&!CLOUD.uid;i++){await new Promise(r=>setTimeout(r,200));if(!S.user)return false}
  const id=CLOUD.uid;if(!id)return false;if(admin&&admin.id===id)return admin.ok;
  const {data,error}=await db().from('admins').select('user_id').eq('user_id',id).maybeSingle();if(error)return false;admin={id,ok:!!data};return admin.ok}
 function resetAdmin(){admin=null}
 async function geo(){if(country)return country;try{const t=await (await fetch('/cdn-cgi/trace',{cache:'no-store'})).text();country=((t.match(/loc=([A-Z]{2})/)||[])[1])||''}catch(e){}return country}
 async function track(){if(!db())return;try{if(sessionStorage.getItem('viso:v'))return;sessionStorage.setItem('viso:v','1')}catch(e){}
  const c=await geo();db().rpc('track_visit',{p_country:c||null}).then(()=>{},()=>{})}
 async function markCountry(){if(!db()||!S.user)return;const c=await geo();if(c)db().rpc('set_my_country',{p_country:c}).then(()=>{},()=>{})}
 async function buy(id,btn){const p=byId(id);if(!p)return;if(!db()){toast('The store opens soon. Follow @vibe_studio1.');return}
  const w=window.open('','_blank');if(btn){btn.disabled=true;btn.dataset.t=btn.textContent;btn.textContent='OPENING…'}
  try{const {data,error}=await db().rpc('checkout',{p_id:id,p_country:await geo()||null});
   if(error||!data){if(w)w.close();toast(error&&/not ready/i.test(error.message)?'This pack is being prepared — try again soon.':'Could not open the download — try again.');return}
   if(w){w.location.href=data}else location.href=data;toast('Your download is opening in a new tab ✓')}
  finally{if(btn){btn.disabled=false;btn.textContent=btn.dataset.t}}}
 return{load,byId,cover,price,isAdmin,resetAdmin,buy,track,markCountry,get items(){return items}}})();


document.head.insertAdjacentHTML('beforeend',`<style>@media (max-width:720px){
.mbox .pd-l{padding:12px 12px 0}.mbox .pd-l{padding:16px 16px 20px}.pd-l .stage{padding:0!important;background:none!important;border:0!important}.pd-img{width:min(100%,max(130px,calc(100dvh - 500px)))!important;box-shadow:5px 5px 0 var(--ink)!important}
.mbox .pd-r{padding:14px 16px 0;gap:10px;border-left:0;border-top:2px solid var(--ink)}.pd-t{font-size:28px!important}.pd-d{font-size:14px!important;line-height:1.45!important}.pd-s{display:none}
.pd-buy{position:sticky;bottom:0;background:var(--white);padding:10px 0 14px;margin-top:6px!important;gap:8px!important}.pd-buy b{font-size:34px!important}.pd-buy>div{flex-wrap:nowrap!important;gap:10px!important}.pd-buy span{font-size:10px!important;letter-spacing:.8px!important;padding:6px 10px!important}.pd-buy .btn{min-height:50px!important}
.mbox{max-height:calc(100dvh - 40px)}
.adm-h{gap:10px!important}.adm-h h1{flex:0 0 100%!important;font-size:clamp(40px,12.5vw,64px)!important;margin-bottom:6px}.adm-h .btn{flex:1 1 0;padding:0 8px!important;font-size:12px!important;white-space:nowrap;min-height:46px!important}.adm-h #admNew{flex:1 0 100%;order:-1}.adm-h h1{order:-2}
.adm-k{grid-template-columns:1fr 1fr!important;gap:10px!important}.adm-k .panel{padding:14px!important}.adm-k .lbl{font-size:10px!important;letter-spacing:1.5px!important}}
@media (max-width:720px) and (max-height:700px){.mbox .pd-r{gap:7px}}</style>`);
const SWC2={REVIT:'#6A3DF5',PHOTOSHOP:'#FF5B3A',AUTOCAD:'#15131A'};
function prodCard(p){return `<article class="card post" data-prod="${esc(p.id)}" tabindex="0" role="button" aria-label="${esc(p.title)} — open details" style="cursor:pointer"><img class="sk" onload="this.classList.remove('sk')" src="${esc(STORE.cover(p))}" alt="${esc(p.title)} cover" loading="lazy" width="900" height="900" style="border-radius:0;display:block;width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-bottom:2px solid var(--ink)"><div class="pmeta"><span class="lbl" style="font-size:10px;border:1.5px solid ${SWC2[p.software]||'#15131A'};color:${SWC2[p.software]||'#15131A'};border-radius:999px;padding:3px 8px">${esc(p.software)}</span><h3 style="margin-top:10px">${esc(p.title)}</h3><div class="mute" style="font-size:13px;font-weight:600">${esc(p.subtitle||'')}</div><div class="prow" style="justify-content:space-between"><b style="font-size:22px">${STORE.price(p)}</b><button class="btn pri sm" data-sbuy="${esc(p.id)}">BUY</button></div></div></article>`}
// home page cards keep working: they come from the old PACKS list, mapped onto the live products
function packCard(k,i){const p=STORE.byId(k[3]);if(p&&p.active!==false)return prodCard(p);return prodCard({id:k[3],title:k[0],subtitle:k[1],software:k[2],cover_url:k[3],price:null,currency:'USD'})}
function storeView(){app.innerHTML=`<section class="wrap" style="padding-block:36px 10px"><div class="lbl v">STORE</div><h1 style="font-size:clamp(48px,7vw,100px);letter-spacing:-.04em;margin-top:12px">VIBE <span class="v">PACKS.</span></h1><p class="mute" style="max-width:560px;font-weight:600">Revit families, Photoshop brushes and AutoCAD blocks made by Vibe Studio. Tap a pack to see what is inside.</p></section>
 <section class="wrap sec"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:18px"><label class="fsel ${(S.pcat||'ALL')!=='ALL'?'on':''}" id="pkF" title="Filter by software">${FILTER_ICON}<span style="position:absolute;left:-9999px">Software</span><select id="pkSel" data-v>${[['ALL','All software'],['REVIT','Revit'],['PHOTOSHOP','Photoshop'],['AUTOCAD','AutoCAD']].map(([c,l])=>`<option value="${c}" ${(S.pcat||'ALL')===c?'selected':''}>${l}</option>`).join('')}</select></label><input class="field" id="pkQ" type="search" placeholder="Search packs — doors, kitchen, trees…" value="${esc(S.pq||'')}" style="flex:1;min-width:200px;max-width:360px" aria-label="Search packs"></div><div class="sgrid" id="pkGrid">${Array(8).fill('<div class="card sk" style="aspect-ratio:3/4"></div>').join('')}</div></section>`;
 const draw=()=>{const g=$('#pkGrid');if(!g)return;const q=(S.pq||'').trim().toLowerCase(),c=S.pcat||'ALL';const L=(STORE.items||[]).filter(p=>p.active!==false&&(c==='ALL'||p.software===c)&&(!q||(p.title+' '+p.subtitle+' '+p.software+' '+(p.keywords||'')).toLowerCase().includes(q)));g.innerHTML=L.length?L.map(prodCard).join(''):'<div class="panel">No packs match that search.</div>'};
 STORE.load().then(draw);
 $('#pkSel').onchange=e=>{S.pcat=e.target.value;$('#pkF').classList.toggle('on',S.pcat!=='ALL');draw()};
 $('#pkQ').oninput=e=>{S.pq=e.target.value;draw()}}
function openProduct(id){const p=STORE.byId(id);if(!p)return;
 $('#mbox').innerHTML=`<div class="l pd-l"><div class="stage" style="min-height:0;padding:14px"><img class="pd-img" src="${esc(STORE.cover(p))}" alt="${esc(p.title)}" style="display:block;margin:auto;width:min(100%,68vh);max-height:none;height:auto;aspect-ratio:1;object-fit:contain;box-shadow:8px 8px 0 var(--ink)"></div></div>
 <div class="r pd-r"><div style="display:flex;align-items:center;gap:10px"><span class="lbl" style="font-size:11px;border:1.5px solid ${SWC2[p.software]||'#15131A'};color:${SWC2[p.software]||'#15131A'};border-radius:999px;padding:4px 10px">${esc(p.software)}</span><button class="ico x" data-close aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" stroke="#15131A" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
 <h2 class="pd-t" style="font-size:clamp(30px,4vw,46px);letter-spacing:-.03em;line-height:.95">${esc(p.title)}</h2><div class="lbl mute">${esc(p.subtitle||'')}</div>
 <p class="pd-d" style="margin:0;font-weight:600;font-size:16px;line-height:1.55;white-space:pre-line">${esc(p.description||'Made by Vibe Studio.')}</p>
 ${(p.specs||[]).length?`<div class="pd-s"><div class="lbl" style="font-size:10px;margin-bottom:8px">WHAT'S INSIDE</div><ul style="list-style:none;margin:0;padding:0;display:grid;gap:7px">${p.specs.map(x=>`<li style="display:flex;gap:10px;align-items:flex-start;font-weight:700;font-size:14px;line-height:1.35"><span style="flex:none;width:8px;height:8px;margin-top:6px;background:var(--violet);border-radius:2px;transform:rotate(45deg)"></span>${esc(x)}</li>`).join('')}</ul></div>`:''}
 <div class="pd-buy" style="margin-top:auto;display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><b style="font-size:44px;letter-spacing:-2px">${STORE.price(p)}</b><span style="font-weight:800;font-size:11px;letter-spacing:1.5px;background:#E6E1EA;color:#3A3542;border-radius:999px;padding:6px 12px;white-space:nowrap">ONE-TIME · INSTANT DOWNLOAD</span></div>
 <button class="btn pri" data-sbuy="${esc(p.id)}" style="min-height:56px;font-size:16px;letter-spacing:2px">BUY NOW →</button></div></div>`;
 $('#modal').classList.add('open')}

/* ---------- clicks: product cards and buy buttons (before the older handlers) ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-sbuy]');if(b){e.preventDefault();e.stopPropagation();STORE.buy(b.dataset.sbuy,b);return}
 const c=e.target.closest('[data-prod]');if(c&&!e.target.closest('a,button')){e.preventDefault();e.stopPropagation();STORE.load().then(()=>openProduct(c.dataset.prod))}},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'){const c=e.target.closest&&e.target.closest('[data-prod]');if(c)openProduct(c.dataset.prod)}});

/* ---------- account page: dashboard button (admins only) ---------- */
const _accountView=accountView;
accountView=function(){_accountView();STORE.isAdmin().then(ok=>{if(!ok||S.route!=='account')return;const s=$('#setB');if(!s||$('#dashB'))return;
 s.insertAdjacentHTML('beforebegin',`<a class="btn" id="dashB" href="#admin" style="min-height:52px;padding:0 22px;display:flex;align-items:center;gap:8px;background:var(--ink);color:var(--cream)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>DASHBOARD</a>`)})};

/* ---------- router: #admin ---------- */
const _route=route;
route=function(keep){if((location.hash||'').slice(1)==='admin'){closeModal();document.querySelectorAll('nav.main a').forEach(a=>a.classList.remove('on'));S.route='admin';adminView();paintUser();if(!keep)scrollTo(0,0);return}return _route(keep)};

/* ================= ADMIN DASHBOARD ================= */
const CN=c=>{if(!c||c==='??')return 'Unknown';try{return new Intl.DisplayNames(['en'],{type:'region'}).of(c)}catch(e){return c}};
const FLAG=c=>c&&c.length===2&&c!=='??'?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0))):'🌐';
const money=n=>'$'+(+n||0).toLocaleString('en-US',{maximumFractionDigits:2});
const kpi=(l,v,sub,bg)=>`<div class="panel" style="${bg?'background:'+bg+';':''}display:flex;flex-direction:column;gap:6px"><div class="lbl ${bg?'':'mute'}">${l}</div><b style="font-size:clamp(28px,3.4vw,42px);letter-spacing:-1.5px;line-height:1">${v}</b>${sub?`<div style="font-size:12px;font-weight:700;opacity:.75">${sub}</div>`:''}</div>`;
function countryList(rows,empty){if(!rows||!rows.length)return `<div class="mute" style="font-weight:600">${empty}</div>`;const m=Math.max(...rows.map(r=>+r.n));
 return rows.slice(0,10).map(r=>`<div style="display:grid;grid-template-columns:28px 1fr 46px;gap:8px;align-items:center;margin:6px 0"><span style="font-size:18px">${FLAG(r.c)}</span><div><div style="font-weight:700;font-size:13px">${esc(CN(r.c))}</div><div style="height:8px;border-radius:9px;background:var(--sand);margin-top:4px"><div style="height:100%;width:${Math.max(4,r.n/m*100)}%;background:var(--violet);border-radius:9px"></div></div></div><b style="text-align:right">${r.n}</b></div>`).join('')}
function dayBars(rows){if(!rows||!rows.length)return '';const m=Math.max(1,...rows.map(r=>r.n)),W=720,H=150,bw=W/rows.length;
 return `<svg viewBox="0 0 ${W} ${H+22}" style="width:100%;height:auto;display:block" role="img" aria-label="Orders per day, last 30 days">${rows.map((r,i)=>{const h=r.n/m*H;return `<rect x="${i*bw+2}" y="${H-h}" width="${bw-4}" height="${Math.max(h,r.n?2:0)}" rx="3" fill="${r.n?'#6A3DF5':'#E3D3BB'}"><title>${r.day}: ${r.n}</title></rect>`}).join('')}<line x1="0" y1="${H}" x2="${W}" y2="${H}" stroke="#15131A" stroke-width="2"/><text x="0" y="${H+18}" font-size="12" font-weight="700" fill="#15131A">${rows[0].day.slice(5)}</text><text x="${W}" y="${H+18}" font-size="12" font-weight="700" text-anchor="end" fill="#15131A">TODAY</text></svg>`}
async function adminView(){
 if(!CLOUD.on){app.innerHTML='<section class="wrap sec"><div class="panel">The dashboard needs the live site.</div></section>';return}
 if(!S.user){app.innerHTML='';setTimeout(()=>requireAccount('Log in to open the dashboard.',()=>{location.hash='admin';route()}),50);return}
 app.innerHTML=`<section class="wrap sec"><div class="panel sk" style="height:120px"></div></section>`;
 if(!(await STORE.isAdmin())){app.innerHTML=`<section class="wrap sec"><div class="panel"><b>This page is private.</b><p class="mute" style="font-weight:600">Only the Vibe Studio account can open the dashboard.</p><a class="btn" href="#home">Back home</a></div></section>`;return}
 const db=CLOUD.db,[st,pr,pf]=await Promise.all([db.rpc('admin_stats'),db.from('products').select('*').order('sort'),db.from('product_files').select('*')]);
 if(st.error){app.innerHTML=`<section class="wrap sec"><div class="panel">Could not load the dashboard: ${esc(st.error.message)}</div></section>`;return}
 const s=st.data,files={};(pf.data||[]).forEach(f=>files[f.product_id]=f.download_url);const prods=pr.data||[];window.__adm={prods,files};
 const ig=+((s.settings||{}).instagram_followers||0);
 app.innerHTML=`<section class="wrap" style="padding-block:36px 6px"><div class="lbl v">PRIVATE · VIBE STUDIO</div><div class="adm-h" style="display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-top:10px"><h1 style="font-size:clamp(44px,6.5vw,92px);letter-spacing:-.04em;line-height:.92;flex:1 0 auto">DASH<span class="v">BOARD.</span></h1><button class="btn" id="admRef" style="min-height:48px">↻ REFRESH</button><button class="btn" id="admCsv" style="min-height:48px">⬇ ORDERS CSV</button><button class="btn pri" id="admNew" style="min-height:48px">+ NEW PRODUCT</button></div></section>
 <section class="wrap" style="padding-block:14px"><div class="adm-k" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
  ${kpi('REVENUE (PAID)',money(s.revenue),s.paid+' paid orders','var(--violet);color:var(--white)')}
  ${kpi('DOWNLOADS',fmt(s.orders),'value '+money(s.potential)+' at list price')}
  ${kpi('ACCOUNTS',fmt(s.users),'+'+s.users_30d+' in 30 days')}
  ${kpi('PRO MEMBERS',fmt(s.pro),s.users?Math.round(s.pro/s.users*100)+'% of accounts':'')}
  ${kpi('VISITS TODAY',fmt(s.visits_today),fmt(s.visits_30d)+' in 30 days')}
  ${kpi('INSTAGRAM',ig?fmt(ig):'—',`<a href="#" id="igEdit" style="color:inherit">edit</a> · ${esc((s.settings||{}).instagram_handle||'@vibe_studio1')}`,'var(--lilac)')}
  ${kpi('PROJECTS · POSTS',fmt(s.projects)+' · '+fmt(s.posts),'made in the studio')}</div></section>
 <section class="wrap" style="padding-block:14px;display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:14px" id="admRow1">
  <div class="panel"><div class="lbl">DOWNLOADS · LAST 30 DAYS</div><div style="margin-top:12px">${dayBars(s.by_day)}</div></div>
  <div class="panel"><div class="lbl">TOP PRODUCTS</div>${(s.by_product||[]).length?`<table style="width:100%;border-collapse:collapse;margin-top:10px;font-size:14px">${s.by_product.slice(0,8).map(r=>`<tr style="border-bottom:1.5px solid var(--sand)"><td style="padding:7px 0;font-weight:700">${esc(r.title||r.id||'—')}</td><td style="text-align:right">${r.n}</td><td style="text-align:right;font-weight:800;padding-left:10px">${money(r.revenue)}</td></tr>`).join('')}</table>`:'<div class="mute" style="font-weight:600;margin-top:10px">No downloads yet.</div>'}</div></section>
 <section class="wrap" style="padding-block:14px"><div class="panel"><div class="lbl">LATEST SALES</div>${(s.latest||[]).length?`<div style="overflow:auto"><table style="width:100%;border-collapse:collapse;margin-top:10px;font-size:14px;min-width:560px"><tr class="lbl mute" style="text-align:left"><th style="padding:6px 0">WHEN</th><th>PACK</th><th>BUYER</th><th>COUNTRY</th><th>STATUS</th><th style="text-align:right">AMOUNT</th></tr>${s.latest.map(o=>`<tr style="border-top:1.5px solid var(--sand)"><td style="padding:8px 0">${new Date(o.t).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</td><td style="font-weight:700">${esc(o.product||'—')}</td><td>${o.user?'@'+esc(o.user):'<span class="mute">guest</span>'}</td><td>${FLAG(o.country)} ${esc(o.country||'')}</td><td><span class="lbl" style="font-size:10px;padding:3px 8px;border-radius:999px;border:1.5px solid var(--ink);background:${o.status==='paid'?'var(--lilac)':'var(--white)'}">${esc(o.status.toUpperCase())}</span></td><td style="text-align:right;font-weight:800">${money(o.amount)}</td></tr>`).join('')}</table></div>`:'<div class="mute" style="font-weight:600;margin-top:10px">No sales yet. When someone presses BUY it shows up here.</div>'}</div></section>
 <section class="wrap" style="padding-block:14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">
  <div class="panel"><div class="lbl">VISITORS BY COUNTRY · 30 DAYS</div>${countryList(s.visit_countries,'Visitors appear here from today on.')}</div>
  <div class="panel"><div class="lbl">ACCOUNTS BY COUNTRY</div>${countryList(s.user_countries,'No accounts yet.')}</div>
  <div class="panel"><div class="lbl">PRO BY COUNTRY</div>${countryList(s.pro_countries,'No Pro members yet.')}</div>
  <div class="panel"><div class="lbl">NEWEST ACCOUNTS</div>${(s.new_users||[]).map(u=>`<div style="display:flex;justify-content:space-between;margin:7px 0;font-size:14px"><a href="#u/@${esc(u.u)}" style="font-weight:700;color:inherit">@${esc(u.u)}</a><span class="mute">${new Date(u.t).toLocaleDateString('en-GB',{day:'2-digit',month:'short'})}</span></div>`).join('')||'<div class="mute">—</div>'}</div></section>
 <section class="wrap sec" style="padding-top:14px"><div class="panel"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><div class="lbl" style="flex:1">STORE PRODUCTS · ${prods.length}</div><span class="mute" style="font-size:12px;font-weight:700">Change a price and press Enter. Click a row to edit everything.</span></div>
  <div style="overflow:auto"><table style="width:100%;border-collapse:collapse;margin-top:12px;font-size:14px;min-width:640px"><tr class="lbl mute" style="text-align:left"><th></th><th>PRODUCT</th><th>SOFTWARE</th><th>PRICE (USD)</th><th>LINK</th><th>SHOWN</th><th></th></tr>
  ${prods.map(p=>`<tr style="border-top:1.5px solid var(--sand)"><td style="padding:8px 8px 8px 0;width:58px"><img src="${esc(STORE.cover(p))}" alt="" style="width:50px;height:50px;object-fit:cover;border:1.5px solid var(--ink);border-radius:8px;display:block"></td><td><b>${esc(p.title)}</b><div class="mute" style="font-size:12px">${esc(p.subtitle||'')}</div></td><td>${esc(p.software)}</td><td><input class="field" data-price="${esc(p.id)}" type="number" min="0" step="0.5" value="${p.price}" style="width:96px;min-height:38px" aria-label="Price of ${esc(p.title)}"></td><td>${files[p.id]?'<span style="color:#1d8a4a;font-weight:800">✓</span>':'<span style="color:var(--coral);font-weight:800">missing</span>'}</td><td><input type="checkbox" data-active="${esc(p.id)}" ${p.active?'checked':''} aria-label="Show ${esc(p.title)} in the store" style="width:20px;height:20px;accent-color:#6A3DF5"></td><td><button class="btn sm" data-edit="${esc(p.id)}">EDIT</button></td></tr>`).join('')}</table></div></div></section>`;
 const row1=$('#admRow1');if(row1&&innerWidth<820)row1.style.gridTemplateColumns='1fr';
 $('#admRef').onclick=()=>adminView();$('#admNew').onclick=()=>editProduct(null);
 $('#admCsv').onclick=async()=>{const {data}=await db.from('orders').select('*').order('created_at',{ascending:false}).limit(5000);const rows=[['date','product','amount','currency','status','country','user_id']].concat((data||[]).map(o=>[o.created_at,o.product_title,o.amount,o.currency,o.status,o.country||'',o.user_id||'']));
  const blob=new Blob([rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='vibe-orders.csv';a.click()};
 $('#igEdit').onclick=async e=>{e.preventDefault();const v=prompt('Instagram followers',String(ig||''));if(v==null)return;const n=String(parseInt(v.replace(/\D/g,''))||0);const {error}=await db.from('site_settings').upsert({key:'instagram_followers',value:n,updated_at:new Date().toISOString()});toast(error?'Could not save':'Saved');adminView()};
 app.querySelectorAll('[data-price]').forEach(i=>i.onchange=async()=>{const v=Math.max(0,+i.value||0);const {error}=await db.from('products').update({price:v,updated_at:new Date().toISOString()}).eq('id',i.dataset.price);toast(error?'Could not save the price':'Price saved ✓');STORE.load(true)});
 app.querySelectorAll('[data-active]').forEach(i=>i.onchange=async()=>{const {error}=await db.from('products').update({active:i.checked}).eq('id',i.dataset.active);toast(error?'Could not save':(i.checked?'Shown in the store':'Hidden from the store'));STORE.load(true)});
 app.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editProduct(b.dataset.edit))}
function editProduct(id){const A=window.__adm||{prods:[],files:{}},p=A.prods.find(x=>x.id===id)||{id:'',title:'',subtitle:'',software:'REVIT',price:9,description:'',keywords:'',cover_url:'',sort:100,active:true},link=id?A.files[id]||'':'';
 const f=(n,l,v,t='text',x='')=>`<label style="display:flex;flex-direction:column;gap:6px;font-weight:700;font-size:13px">${l}<input class="field" name="${n}" type="${t}" value="${esc(v==null?'':String(v))}" ${x}></label>`;
 $('#mbox').innerHTML=`<div class="l" style="grid-column:1/-1"><div style="display:flex;align-items:center"><h2 style="font-size:32px;letter-spacing:-1px">${id?'EDIT PRODUCT':'NEW PRODUCT'}</h2><button class="ico x" data-close aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" stroke="#15131A" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
 <form id="pf" style="display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:18px"><div style="display:grid;gap:12px">
  ${f('id','ID (letters, numbers, dashes — used in the link)',p.id,'text',id?'readonly style="opacity:.6"':'required pattern="[a-z0-9-]{2,60}"')}
  ${f('title','Title',p.title,'text','required maxlength="80"')}${f('subtitle','Short line (e.g. 500+ doors)',p.subtitle,'text','maxlength="80"')}
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px"><label style="display:flex;flex-direction:column;gap:6px;font-weight:700;font-size:13px">Software<select class="field" name="software">${['REVIT','PHOTOSHOP','AUTOCAD','SKETCHUP','3DS MAX','OTHER'].map(s=>`<option ${p.software===s?'selected':''}>${s}</option>`).join('')}</select></label>${f('price','Price (USD)',p.price,'number','min="0" step="0.5" required')}${f('sort','Order in store',p.sort,'number')}</div>
  <label style="display:flex;flex-direction:column;gap:6px;font-weight:700;font-size:13px">Description<textarea class="field" name="description" rows="6" style="resize:vertical;padding:12px">${esc(p.description||'')}</textarea></label>
  <label style="display:flex;flex-direction:column;gap:6px;font-weight:700;font-size:13px">What's inside (one line each, up to 3)<textarea class="field" name="specs" rows="3" style="resize:vertical;padding:12px">${esc((p.specs||[]).join('\n'))}</textarea></label>
  ${f('keywords','Search words',p.keywords)}${f('link','Download link (Google Drive)',link,'url','placeholder="https://drive.google.com/…"')}
  <label style="display:flex;align-items:center;gap:10px;font-weight:700"><input type="checkbox" name="active" ${p.active?'checked':''} style="width:20px;height:20px;accent-color:#6A3DF5"> Show in the store</label></div>
  <div style="display:flex;flex-direction:column;gap:10px"><div class="lbl">COVER IMAGE</div><img id="pfImg" src="${p.id||p.cover_url?esc(STORE.cover(p)):''}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border:2px solid var(--ink);border-radius:12px;background:var(--sand)"><label class="btn sm" style="text-align:center;cursor:pointer">UPLOAD IMAGE<input type="file" id="pfFile" accept="image/*" style="display:none"></label>${f('cover_url','…or image URL',/^https?:/.test(p.cover_url||'')?p.cover_url:'')}<div class="mute" style="font-size:12px;font-weight:600">Square image, 1000–2000 px.</div></div>
  <div style="grid-column:1/-1;display:flex;gap:10px;justify-content:flex-end">${id?`<button type="button" class="btn" id="pfDel" style="background:var(--cream);margin-right:auto">DELETE</button>`:''}<button type="button" class="btn" data-close>CANCEL</button><button class="btn pri" style="min-width:160px">SAVE</button></div></form></div>`;
 $('#modal').classList.add('open');if(innerWidth<720)$('#pf').style.gridTemplateColumns='1fr';
 let upload=null;$('#pfFile').onchange=e=>{const fl=e.target.files[0];if(!fl)return;if(fl.size>8e6){toast('Image is too big (8 MB max)');return}upload=fl;$('#pfImg').src=URL.createObjectURL(fl)};
 if($('#pfDel')){let arm=0;$('#pfDel').onclick=async()=>{if(!arm){arm=1;$('#pfDel').textContent='CLICK AGAIN TO DELETE';setTimeout(()=>{arm=0;const d=$('#pfDel');if(d)d.textContent='DELETE'},4000);return}const {error}=await CLOUD.db.from('products').delete().eq('id',id);toast(error?'Could not delete':'Deleted');closeModal();STORE.load(true);adminView()}}
 $('#pf').onsubmit=async e=>{e.preventDefault();const F=new FormData(e.target),db=CLOUD.db,pid=String(F.get('id')).trim().toLowerCase();const btn=e.target.querySelector('.btn.pri');btn.disabled=true;btn.textContent='SAVING…';
  try{let cover=String(F.get('cover_url')||'').trim()||(id?p.cover_url:'');
   if(upload){const ext=(upload.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,''),path=`products/${pid}-${Date.now()}.${ext}`;const up=await db.storage.from('store').upload(path,upload,{upsert:true,contentType:upload.type});if(up.error){toast('Image upload failed: '+up.error.message);return}cover=db.storage.from('store').getPublicUrl(path).data.publicUrl}
   const row={id:pid,title:String(F.get('title')).trim(),subtitle:String(F.get('subtitle')||'').trim(),software:String(F.get('software')),price:Math.max(0,+F.get('price')||0),sort:parseInt(F.get('sort'))||100,description:String(F.get('description')||'').trim(),keywords:String(F.get('keywords')||'').trim(),specs:String(F.get('specs')||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,6),cover_url:cover,active:!!F.get('active'),updated_at:new Date().toISOString()};
   const r1=id?await db.from('products').update(row).eq('id',id):await db.from('products').insert(row);if(r1.error){toast(r1.error.message);return}
   const r2=await db.from('product_files').upsert({product_id:pid,download_url:String(F.get('link')||'').trim(),updated_at:new Date().toISOString()});if(r2.error){toast('Saved, but the link failed: '+r2.error.message);return}
   toast('Saved ✓');closeModal();STORE.load(true);adminView()}finally{btn.disabled=false;btn.textContent='SAVE'}}}

/* ---------- start ---------- */
STORE.load().then(()=>{if(S.route==='home'||S.route==='store')rerender()});
setTimeout(()=>STORE.track(),1500);
setInterval((()=>{let last=null;return()=>{const id=S.user&&S.user.id;if(id!==last){last=id;STORE.resetAdmin();if(id)STORE.markCountry()}}})(),3000);
