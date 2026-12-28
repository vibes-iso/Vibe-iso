// VIBE ISO service worker.
// The page itself comes from the network first (cached copy only if offline or slower than 3 s),
// so a new version shows on the next open. Files (js, css, images) stay cache-first and refresh behind.
const C='viso-v4';
self.addEventListener('install',()=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const k=await caches.keys(),old=k.filter(n=>n!==C);await Promise.all(old.map(n=>caches.delete(n)));await self.clients.claim();
 // coming from an older worker: tell open pages there is a newer site
 if(old.length)(await self.clients.matchAll({type:'window'})).forEach(w=>w.postMessage({type:'viso-update'}))})())});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(C);
  const net=fetch(r).then(async res=>{if(res.ok)await c.put('./',res.clone());return res});e.waitUntil(net.catch(()=>{}));
  const slow=new Promise(ok=>setTimeout(ok,3000)).then(()=>c.match('./')).then(h=>h||net);
  try{return await Promise.race([net,slow])}catch(x){return (await c.match('./'))||Response.error()}})());return}
 if(!/\.(js|css|webp|png|webmanifest)$/.test(u.pathname))return;
 e.respondWith(caches.open(C).then(c=>c.match(r).then(hit=>{const net=fetch(r).then(async res=>{if(res.ok)await c.put(r,res.clone());return res});
  if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net})))});
