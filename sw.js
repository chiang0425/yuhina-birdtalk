const SHELL='shell-v1',MEDIA='media-v1';
const CORE=['./','index.html','data.json','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==SHELL&&k!==MEDIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const media=/\/(p|t)\/|text\.json$/.test(u.pathname);
  if(media){
    e.respondWith(caches.open(MEDIA).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone());return n}))));
  }else{
    e.respondWith(fetch(e.request).then(n=>{if(n.ok){const cp=n.clone();caches.open(SHELL).then(c=>c.put(e.request,cp))}return n}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
  }
});
