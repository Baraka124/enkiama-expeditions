/* "What is around it": the drawing on each place page. It comes up from the ground when you can see it, and then goes on living by itself: cars drive, people walk,
   birds cross, boats rock. Nothing waits for the scroll. Point at one of the four texts and its part of the land stands out. On a phone the drawing stays in view and turns to what you read. */
(function(){
  'use strict';
  var cut=document.querySelector('.cp-cut'),svg=cut&&cut.querySelector('svg'),four=cut&&cut.parentNode.querySelector('.cp-four');if(!svg||!four)return;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
  /* where each of the four texts is on the land, in the units of the drawing */
  var WHERE={arusha:[[0,256],[262,556],[556,884],[884,1200]],'great-rift':[[0,200],[200,540],[555,905],[905,1200]],mahale:[[0,300],[304,474],[470,905],[880,1200]],manyara:[[0,300],[300,612],[600,905],[905,1200]],
    ngorongoro:[[0,215],[215,440],[440,850],[985,1200]],nyerere:[[0,300],[310,565],[590,880],[880,1200]],ruaha:[[0,300],[300,535],[535,850],[850,1200]],stonetown:[[0,290],[290,520],[520,905],[905,1200]],tarangire:[[0,330],[350,560],[600,900],[890,1200]],zanzibar:[[0,270],[270,690],[690,1036],[1028,1200]]};
  var page=(location.pathname.split('/').pop()||'').replace('.html',''),part=WHERE[page];if(!part)return;
  var NS='http://www.w3.org/2000/svg',es=document.documentElement.lang==='es',phone=matchMedia('(max-width:860px)'),VW=svg.viewBox.baseVal.width,texts=[].slice.call(four.children),acts=[];
  function has(e,c){return e.classList.contains(c);}
  function num(s){return (s.match(/-?\d*\.?\d+/g)||[]).map(Number);}

  /* the line of the ground, to walk on */
  var earth=svg.querySelector('.earth'),line=earth&&earth.nextElementSibling,G=[];
  if(line&&!line.getAttribute('class')){var q=num(line.getAttribute('d'));for(var i=0;i+1<q.length;i+=2)G.push([q[i],q[i+1]]);}
  function ground(x){for(var i=1;i<G.length;i++)if(x<=G[i][0]){var a=G[i-1],b=G[i],k=(x-a[0])/Math.max(.01,b[0]-a[0]);return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,k));}return G.length?G[G.length-1][1]:0;}

  /* ── who is in the picture ── */
  function act(list,kind,more){
    var g=document.createElementNS(NS,'g');list[0].parentNode.insertBefore(g,list[0]);list.forEach(function(e){g.appendChild(e);});var b=g.getBBox();
    var a={g:g,kind:kind,x:b.x+b.width/2,x0:b.x,x1:b.x+b.width,y:b.y+b.height/2,low:b.y+b.height,h:b.height,ph:(b.x*.0137+b.y*.031)%6.283,o:1,shown:-1};if(more)for(var k in more)a[k]=more[k];acts.push(a);return a;
  }
  function cast(){
    var L=[].slice.call(svg.children),i=0,go=false;
    for(;i<L.length;i++){var e=L[i],n=L[i+1];
      if(e===line){go=true;continue;}
      if(has(e,'earth')||has(e,'lake')||has(e,'marsh')||has(e,'soda')||has(e,'ash')||has(e,'sky')||has(e,'sky2')||!go)continue;
      if(has(e,'tide')){acts.push({g:e,kind:'tide',x:-1,o:1,all:true});continue;}
      if(has(e,'leaf')){var run=[e],x=+e.getAttribute('cx');while(n&&has(n,'leaf')&&run.length<5&&Math.abs(+n.getAttribute('cx')-x)<46){run.push(n);i++;n=L[i+1];}act(run,'leaf');continue;}
      if((has(e,'man')||has(e,'guide')||has(e,'walk'))&&n&&(has(n,'man')||has(n,'guide')||has(n,'walk'))&&n.tagName!==e.tagName){i++;act([e,n],'folk');continue;}
      if(has(e,'wall')){var w=[e];while(n&&has(n,'win')){w.push(n);i++;n=L[i+1];}act(w,'still');continue;}
      if(has(e,'fly')){e.getAttribute('d').split(/(?=M)/).forEach(function(d){var p=e.cloneNode();p.setAttribute('d',d);svg.insertBefore(p,e);act([p],'fly');});e.remove();continue;}
      if(has(e,'car')){var d=(e.getAttribute('style')||'').match(/path\('([^']+)'/);if(d){var road=document.createElementNS(NS,'path');road.setAttribute('d',d[1]);e.style.offsetPath='none';var c=act([e],'car',{road:road,len:road.getTotalLength()}),p0=road.getPointAtLength(0),p1=road.getPointAtLength(c.len);c.x0=Math.min(p0.x,p1.x);c.x1=Math.max(p0.x,p1.x);c.x=(c.x0+c.x1)/2;c.y=p0.y;}continue;}
      if(e.tagName==='g'){
        if(e.querySelector('.hull'))act([e],/rotate\((?!0\))/.test(e.getAttribute('transform')||'')?'still':'boat');
        else if(e.querySelector('.neck'))act([e],'wader',{neck:e.querySelector('.neck')});
        else if(e.querySelector('.tusk,.herd'))act([e],'beast');
        else act([e],'still');continue;}
      if(has(e,'mist'))act([e],'mist');else if(has(e,'thorn'))act([e],'leaf');else if(has(e,'frond')){var f=num(e.getAttribute('d'));act([e],'palm',{px:f[0],py:f[1]});}
      else if(has(e,'reed'))act([e],'reed');else if(has(e,'fishy'))act([e],'fish');else if(has(e,'herd')||has(e,'tusk'))act([e],'beast');else act([e],'still');
    }
    /* people who stand together walk together */
    var near=null,id=0;acts.filter(function(a){return a.kind==='folk';}).sort(function(a,b){return a.x-b.x;}).forEach(function(a){if(!near||a.x-near.x>46)id++;a.walks=Math.abs(a.low-ground(a.x))<5&&Math.abs(ground(a.x+17)-ground(a.x))<13&&Math.abs(ground(a.x-17)-ground(a.x))<13;   /* nobody walks off a quay */a.ph=id*1.9;near=a;});
  }

  /* ── one moment of it: t in seconds since it came alive ── */
  function pulse(t,every,len,ph){var p=((t/every+ph)%1+1)%1,k=len/every;return p<k?Math.sin(Math.PI*p/k):0;}
  function move(a,t){
    var s=Math.sin,g=a.g;
    switch(a.kind){
      case 'leaf':return 'translate('+(1.15*s(t*.95+a.x*.021)).toFixed(2)+' '+(.35*s(t*1.3+a.ph)).toFixed(2)+')';
      case 'palm':return 'rotate('+(2.6*s(t*.9+a.ph)).toFixed(2)+' '+a.px+' '+a.py+')';
      case 'reed':var k=Math.tan(.07*s(t*1.1+a.ph));return 'matrix(1 0 '+(-k).toFixed(4)+' 1 '+(k*a.low).toFixed(2)+' 0)';
      case 'mist':g.style.opacity=(a.o*(.72+.28*s(t*.5+a.ph))).toFixed(3);return 'translate('+(13*s(t*.22+a.ph)).toFixed(2)+' '+(2*s(t*.31)).toFixed(2)+')';
      case 'boat':return 'translate('+(9*s(t*.16+a.ph)).toFixed(2)+' '+(1.1*s(t*1.05+a.ph)).toFixed(2)+') rotate('+(1.5*s(t*.85+a.ph)).toFixed(2)+' '+a.x.toFixed(1)+' '+a.low.toFixed(1)+')';
      case 'fish':var c=Math.cos(t*.34+a.ph),d=c>=0?1:-1;return 'translate('+(a.x*(1-d)+17*s(t*.34+a.ph)).toFixed(2)+' '+(2*s(t*.7+a.ph)).toFixed(2)+') scale('+d+' 1)';
      case 'beast':return 'translate('+(4.5*s(t*.17+a.ph)).toFixed(2)+' '+(.5*Math.abs(s(t*1.1+a.ph))).toFixed(2)+')';
      case 'wader':a.neck.setAttribute('transform','rotate('+(96*pulse(t,8.5,2.6,a.ph)).toFixed(1)+' 5 -12)');return 'translate('+(3.4*s(t*.3+a.ph)).toFixed(2)+' 0)';
      case 'fly':var x=(a.x+t*9+40)%(VW+80)-40,flap=pulse(t,5.2,3.4,a.ph)*s(t*9+a.ph);return 'translate('+(x-a.x).toFixed(2)+' '+(5*s(t*.5+a.ph)).toFixed(2)+') translate(0 '+a.y.toFixed(1)+') scale(1 '+(1+.75*flap).toFixed(2)+') translate(0 '+(-a.y).toFixed(1)+')';
      case 'folk':if(!a.walks)return 'translate('+(.6*s(t*.6+a.x)).toFixed(2)+' 0)';var dx=15*s(t*.2+a.ph);return 'translate('+dx.toFixed(2)+' '+(ground(a.x+dx)-ground(a.x)-.5*Math.abs(s(t*3.1+a.x))*Math.min(1,Math.abs(Math.cos(t*.2+a.ph))*2)).toFixed(2)+')';
      case 'car':var T=Math.max(6,a.len/30),W=2.4,u=t%(2*(T+W)),back=u>T+W,v=Math.min(1,(back?u-T-W:u)/T);v=v*v*(3-2*v);if(back)v=1-v;var at=v*a.len,p=a.road.getPointAtLength(at),q=a.road.getPointAtLength(Math.min(a.len,at+1.5)),o=a.road.getPointAtLength(Math.max(0,at-1.5)),an=Math.atan2(q.y-o.y,q.x-o.x)*180/Math.PI,left=Math.abs(an)>90,face=(left?-1:1)*(back?-1:1);if(left)an+=180;return 'translate('+p.x.toFixed(2)+' '+p.y.toFixed(2)+') rotate('+an.toFixed(1)+') scale('+face+' 1)';
      case 'tide':g.style.strokeDashoffset=(-t*5).toFixed(1);return null;
    }return '';
  }

  /* ── the clock ── */
  var here=false,born=0,life=0,last=0,raf=0,stop=false,on=-1,pan=0,RISE=1900;
  function paint(now){
    raf=0;if(!here)return;var dt=last?Math.min(80,now-last):16;if(dt<26&&last){raf=requestAnimationFrame(paint);return;}last=now;
    if(!stop)life+=dt;var t=life/1000,r=born?now-born:-1,rising=born&&r<RISE+900,busy=rising;
    acts.forEach(function(a){
      var want=on<0||a.all||(a.x1>=part[on][0]&&a.x0<=part[on][1]&&(a.kind==='car'||a.kind==='fly'||(a.x>=part[on][0]-6&&a.x<=part[on][1]+6)))?1:.2;if(Math.abs(want-a.o)>.004){a.o+=(want-a.o)*Math.min(1,dt/190);busy=true;}else a.o=want;
      var k=born?Math.max(0,Math.min(1,(r-Math.max(0,a.x)/VW*RISE)/700)):1;k=1-Math.pow(1-k,3);
      if(a.kind!=='mist'||rising)a.g.style.opacity=(a.o*k).toFixed(3);
      var m=move(a,t);if(m===null)return;if(k<1)m='translate(0 '+((1-k)*14).toFixed(2)+') '+m;if(m!==a.m){a.m=m;a.g.setAttribute('transform',m);}
    });
    if(phone.matches){var wide=svg.getBoundingClientRect().width,w=cut.clientWidth,c=on<0?w/2:(part[on][0]+part[on][1])/2/VW*wide,to=Math.max(0,Math.min(wide-w,c-w/2));pan+=(to-pan)*Math.min(1,dt/420);if(Math.abs(to-pan)>.4)busy=true;svg.style.transform='translate3d('+(-pan).toFixed(1)+'px,0,0)';}else if(svg.style.transform)svg.style.transform='';
    if(!stop||busy)raf=requestAnimationFrame(paint);
  }
  function wake(){if(!raf&&here){last=0;raf=requestAnimationFrame(paint);}}
  function light(i){if(i===on)return;on=i;texts.forEach(function(li,n){li.classList.toggle('on',n===i);});four.classList.toggle('lit',i>=0);wake();}

  cast();cut.classList.add('cp-live');
  if(cut.getBoundingClientRect().top>innerHeight*.8){acts.forEach(function(a){a.g.style.opacity=0;});
    new IntersectionObserver(function(e,o){if(!e[0].isIntersecting)return;o.disconnect();born=performance.now();here=true;wake();},{threshold:phone.matches?.5:.4}).observe(cut);}
  else born=0;
  new IntersectionObserver(function(e){var was=here;here=e[0].isIntersecting&&(born>0||!acts.some(function(a){return a.g.style.opacity==='0';}));if(here&&!was)wake();},{threshold:0}).observe(cut);

  /* point at a text, or at the land itself */
  texts.forEach(function(li,i){li.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&!phone.matches)light(i);});});
  four.addEventListener('pointerleave',function(e){if(!phone.matches)light(-1);});
  svg.addEventListener('pointermove',function(e){if(phone.matches||e.pointerType!=='mouse')return;var b=svg.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*VW,f=-1;part.forEach(function(p,i){if(x>=p[0]&&x<=p[1]&&(f<0||Math.abs(x-(p[0]+p[1])/2)<Math.abs(x-(part[f][0]+part[f][1])/2)))f=i;});light(f);});
  svg.addEventListener('pointerleave',function(){if(!phone.matches)light(-1);});
  /* on a phone: the text you are reading */
  function read(){if(!phone.matches){return;}var y=cut.getBoundingClientRect().bottom+Math.min(150,innerHeight*.2),f=0;texts.forEach(function(li,i){if(li.getBoundingClientRect().top<y)f=i;});light(f);}
  var due=false;addEventListener('scroll',function(){if(here&&!due&&phone.matches){due=true;requestAnimationFrame(function(){due=false;read();});}},{passive:true});
  function fit(){if(phone.matches)read();else light(-1);wake();}phone.addEventListener?phone.addEventListener('change',fit):0;if(phone.matches)read();

  var b=document.createElement('button');b.type='button';b.className='cp-hold';
  function say(){b.textContent=stop?(es?'Seguir':'Play'):(es?'Pausa':'Pause');}say();b.addEventListener('click',function(){stop=!stop;say();wake();});cut.appendChild(b);
})();
