const C='takeoff-weather-v104';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.json','./icon.svg','./metar.json','./taf.json','./cwa.json','./apple-touch-icon.png','./icon-192.png','./icon-512.png','https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const hn=new URL(e.request.url).hostname;
  if(hn==='api.open-meteo.com'||hn==='www.cwa.gov.tw'||hn==='watchapp.ncdr.nat.gov.tw')return; // 天氣預報與雷達回波／衛星雲圖原網站不快取，離線不把舊資料當新的
  const reqUrl=new URL(e.request.url);
  // 官方資料每次帶 ?t= 時間參數抓最新，若照原網址存快取會每查一次多一份、越積越多；存成不帶參數的同一份，離線仍讀得到最後一份
  const cacheKey=(reqUrl.origin===self.location.origin&&reqUrl.pathname.endsWith('.json'))?reqUrl.origin+reqUrl.pathname:e.request;
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok||r.type==='opaque'){const cp=r.clone();caches.open(C).then(c=>c.put(cacheKey,cp))}
    return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
