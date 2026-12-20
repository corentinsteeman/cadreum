// L'ancien service worker de « Plein cadre » se retire : il vide ses caches et se désinscrit.
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf('cadreum-jeux')===0}).map(function(n){return caches.delete(n)}))}).then(function(){return self.registration.unregister()}).then(function(){return self.clients.matchAll({type:'window'})}).then(function(c){c.forEach(function(w){w.navigate(w.url)})}))});
