/* climb.html: one climb, for the people who will walk it. Who, by which route and on which morning is written in the link after the #,
   so it never reaches a server and nothing is stored. Everything in the link is treated as plain text. */
(function(){
  'use strict';
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;},$=function(i){return document.getElementById(i);};
  var es=document.documentElement.lang==='es',base=es?'../':'',DAY=864e5,N=null,now=null;
  function clean(s){return String(s||'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/https?:\/\/\S*|www\.\S*/gi,'').replace(/\s+/g,' ').trim().slice(0,40);}
  function iso(t){return new Date(t).toISOString().slice(0,10);}
  function day(s){if(!/^20\d\d-\d\d-\d\d$/.test(s||''))return 0;var t=Date.parse(s+'T00:00:00Z');return t&&iso(t)===s?t:0;}
  function said(t,y){var o={timeZone:'UTC',weekday:'long',day:'numeric',month:'long'};if(y)o.year='numeric';return new Date(t).toLocaleDateString(es?'es-ES':'en-GB',o);}
  function route(s){return N.routes.filter(function(r){return r.slug===s;})[0];}
  function high(r){var h=0;r.nights.forEach(function(n,i){if(n[1]>=r.nights[h][1]&&n[1]>4400)h=i;});return h;}               /* the last bed before the top */
  function read(){var a=location.hash.slice(1).split('/'),n='';try{n=decodeURIComponent(a[2]||'');}catch(e){}return {route:a[0],top:day(a[1]),names:clean(n)};}
  function link(c){return (window.EnkAddress||String)(new URL('climb.html',location.href).href.split('#')[0])+'#'+c.route+'/'+iso(c.top)+'/'+encodeURIComponent(c.names).replace(/[!'()*~]/g,function(x){return '%'+x.charCodeAt(0).toString(16).toUpperCase();});}
  function script(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src=base+'assets/js/'+u+'.js';s.async=false;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
  function good(t){var m=new Date(t).getUTCMonth()+1;return m<=2||(m>=6&&m<=9);}
  function moon(){var t=Math.floor(Date.now()/DAY)*DAY+60*DAY,e=t+400*DAY;for(;t<e;t+=DAY)if(good(t)&&EnkSky.moon(new Date(t-36e5)).lit>.985)return t;return e;}

  /* ── choosing it ── */
  function door(c){
    var R=$('cmRoute'),D=$('cmTop'),W=$('cmNames'),first=Math.floor(Date.now()/DAY)*DAY+DAY;
    R.textContent='';N.routes.forEach(function(r){R.append(new Option(T('{r}, {n} days',{r:r.name,n:r.nights.length+1}),r.slug));});
    R.value=route(c.route)?c.route:'lemosho';D.min=iso(first);D.max=iso(first+1200*DAY);W.value=c.names;D.value=iso(c.top>=first?c.top:moon());
    function chosen(){var t=day(D.value);return {route:R.value,top:t>=first&&t<=first+1200*DAY?t:0,names:clean(W.value)};}
    function tell(){var c=chosen();$('cmMsg').textContent='';if(!c.top){$('cmSaid').textContent='';return;}
      var r=route(c.route),h=high(r),lit=Math.round(EnkSky.moon(new Date(c.top-36e5)).lit*100);
      $('cmSaid').textContent=T('You start walking on {a} and are down on {b}. The moon that night: {m}%.',{a:said(c.top-(h+1)*DAY),b:said(c.top+(r.nights.length-h-1)*DAY),m:lit});}
    $('cmForm').oninput=tell;$('cmForm').onsubmit=function(e){e.preventDefault();var c=chosen();
      if(!c.names){$('cmMsg').textContent=T('Write at least one name. It stands behind the mountain.');W.focus();return;}
      if(!c.top){$('cmMsg').textContent=T('Choose a morning that has not happened yet.');D.focus();return;}
      var l=link(c);if(l===location.href)location.reload();else location.href=l;};
    $('cmClimb').hidden=$('cmAfter').hidden=true;$('cmDoor').hidden=false;tell();
  }

  /* ── the climb ── */
  function show(c){
    now=c;$('cmDoor').hidden=true;$('cmClimb').hidden=$('cmAfter').hidden=false;document.title=c.names+', Kilimanjaro';
    $('cmPrep').href='prepare.html'+link(c).replace(/^[^#]*/,'');
    $('cmAsk').setAttribute('data-talk-topic',T('We have looked at a climb for {n}: {r}, reaching the top on {d}. ',{n:c.names,r:route(c.route).name,d:said(c.top,1)}));
    return script('kili-ground').then(function(){return Promise.all(['kili-stand','kili-sound','kili-page'].map(script));}).then(function(){return es?script('kili-es').then(function(){return script('es-place');}):null;}).then(function(){
      EnkKiliBegin({names:c.names,route:c.route,top:c.top,notes:[],word:'',open:true});});
  }
  $('cmCopy').addEventListener('click',function(){if(window.Enkiama&&window.Enkiama.step)window.Enkiama.step('climb');var l=link(now),s=$('cmNote');(navigator.clipboard?navigator.clipboard.writeText(l):Promise.reject()).then(function(){s.textContent=T('Copied. Paste it wherever they will read it.');},function(){prompt(T('Copy this link'),l);});});
  $('cmWa').addEventListener('click',function(){var w=open('https://wa.me/?text='+encodeURIComponent(T('Kilimanjaro, for {n}.',{n:now.names})+' '+link(now)),'_blank');if(w)try{w.opener=null;}catch(e){}});
  $('cmChange').addEventListener('click',function(){door(now);scrollTo({top:0,behavior:'instant'});$('cmNames').focus({preventScroll:true});});
  addEventListener('hashchange',function(){location.reload();});

  Promise.all([fetch(base+'data/kilimanjaro-nights.json').then(function(r){if(!r.ok)throw r;return r.json();}),script('kili-sky')]).then(function(x){
    N=x[0];var c=read();return c.names&&c.top&&route(c.route)?show(c):door(c);
  }).catch(function(e){if(window.console)console.warn('climb',e);$('cmDoor').hidden=false;$('cmMsg').textContent=T('We could not open it just now. Check the connection and try again.');});
})();
