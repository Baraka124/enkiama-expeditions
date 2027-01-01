/* The land of their journey: the places of the route, in photographs, each at its real height above the sea
   and as wide as the nights spent there. The route is the one trip-engine.js draws, so both always agree. */
(function(){
  'use strict';
  var T=window.EnkiamaTrip,view=document.getElementById('ldView');if(!T||!view)return;
  var tr=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;},ES=document.documentElement.lang==='es',BASE=(ES?'../':'')+'assets/images/trip/';
  var NS='http://www.w3.org/2000/svg',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* the part of each photograph that must stay in sight */
  var EYE={kilimanjaro:[.5,.62],arusha:[.62,.42],tarangire:[.62,.95],manyara:[.45,.4],ngorongoro:[.34,.75],'great-rift':[.5,.8],serengeti:[.6,.95],stonetown:[.75,.95],zanzibar:[.5,.55]};
  var SIZE={kilimanjaro:[1037,1800],arusha:[1700,1134],tarangire:[1800,1202],manyara:[900,600],ngorongoro:[1500,835],'great-rift':[1700,956],serengeti:[1600,900],stonetown:[1578,1300],zanzibar:[1200,1600]};
  function $(i){return document.getElementById(i);}
  function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
  var trip,at=0,cells=[],W=0,H=0,raf=0,now=[],code='',seen=false;
  var NUM=['','one night','two nights','three nights','four nights','five nights'];
  function height(m){return tr('{n} m',{n:String(m).replace(/\B(?=(\d{3})+$)/g,ES?'.':',')});}

  /* width: nights, with a little for every place so that one night can still be seen; the open one gets more room */
  function goal(){
    var phone=W<700,w=trip.stops.map(function(s,i){return (phone?.55:1.15)+s.nights*(phone?.16:1)+(i===at?(phone?4.2:3.4):0);}),sum=w.reduce(function(a,b){return a+b;},0),x=0;
    return w.map(function(v){var a=x;x+=v/sum*W;return [a,x];});
  }
  function Y(m){return W<700?H*.68-m/2500*H*.44:H*.66-m/2500*H*.54;}                      /* sea level, and 2,500 m */
  /* the real shape of the ground: a crater has a rim and a floor, a plain is nearly flat, the coast is the sea */
  function ground(s,a,b,first,last){
    var w=b-a,o=[],A=s.alt,f=function(u,m){o.push([a+u*w,m]);};
    if(s.key==='ngorongoro'){if(w<90)f(.5,2330);else{f(.1,2180);f(.24,2350);f(.44,1760);f(.6,1720);f(.8,2340);f(.94,2120);}}
    else if(s.key==='great-rift'){f(.2,980);f(.34,640);f(.6,610);f(.86,700);}
    else if(s.key==='kilimanjaro'){f(.15,A+60);f(.45,A+190);f(.8,A+40);}
    else if(s.key==='arusha'){f(.15,A-20);f(.5,A+110);f(.85,A+10);}
    else if(A<50){f(.14,A);f(.5,A);f(.86,A);}
    else{f(.14,A+30);f(.34,A-25);f(.55,A+45);f(.76,A-10);f(.9,A+30);}
    if(first)o.unshift([a-2,A-30]);if(last)o.push([b+2,o[o.length-1][1]]);
    return o;
  }
  function line(R){
    var P=[];trip.stops.forEach(function(s,i){P=P.concat(ground(s,R[i][0],R[i][1],!i,i===trip.stops.length-1));});
    P=P.map(function(p){return [p[0],Y(p[1])];});
    var d='M'+P[0][0].toFixed(1)+','+P[0][1].toFixed(1);
    for(var i=1;i<P.length;i++){var a=P[i-1],b=P[i],m=(a[0]+b[0])/2;d+='C'+m.toFixed(1)+','+a[1].toFixed(1)+' '+m.toFixed(1)+','+b[1].toFixed(1)+' '+b[0].toFixed(1)+','+b[1].toFixed(1);}
    return {d:d,P:P};
  }
  /* the highest ground inside a stretch, with the slopes that lead into it */
  function top(P,a,b){var y=H,i;for(i=0;i<P.length;i++)if((P[i][0]>=a&&P[i][0]<=b)||(P[i+1]&&P[i][0]<a&&P[i+1][0]>a)||(P[i-1]&&P[i][0]>b&&P[i-1][0]<b))y=Math.min(y,P[i][1]);return y;}
  function place(R){
    now=R;var l=line(R),fade=W<700?10:34;
    view.top_.setAttribute('d',l.d);view.land.setAttribute('d',l.d+'V'+H+'H0Z');
    cells.forEach(function(c,i){
      var a=R[i][0]-(i?fade:0),b=R[i][1]+(i<cells.length-1?fade:0),w=b-a,k=trip.stops[i].key,z=SIZE[k],e=EYE[k],roof=top(l.P,a,b)-3,h=H-roof,s=Math.max(w/z[0],h/z[1]),iw=z[0]*s,ih=z[1]*s;
      c.img.setAttribute('width',iw);c.img.setAttribute('height',ih);c.img.setAttribute('x',a-(iw-w)*e[0]);c.img.setAttribute('y',roof-(ih-h)*e[1]);
      c.cut.setAttribute('x',a);c.cut.setAttribute('width',w);c.cut.setAttribute('height',H);
      c.g.setAttribute('x1',a);c.g.setAttribute('x2',b);
      var p=fade*2/w;c.s[1].setAttribute('offset',i?Math.min(.5,p):0);c.s[2].setAttribute('offset',i<cells.length-1?Math.max(.5,1-p):1);
      c.b.style.left=R[i][0]+'px';c.b.style.width=(R[i][1]-R[i][0])+'px';
      var peak=Math.min.apply(null,l.P.filter(function(q){return q[0]>=R[i][0]&&q[0]<=R[i][1];}).map(function(q){return q[1];}));
      c.b.firstChild.style.top=(peak-14)+'px';
    });
  }
  function move(quick){
    cancelAnimationFrame(raf);var to=goal(),from=now.length===to.length?now:to;
    if(quick||calm||from===to){place(to);return;}
    var t0=0;(function step(t){if(!t0)t0=t||performance.now();var u=Math.min(1,((t||t0)-t0)/620),e=1-Math.pow(1-u,3);
      place(to.map(function(r,i){return [from[i][0]+(r[0]-from[i][0])*e,from[i][1]+(r[1]-from[i][1])*e];}));if(u<1)raf=requestAnimationFrame(step);})();
  }
  function tell(){
    var s=trip.stops[at],one=s.dayFrom===s.dayTo;
    cells.forEach(function(c,i){c.b.setAttribute('aria-pressed',String(i===at));c.box.setAttribute('class',i===at?'on':'');});
    $('ldWhen').textContent=(one?tr('Day {a}',{a:s.dayFrom}):tr('Days {a} to {b}',{a:s.dayFrom,b:s.dayTo}))+', '+tr(NUM[s.nights]);
    $('ldName').textContent=s.name;$('ldWhy').textContent=s.season||s.why;
    $('ldMove').textContent=s.move?s.move.text:tr('The journey begins here.');
    $('ldPrev').disabled=!at;$('ldNext').disabled=at===trip.stops.length-1;
  }
  function open(i){if(i<0||i>=trip.stops.length)return;at=i;tell();move();if(window.Enkiama&&window.Enkiama.step)window.Enkiama.step('paper');}
  function build(){
    view.textContent='';cells=[];now=[];
    var v=el('svg',{'aria-hidden':'true'},view),defs=el('defs',{},v),clip=el('clipPath',{id:'ldClip'},defs);view.land=el('path',{},clip);
    var g=el('g',{'clip-path':'url(#ldClip)'},v);
    trip.stops.forEach(function(s,i){
      var lg=el('linearGradient',{id:'ldG'+i,gradientUnits:'userSpaceOnUse',y1:0,y2:0},defs),st=[[0,i?0:1],[.2,1],[.8,1],[1,i<trip.stops.length-1?0:1]].map(function(q){return el('stop',{offset:q[0],'stop-color':'#fff','stop-opacity':q[1]},lg);});
      var mask=el('mask',{id:'ldM'+i,maskUnits:'userSpaceOnUse',x:0,y:0,width:6000,height:2000},defs),cut=el('rect',{y:0,fill:'url(#ldG'+i+')'},mask);
      var box=el('g',{mask:'url(#ldM'+i+')'},g),img=el('image',{preserveAspectRatio:'none'},box);if(seen)img.setAttribute('href',BASE+s.key+'-land.webp');
      var b=document.createElement('button'),n=document.createElement('span'),t=document.createElement('b'),h=document.createElement('small');b.type='button';
      t.textContent=s.short;h.textContent=s.alt<50?tr('the sea'):height(s.alt);n.appendChild(t);n.appendChild(document.createTextNode(' '));n.appendChild(h);b.appendChild(n);b.addEventListener('click',function(){open(i);});view.appendChild(b);
      cells.push({g:lg,s:st,cut:cut,img:img,box:box,b:b,k:s.key});
    });
    view.top_=el('path',{'class':'ld-line'},v);
    view.svg=v;
  }
  function size(){W=view.clientWidth;H=view.clientHeight;view.svg.setAttribute('viewBox','0 0 '+W+' '+H);view.classList.toggle('ld-phone',W<700);move(true);}
  /* the same seven characters the sentence at the top writes */
  addEventListener('enkiama:trip',function(e){
    var d=e.detail,c='1'+d.pull+d.time+d.month.toString(16)+'100';if(c===code)return;code=c;
    trip=T.build(T.decode('#'+c));at=0;trip.stops.forEach(function(s,i){if(s.nights>trip.stops[at].nights)at=i;});
    $('ldOpen').setAttribute('href','your-journey.html#'+c);build();size();tell();
  });
  $('ldPrev').addEventListener('click',function(){open(at-1);});$('ldNext').addEventListener('click',function(){open(at+1);});
  var sx=0;view.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;},{passive:true});
  view.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>60)open(at+(dx<0?1:-1));},{passive:true});
  addEventListener('resize',function(){if(trip)size();});
  /* the photographs are fetched when the land is near */
  function fetch_(){seen=true;cells.forEach(function(c){c.img.setAttribute('href',BASE+c.k+'-land.webp');});}
  if('IntersectionObserver' in window)new IntersectionObserver(function(x,o){if(x[0].isIntersecting){o.disconnect();fetch_();}},{rootMargin:'900px 0px'}).observe(view);else fetch_();
})();
