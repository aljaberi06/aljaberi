// সংস্করণ: v10 — সাইটে বড় বদল করলে সংখ্যাটি বাড়ান (v10 -> v11)। বাড়ালে sw.js বদলে যায় ও ফোনগুলো নতুন সংস্করণ নেয়।
// এই কর্মী শুধু এই সাইটের নিজস্ব ফাইল সামলায়; একই ঠিকানার অন্য কোনো অ্যাপ বা ফোল্ডারে হাত দেয় না।
var CACHE='aljaberi-content';
var CORE=["./", "index.html", "manifest.json", "theme.js", "pwa.js", "offline.js", "data/books.js", "data/daily.js", "data/config.js", "data/offline-list.js", "lekha/page.css", "lekha/read.js", "lekha/card.js", "images/logo.webp", "images/profile.webp", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
var ROOT_FILES=['','index.html','manifest.json','theme.js','pwa.js','offline.js','sitemap.xml','icon-192.png','icon-512.png','icon-maskable-512.png'];
var FOLDERS=['lekha/','images/','data/','audio/'];
function mine(url){
  var scope=new URL(self.registration.scope).pathname, p=url.pathname;
  if(p.indexOf(scope)!==0) return false;
  var rel=p.slice(scope.length);
  if(ROOT_FILES.indexOf(rel)>-1) return true;
  for(var i=0;i<FOLDERS.length;i++) if(rel.indexOf(FOLDERS[i])===0) return true;
  return false;
}
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(CORE.map(function(f){return fetch(f,{cache:'reload'}).then(function(res){if(res.ok)return c.put(f,res)}).catch(function(){})}));
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return /^aljaberi-v\d/.test(n)||/^aljaberi-shell/.test(n)}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}));
});
function fontFetch(r){
  return caches.open(CACHE).then(function(c){return c.match(r.url).then(function(hit){
    if(hit) return hit;
    return fetch(new Request(r.url,{mode:'cors',credentials:'omit'})).then(function(res){if(res.ok)c.put(r.url,res.clone());return res});
  })});
}
function swr(e,r){
  return caches.open(CACHE).then(function(c){return c.match(r,{ignoreSearch:true}).then(function(hit){
    var net=fetch(r).then(function(res){if(res&&res.status===200&&res.type==='basic')c.put(r,res.clone());return res});
    if(hit){e.waitUntil(net.catch(function(){}));return hit;}
    return net.catch(function(){return r.mode==='navigate'?c.match(new URL('index.html',self.registration.scope).href):Response.error()});
  })});
}
self.addEventListener('fetch',function(e){
  var r=e.request; if(r.method!=='GET') return;
  var u=new URL(r.url);
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){e.respondWith(fontFetch(r));return;}
  if(u.origin!==location.origin||!mine(u)) return;
  e.respondWith(swr(e,r));
});
