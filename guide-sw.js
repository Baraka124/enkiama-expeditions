/* Only for the guide's page: it keeps the page itself on the phone, so that it opens where there is no signal. It never keeps a link, a key or an answer of the database. */
var BOX='guide-1',SHELL=['guide.html','assets/css/fonts.css','assets/css/guide.css','assets/js/address.js','assets/js/enkiama.js','assets/js/plan-places.js','assets/js/guide.js','assets/logo-footer.png','assets/favicon.svg','assets/favicon-32.png','assets/fonts/fraunces-latin-opsz-normal.woff2','assets/fonts/instrument-sans-latin-wght-normal.woff2'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(BOX).then(function(c){return c.addAll(SHELL.map(function(u){return new Request(u,{cache:'reload'});}));}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.map(function(n){return /^guide-/.test(n)&&n!==BOX?caches.delete(n):0;}));}).then(function(){return self.clients.claim();}));});
function within(p,ms){return new Promise(function(ok,no){setTimeout(no,ms,new Error('slow'));p.then(ok,no);});}
self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;
  var page=r.mode==='navigate',at=page?'guide.html':u.href;
  e.respondWith(caches.open(BOX).then(function(c){return c.match(at,{ignoreSearch:true}).then(function(had){
    if(!had)return fetch(r);
    /* with signal, the newest one; with little or none, the one kept here, in four seconds at most */
    return within(fetch(page?'guide.html':r),4000).then(function(n){if(n.ok)c.put(at,n.clone());return n.ok?n:had;},function(){return had;});
  });}));
});
