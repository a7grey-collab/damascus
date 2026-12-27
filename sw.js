/* DAMASCUS offline cache v2.8: pages network-first (fresh when online), everything works offline from cache */
var C = 'damascus-v2.8';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', function(e){ e.waitUntil(caches.open(C).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener('activate', function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== C; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
function timeout(ms){ return new Promise(function(_, rej){ setTimeout(function(){ rej(new Error('timeout')); }, ms); }); }
self.addEventListener('fetch', function(e){
  var r = e.request; if (r.method !== 'GET') return;
  var u = new URL(r.url); if (u.origin !== location.origin) return;
  var page = r.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname);
  if (page) {
    e.respondWith(Promise.race([fetch(r), timeout(4000)]).then(function(res){
      if (res && res.ok) { var cp = res.clone(); caches.open(C).then(function(c){ c.put('./index.html', cp); }); }
      return res;
    }).catch(function(){ return caches.match('./index.html').then(function(m){ return m || caches.match('./'); }); }));
    return;
  }
  e.respondWith(caches.match(r, {ignoreSearch: true}).then(function(m){ return m || fetch(r); }));
});
