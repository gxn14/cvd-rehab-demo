self.oninstall=e=>e.waitUntil(caches.open('cvd-research-v2').then(c=>c.addAll(['./index.html','./config.js','./tailwind.js','./app.webmanifest','./192.png','./512.png','./180.png','./0.jpg','./1.jpg'])))
self.onfetch=e=>{
 const u=new URL(e.request.url)
 if(!u.href.startsWith(self.registration.scope)||e.request.method!='GET'||e.request.headers.has('range')||u.pathname.endsWith('.mp4'))return
 e.respondWith(fetch(e.request).catch(()=>caches.open('cvd-research-v2').then(c=>c.match(e.request.mode==='navigate'?'./index.html':e.request))))
}
