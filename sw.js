// نسخة الكاش: غيّر الرقم لو عايز تفرض مسح كل الكاش القديم عند الطلاب.
const C='qz-v2';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
// تثبيت متسامح: لو ملف ناقص (أيقونة مثلًا) الـ service worker يتثبّت برضه بدل ما يفشل كله.
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(CORE.map(u=>c.add(new Request(u,{cache:'reload'}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// بنخزّن الردود السليمة بس؛ رد 404 أو 500 مؤقت ما يمسحش النسخة الكويسة من الكاش.
const put=(r,res)=>{if(res&&res.ok&&(res.type==='basic'||res.type==='cors')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res};
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(u.origin===location.origin){
    // الشبكة الأول (مع إعادة تحقق بدل كاش المتصفح اللي ممكن يكون قديم 10 دقايق)، والكاش لو النت واقع.
    e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>put(r,res)).catch(()=>caches.match(r).then(m=>m||caches.match('index.html')).then(m=>m||Response.error())));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.host)){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>put(r,res))));
  }
});
