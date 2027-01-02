/* join.html: a journey with a free place. enkiama.com/join#its-address opens one; without it, the first of those that are open.
   The drawing is the same one the pictures for Instagram are made with (open-seat.js). ?from= says which picture brought somebody, and nothing about who. */
(function(){
  'use strict';
  var $=function(i){return document.getElementById(i);},es=document.documentElement.lang==='es',L=es?'es':'en',T=function(a,b){return es?b:a;},B=es?'../':'',S=window.EnkSeat,E=window.Enkiama,top=$('jnTop'),cv=top.querySelector('canvas'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,K=null,photo=null,J=null,t0=0,raf=0;
  function make(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function today(){return new Date().toISOString().slice(0,10);}
  function open(j){return j.page&&(j.page.stops||[]).length&&!(j.starts_on&&j.starts_on<today())&&!(j.page.until&&j.page.until<today());}
  function draw(now){
    raf=0;if(!K)return;var r=top.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),W=Math.round(r.width),H=Math.round(r.height);if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d);}
    var j0=J.page.photo,g=cv.getContext('2d'),t=calm?1:Math.min(1,(now-t0)/2600),tall=W<700,facts=$('jnFacts').offsetHeight;g.setTransform(d,0,0,d,0,0);g.fillStyle='#12211a';g.fillRect(0,0,W,H);
    if(photo){var s=Math.max(W/photo.naturalWidth,H*.92/photo.naturalHeight),w=photo.naturalWidth*s,h=photo.naturalHeight*s;g.drawImage(photo,(W-w)*(tall?(j0==='porters-kibo'?.97:.45):.5),(H*.92-h)*.25,w,h);var q=g.createLinearGradient(0,0,0,H*.8);q.addColorStop(0,'rgba(9,16,12,.72)');q.addColorStop(.55,'rgba(9,16,12,.42)');q.addColorStop(1,'rgba(9,16,12,.05)');g.fillStyle=q;g.fillRect(0,0,W,H);if(!tall){q=g.createLinearGradient(0,0,W*.66,0);q.addColorStop(0,'rgba(9,16,12,.6)');q.addColorStop(1,'rgba(9,16,12,0)');g.fillStyle=q;g.fillRect(0,0,W,H);}}
    if(tall){q=g.createLinearGradient(0,H*.55,0,H);q.addColorStop(0,'rgba(9,16,12,0)');q.addColorStop(.5,'rgba(9,16,12,.5)');g.fillStyle=q;g.fillRect(0,H*.55,W,H*.45);}
    var h0=tall?H*.13:Math.min(H*.36,W*.22);S.land(g,K,W,H-facts-(tall?16:26),h0,{floor:H+4,x:tall?W*.05:W*.45,w:tall?W*.9:W*.5,figure:tall?h0*.8:h0*.5,from:tall?W*.1:W*.5,to:tall?W*.78:W*.93,t:t,weight:tall?2:2.6,dash:tall?1.5:2,dpr:d});
    if(t<1)raf=requestAnimationFrame(draw);
  }
  function again(){if(!raf)raf=requestAnimationFrame(draw);}
  function paint(j,all,look){
    J=j;K=S.know(j,L,N);top.dataset.state='open';$('jnAsk').textContent=K.ask;$('jnReply').textContent=K.reply;$('jnWho').textContent=K.who+' '+K.room;document.title=K.place+', '+K.dates+': '+T('there is a place','hay sitio');
    var F=$('jnFacts');F.textContent='';[K.place,K.dates,K.len+T(' days',' días')].filter(Boolean).forEach(function(x){F.appendChild(make('span','',x));});
    $('jnDo').hidden=false;var a=$('jnWrite');a.setAttribute('data-talk-program',j.program||'open');a.setAttribute('data-talk-journey',j.id||'');a.setAttribute('data-talk-topic',(K.free?T('I would like the details of ','Me gustaría recibir los detalles de '):T('If a place opens, tell me about ','Si queda una plaza, avisadme de '))+K.place+', '+(es?K.dates.replace(/^Del/,'del'):K.dates)+'. ');
    var D=$('jnDays');D.textContent='';K.days.forEach(function(d,i){var l=make('li',d.peak?'top':''),h=make('h3','',d.title),w=make('div');if(K.from){var t=make('time','',S.day(S.add(K.from,i),L,{weekday:'long'}).replace(/^./,function(c){return c.toUpperCase();}));t.dateTime=S.add(K.from,i);h.insertBefore(t,h.firstChild);}w.appendChild(make('p','',d.words));l.appendChild(h);l.appendChild(w);D.appendChild(l);});
    var C=$('jnCompany');C.textContent='';var n=function(x){if(x)C.appendChild(make('p','',x));};n(K.who+' '+K.room);if(K.langs.length)n(T('They speak ','Hablan ')+K.langs.map(function(x){return es?({Spanish:'español',English:'inglés',French:'francés',German:'alemán',Italian:'italiano',Portuguese:'portugués',Swahili:'suajili'})[x]||x:x;}).join(T(' and ',' y '))+'.');n(K.line);n(T('They know this page exists, and they agreed to it. You will not find their names here, and nobody will find yours.','Saben que esta página existe y están de acuerdo. Aquí no verás sus nombres, y nadie verá el tuyo.'));
    $('jnMore').hidden=false;others(all.filter(function(x){return x!==j;}));
    var im=new Image();im.onload=function(){photo=im;t0=performance.now();again();};im.onerror=function(){t0=performance.now();again();};im.src=B+'assets/images/album/'+(/^[a-z0-9-]+$/.test(j.page.photo||'')?j.page.photo:'porters-kibo')+'.webp';
    if(E&&E.step&&!look){var f=new URLSearchParams(location.search).get('from')||'';E.step('opened','join:'+(/^[a-z0-9-]{1,18}$/.test(f)?f:'direct'));}
  }
  function others(list){var U=$('jnList');U.textContent='';$('jnOthers').hidden=!list.length;list.forEach(function(x){var k=S.know(x,L,N),l=make('li'),h=make('h3'),a=make('a','',k.place),w=make('div');a.href='join.html#'+x.slug;h.appendChild(a);w.appendChild(make('p','',k.dates+'. '+k.who+' '+k.room));l.appendChild(h);l.appendChild(w);U.appendChild(l);});}
  function none(){top.dataset.state='none';$('jnAsk').textContent=T('Nobody is looking for company just now.','Ahora mismo nadie busca compañía.');$('jnReply').textContent=T('When somebody is, their journey appears here, with its dates.','Cuando alguien la busque, su viaje aparecerá aquí, con sus fechas.');$('jnNone').hidden=false;}
  $('jnSend').addEventListener('click',function(){var u=location.origin+location.pathname+'#'+(J.slug||''),b=this,w=K.ask+' '+K.reply+' '+K.who+' '+K.room;if(navigator.share)navigator.share({title:K.place,text:w,url:u}).catch(function(){});else navigator.clipboard.writeText(w+'\n'+u).then(function(){b.textContent=T('Copied. Paste it wherever you like.','Copiado. Pégalo donde quieras.');},function(){b.textContent=u;});});
  var N=null,ALL=[];
  function choose(){var s=location.hash.slice(1),j=s?ALL.filter(function(x){return x.slug===s;})[0]:ALL[0];if(j)paint(j,ALL);else{none();others(ALL);if(ALL.length){$('jnAsk').textContent=T('That journey is full, or it has left.','Ese viaje está completo, o ya ha salido.');$('jnReply').textContent='';}}}
  addEventListener('hashchange',function(){if(location.hash!=='#main'){choose();scrollTo(0,0);}});addEventListener('resize',again);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(again);
  fetch(B+'data/kilimanjaro-nights'+(es?'.es':'')+'.json').then(function(r){return r.json();}).then(function(n){N=n;},function(){}).then(function(){
    if(location.hash==='#look'){var l=null;try{l=JSON.parse(localStorage.getItem('enkiama.look.join'));}catch(e){}if(l)return paint(l,[l],true);}
    return E.select('open_journeys','?status=eq.open&order=sort_order.asc,starts_on.asc').then(function(r){ALL=(r||[]).filter(open);choose();});
  }).catch(none);
})();
