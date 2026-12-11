/* Hamam Böceği service worker: çevrimdışı açılış + bildirim düğmeleri (mola / dönüş) */
var CACHE='hamam-bocegi-v4';
var SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL)}).catch(function(){}));
  self.skipWaiting();
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  var u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  var nav=e.request.mode==='navigate';
  e.respondWith(fetch(e.request).then(function(r){
    if(r.ok){var c=r.clone();caches.open(CACHE).then(function(x){x.put(e.request,c)})}
    return r;
  }).catch(function(){
    return caches.match(e.request).then(function(m){
      return m||(nav?caches.match('./index.html'):null)||Response.error();
    });
  }));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var act=e.action||'open';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
    if(list.length){
      list[0].postMessage({type:'hb-action',action:act});
      return list[0].focus();
    }
    return self.clients.openWindow('./?aksiyon='+encodeURIComponent(act));
  }));
});
