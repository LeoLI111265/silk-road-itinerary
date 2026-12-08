var CACHE = 'silkroad-v1';
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(['./', 'index.html']); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var url = new URL(e.request.url);
  if (e.request.mode === 'navigate' || url.pathname.endsWith('index.html') || url.pathname.endsWith('/')) {
    e.respondWith(fetch(e.request).then(function(r){
      var copy = r.clone();
      caches.open(CACHE).then(function(c){ c.put('index.html', copy); });
      return r;
    }).catch(function(){ return caches.match('index.html'); }));
    return;
  }
  if (url.hostname.indexOf('fonts.') === 0 || url.hostname === 'thumb.wikimedia.org' || url.hostname === 'upload.wikimedia.org') {
    e.respondWith(caches.match(e.request).then(function(hit){
      var net = fetch(e.request).then(function(r){
        if (r.ok || r.type === 'opaque') { var copy = r.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, copy); }); }
        return r;
      }).catch(function(){ return hit; });
      return hit || net;
    }));
  }
});
