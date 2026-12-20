// VIBE ISO service worker: opens instantly from cache, then refreshes the cache in the background.
const C='viso-v2';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 const shell=r.mode==='navigate',asset=/\.(js|css|webp|png|webmanifest)$/.test(u.pathname);if(!shell&&!asset)return;
 const key=shell?'./':r;
 e.respondWith(caches.open(C).then(c=>c.match(key).then(hit=>{
  const net=fetch(r).then(res=>{if(res.ok)c.put(key,res.clone());return res});
  if(hit){e.waitUntil(net.catch(()=>{}));return hit}
  return net.catch(()=>caches.match('./'))})))});
