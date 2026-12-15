/* DAMASCUS offline cache v2.7 */
var C = 'damascus-v2.7';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', function(e){ e.waitUntil(caches.open(C).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener('activate', function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== C; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;
  var u = new URL(e.request.url); if (u.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(function(r){
    var net = fetch(e.request).then(function(res){ if (res && res.ok) { var cp = res.clone(); caches.open(C).then(function(c){ c.put(e.request, cp); }); } return res; });
    if (r) { net.catch(function(){}); return r; }
    return net.catch(function(){ return caches.match('./index.html'); });
  }));
});
