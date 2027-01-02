/* enkiama.com/summit-night, not summit-night.html. The server answers to both, so old links keep working; this page only tidies what people see, click and share.
   It runs on the live site alone: a plain test server does not know the short addresses. The desk is left out, because its sign-in email returns to an exact address. */
(function(){
  'use strict';
  var live=/^(www\.)?enkiama\.com$/.test(location.hostname);
  function tidy(u){
    if(!live||!u||/(^|\/)(admin|desk|google\w+)\.html/.test(u)||(/^[a-z][\w+.-]*:|^\/\//i.test(u)&&!/^https:\/\/(www\.)?enkiama\.com\//.test(u)))return u;
    return u.replace(/^([^?#]*?)(index)?\.html(?=$|[?#])/,function(all,a,home){return home&&(a===''||/\/$/.test(a))?a||'./':a+(home||'');});
  }
  window.EnkAddress=tidy;if(!live)return;
  var now=location.pathname+location.search+location.hash,next=tidy(now);
  if(next!==now)try{history.replaceState(history.state,'',next);}catch(e){}
  /* a link is tidied the moment somebody points at it, before anything else reads it */
  function touch(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href'),n=tidy(h);if(n!==h)a.setAttribute('href',n);}
  ['pointerover','pointerdown','focusin','click','contextmenu'].forEach(function(n){addEventListener(n,touch,{capture:true,passive:true});});
})();
