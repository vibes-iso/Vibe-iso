// VIBE ISO service worker: opens instantly from cache, refreshes in the background,
// and tells the page when a newer version of the site has arrived.
const C='viso-v3';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 const shell=r.mode==='navigate',asset=/\.(js|css|webp|png|webmanifest)$/.test(u.pathname);if(!shell&&!asset)return;
 const key=shell?'./':r;
 e.respondWith(caches.open(C).then(c=>c.match(key).then(hit=>{
  const net=fetch(r).then(async res=>{if(res.ok){
    if(shell&&hit){const [a,b]=await Promise.all([hit.clone().text(),res.clone().text()]);if(a!==b){await c.put(key,res.clone());const cl=await self.clients.matchAll({type:'window'});cl.forEach(w=>w.postMessage({type:'viso-update'}));return res}}
    await c.put(key,res.clone())}return res});
  if(hit){e.waitUntil(net.catch(()=>{}));return hit}
  return net.catch(()=>caches.match('./'))})))});
