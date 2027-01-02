/* prepare.html: what one party needs before the mountain. Who, by which route and on which morning is written in the link after the #,
   like climb.html, so it never reaches a server. What they tick stays on their own device. Everything in the link is treated as plain text. */
(function(){
  'use strict';
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;},$=function(i){return document.getElementById(i);};
  var es=document.documentElement.lang==='es',base=es?'../':'',DAY=864e5,today=Math.floor(Date.now()/DAY)*DAY,N=null,now=null;
  function clean(s){return String(s||'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/https?:\/\/\S*|www\.\S*/gi,'').replace(/\s+/g,' ').trim().slice(0,40);}
  function iso(t){return new Date(t).toISOString().slice(0,10);}
  function day(s){if(!/^20\d\d-\d\d-\d\d$/.test(s||''))return 0;var t=Date.parse(s+'T00:00:00Z');return t&&iso(t)===s?t:0;}
  function said(t,o){return new Date(t).toLocaleDateString(es?'es-ES':'en-GB',Object.assign({timeZone:'UTC',day:'numeric',month:'long'},o||{}));}
  function num(v){return String(Math.round(v)).replace(/(\d)(\d{3})$/,es?'$1.$2':'$1,$2');}
  function route(s){return N.routes.filter(function(r){return r.slug===s;})[0];}
  function high(r){var h=0;r.nights.forEach(function(n,i){if(n[1]>=r.nights[h][1]&&n[1]>4400)h=i;});return h;}               /* the last bed before the top */
  function read(){var a=location.hash.slice(1).split('/'),n='';try{n=decodeURIComponent(a[2]||'');}catch(e){}return {route:a[0],top:day(a[1]),names:clean(n)};}
  function tail(c){return '#'+c.route+'/'+iso(c.top)+'/'+encodeURIComponent(c.names).replace(/[!'()*~]/g,function(x){return '%'+x.charCodeAt(0).toString(16).toUpperCase();});}
  function link(c){return (window.EnkAddress||String)(new URL('prepare.html',location.href).href.split('#')[0])+tail(c);}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}

  function dry(t){for(;;t+=DAY){var m=new Date(t).getUTCMonth()+1;if(m<=2||m>=6&&m<=9)return t;}}                                /* outside the rains */
  function door(c){
    var R=$('ppRoute'),D=$('ppTop');R.textContent='';N.routes.forEach(function(r){R.append(new Option(T('{r}, {n} days',{r:r.name,n:r.nights.length+1}),r.slug));});
    R.value=route(c.route)?c.route:'lemosho';D.min=iso(today+DAY);D.max=iso(today+1200*DAY);D.value=iso(c.top>today?c.top:dry(today+150*DAY));$('ppNames').value=c.names;
    $('ppForm').onsubmit=function(e){e.preventDefault();var t=day(D.value),q={route:R.value,top:t>today&&t<=today+1200*DAY?t:0,names:clean($('ppNames').value)};
      if(!q.names){$('ppMsg').textContent=T('Write at least one name.');$('ppNames').focus();return;}
      if(!q.top){$('ppMsg').textContent=T('Choose a morning that has not happened yet.');D.focus();return;}
      var l=link(q);if(l===location.href)location.reload();else location.href=l;};
    $('ppMine').hidden=true;$('ppDoor').hidden=false;
  }

  function nights(r,c,start){
    var H=$('ppNights'),h=high(r),L=[],a=N.advice,lo=1e9,hi=5895,far=[];
    r.nights.forEach(function(n,i){L.push({n:n[0],m:n[1],t:start+i*DAY,i:i});if(i===h)L.push({n:T('Uhuru Peak'),m:5895,t:c.top,top:true});lo=Math.min(lo,n[1]);});
    function y(m){return 8+84*(hi-m)/(hi-lo);}
    var s='<svg viewBox="0 0 '+L.length*100+' 100" preserveAspectRatio="none" aria-hidden="true"><path d="'+L.map(function(q,i){return (i?'L':'M')+(i*100+50)+' '+y(q.m).toFixed(1);}).join('')+'"/></svg>';H.innerHTML=s;
    L.forEach(function(q){var up=q.top?null:q.i?q.m-r.nights[q.i-1][1]:null,from=Math.max(q.i?r.nights[q.i-1][1]:0,a.above),f=!q.top&&q.m>a.above&&q.m-from>a.step+a.rounding;if(f&&far.indexOf(q.n)<0)far.push(q.n);
      var d=el('div','pp-n'+(q.top?' top':'')+(f?' far':'')),i=el('i');i.style.setProperty('--y',y(q.m)+'%');
      d.append(i,el('b','',q.n),el('span','pp-h',num(q.m)+' m'),el('span','pp-d',said(q.t,{month:'short'})+(q.top?', '+T('at sunrise'):'')),el('span','pp-up',up===null?'':up<0?T('down {m} m',{m:num(-up)}):up===0?T('the same bed'):T('up {m} m',{m:num(up)})));H.append(d);});
    $('ppNote').textContent=T('Doctors advise no more than 500 metres higher per night above 3,000 metres.')+' '+(far.length>1?T('On this route the steps to {n} and {m} are bigger than that. Talk about it with your doctor, and with us.',{n:far.slice(0,-1).join(', '),m:far[far.length-1]}):far.length?T('On this route the step to {n} is bigger than that. Talk about it with your doctor, and with us.',{n:far[0]}):T('This route keeps to it every night.'));
  }

  function show(c){
    now=c;var r=route(c.route),h=high(r),start=c.top-(h+1)*DAY,left=Math.round((start-today)/DAY),x=tail(c);$('ppDoor').hidden=true;$('ppMine').hidden=false;document.title=c.names+', Kilimanjaro';
    $('ppWho').textContent=c.names;
    $('ppWhen').textContent=T('{r}, {n} days. You start walking on {a}, and you reach the top on {b}.',{r:r.name,n:r.nights.length+1,a:said(start,{weekday:'long'}),b:said(c.top,{weekday:'long',year:'numeric'})});
    $('ppDays').textContent=left>1?T('{n} days from today',{n:left}):left===1?T('Tomorrow'):left===0?T('Today'):today<=c.top+DAY?T('You are on the mountain'):T('You have been there');
    $('ppClimb').href='climb.html'+x;$('ppNight').href='summit-night.html'+x;
    nights(r,c,start);
    var box=[].slice.call(document.querySelectorAll('.pr-list input')),key='enkiama.prepare.'+c.route+'.'+iso(c.top),done=[];try{done=JSON.parse(localStorage.getItem(key)||'[]');}catch(e){}if(!Array.isArray(done))done=[];
    function count(){var k=box.filter(function(b){return !b.checked;}).length;$('ppCount').textContent=k===0?T('Everything is done. Now you only have to go.'):k===1?T('One thing left.'):T('{n} things left.',{n:k});}
    box.forEach(function(b){var li=b.closest('li'),t=start-li.dataset.weeks*7*DAY,p=li.querySelector('.pp-by');b.checked=done.indexOf(b.value)>=0;
      if(left<0)p.textContent='';else if(t<=today){p.textContent=b.value==='rest'&&left>0?T('This week'):T('Now');p.classList.add('now');}else p.textContent=b.value==='hill'?T('From {d}',{d:said(t)}):b.value==='rest'?T('The last week, from {d}',{d:said(t)}):T('Before {d}',{d:said(t)});
      b.addEventListener('change',function(){try{localStorage.setItem(key,JSON.stringify(box.filter(function(q){return q.checked;}).map(function(q){return q.value;})));}catch(e){}count();});});count();
    try{var j=sessionStorage.getItem('enkiama.journey');if(j&&/^\/journey(\.html)?\?k=[a-f0-9]{32}$/.test(j)){$('ppHomeA').href=j;$('ppHome').hidden=false;}}catch(e){}
    fetch(base+'data/kilimanjaro-days.json').then(function(q){if(!q.ok)throw q;return q.json();}).then(function(q){window.EnkDiary({days:q.routes[c.route],nights:r.nights,names:c.names,start:start,today:today,key:key,T:T,num:num,said:said,es:es});}).catch(function(e){if(window.console)console.warn('diary',e);});
    $('ppAsk').setAttribute('data-talk-topic',T('We are {n}, and we are preparing for Kilimanjaro: {r}, reaching the top on {d}. ',{n:c.names,r:r.name,d:said(c.top,{year:'numeric'})}));
  }
  $('ppPrint').addEventListener('click',function(){var f=document.querySelector('footer');document.body.classList.add('pp-paper');if(f)f.style.setProperty('display','none','important');print();setTimeout(function(){document.body.classList.remove('pp-paper');if(f)f.style.removeProperty('display');},600);});
  $('ppCopy').addEventListener('click',function(){var l=link(now),s=$('ppSaid');(navigator.clipboard?navigator.clipboard.writeText(l):Promise.reject()).then(function(){s.textContent=T('Copied. Paste it wherever they will read it.');},function(){prompt(T('Copy this link'),l);});});
  $('ppWa').addEventListener('click',function(){var w=open('https://wa.me/?text='+encodeURIComponent(T('Your preparation for Kilimanjaro, {n}.',{n:now.names})+' '+link(now)),'_blank');if(w)try{w.opener=null;}catch(e){}});
  $('ppChange').addEventListener('click',function(){door(now);scrollTo({top:0,behavior:'instant'});$('ppNames').focus({preventScroll:true});});
  addEventListener('hashchange',function(){location.reload();});

  fetch(base+'data/kilimanjaro-nights.json').then(function(r){if(!r.ok)throw r;return r.json();}).then(function(x){N=x;var c=read();return c.names&&c.top&&route(c.route)?show(c):door(c);})
    .catch(function(e){if(window.console)console.warn('prepare',e);$('ppDoor').hidden=false;$('ppMsg').textContent=T('We could not open it just now. Check the connection and try again.');});
})();
