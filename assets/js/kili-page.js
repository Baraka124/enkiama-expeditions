/* The Kilimanjaro page: you scroll, and you climb. The ground, the trails and the sun are real (kili-ground.js); this file only walks. */
(function(){
  'use strict';
  /* PLAN is null on the public page. In a private plan it carries {names, route, top (day of the summit, ms), notes, word}: their climb, and nothing to choose. climb.html adds open: nobody has looked at these dates yet, so the rains are mentioned. */
  function begin(PLAN){
  var root=document.querySelector('.ki');if(!root||!window.EnkGround)return;
  var K=window.EnkGround,mix=K.mix,clamp=K.clamp,step=K.step,E=K.E,R=Math.PI/180,es=document.documentElement.lang==='es',base=/\/es\/[^/]*$/.test(location.pathname)?'../':'';
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=function(s){return root.querySelector(s);};
  var stage=$('.ki-stage'),cv=$('.ki-ground'),sky=$('.ki-sky'),stars=$('.ki-stars'),glow=$('.ki-glow'),name=$('.ki-name'),top=$('.ki-top'),sayE=$('.ki-say'),nightE=$('.ki-night'),here=document.querySelector('.ki-here'),lid=$('.ki-lid'),routesE=$('.ki-routes'),climb=$('.ki-climb'),shade=$('.ki-shade'),hud=$('.ki-hud'),marks=$('.ki-marks'),clock=$('.ki-clock'),clockSay=$('.ki-clock-say'),hours=$('.ki-hours'),pick=$('.ki-pick'),card=$('.ki-card');
  var G=null,data=null,nights=null,route='lemosho',L=null,steps=[],keys=[],pos=0,goal=0,turn=0,turnTo=0,tilt=0,rise=0,seen=true,raf=0,last=0,t0=performance.now(),W=0,H=0,dpr=1,scale=1,slow=0,az=null,hourNow=null,free=false,dirty=true,drift=!calm,tall=false,weak=false,fine=-1,small=false,asked2=false,here0=null,naz=null,going=false;
  var ORDER=['lemosho','northern-circuit','machame','rongai','marangu','shira','umbwe'];
  /* from where each route is best seen, as a bearing */
  var SIDE={'lemosho':238,'northern-circuit':292,'machame':214,'rongai':62,'marangu':132,'shira':262,'umbwe':198};

  function num(v){return Math.round(v).toLocaleString('en-GB');}
  function air(h){return Math.exp(6.63268-.1112*h/1000-.00149*h*h/1e6)/760;}                 /* John West's model atmosphere, 1996 */
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function local(d){return ((d.getUTCHours()+3+d.getUTCMinutes()/60+d.getUTCSeconds()/3600)%24);}
  function at(h){var d=new Date(),b=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate());return new Date(b+(h-3)*36e5);}
  function hhmm(h){h=((h%24)+24)%24;var m=Math.floor(h*60+.01);return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);}
  var DAY=864e5,FIRST=4;                                                                                 /* the climb begins at the fifth stop */
  function noon0(d){return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate());}
  function when(day,h){return new Date(day+(h-3)*36e5);}
  function iso(t){return new Date(t).toISOString().slice(0,10);}
  function said2(t,o){return new Date(t).toLocaleDateString(es?'es-ES':'en-GB',Object.assign({timeZone:'UTC',day:'numeric',month:'long'},o||{}));}
  var topDay=0;
  /* the day we open on: the next full moon in a dry month that still leaves time to prepare */
  function good(t){var m=new Date(t).getUTCMonth()+1,d=new Date(t).getUTCDate();return m<=2||(m>=6&&m<=9)||(m===10&&d<16)||(m===12&&d>14);}
  function nextMoon(from,full){for(var t=from;t<from+400*DAY;t+=DAY){var l=K2.moon(when(t,2)).lit;if((full?l>.985:l<.02)&&good(t)){var u=t;for(var k=0;k<4;k++){var v=K2.moon(when(u+DAY,2)).lit;if(full?v>l:v<l){u+=DAY;l=v;}else break;}return u;}}return from;}
  var K2=window.EnkSky,dawn=6.2;var dusk=18.3,rises=6.5;
  function hours0(){for(var q=5;q<8;q+=1/60)if(K.sunAt(when(topDay,q)).h>-.83){rises=q;break;}for(q=5;q<8;q+=1/60)if(K.sunAt(when(topDay,q)).h>1.4){dawn=q;break;}for(q=17.4;q<19.4;q+=1/60)if(K.sunAt(when(topDay,q)).h<3.6){dusk=q;break;}}                  /* you reach camp in the last good light */

  /* ── words ── */
  function byslug(s){return data&&data.routes.find(function(r){return r.slug===s;});}
  function climbOf(s){return nights.routes.find(function(r){return r.slug===s;});}
  function facts(dl,list){dl.textContent='';list.forEach(function(f){var d=el('div',f[2]?'far':'');d.append(el('dt','',f[0]),el('dd','',f[1]));dl.append(d);});}
  function paintPick(){
    pick.textContent='';ORDER.forEach(function(s){var r=byslug(s),b=el('button','km-route');b.type='button';b.dataset.slug=s;b.setAttribute('aria-pressed',String(s===route));b.append(el('span','ki-pn',r.name),el('span','ki-pd',r.recommended_days+' days'));b.addEventListener('click',function(){choose(s,true);});pick.append(b);});
  }
  function paintCard(){
    var r=byslug(route),A;card.textContent='';card.id='kmRoutePanel';
    var dl=el('dl');facts(dl,[['Days',String(PLAN?climbOf(route).nights.length+1:r.recommended_days)],['Overnight',r.overnight],['People on the trail',r.crowds]]);
    var g=el('div','ki-gives');[['What it gives',r.gives],['What it takes',r.takes]].forEach(function(x){var d=el('div');d.append(el('h4','',x[0]),el('p','',x[1]));g.append(d);});
    var go=el('p','ki-go');A=el('a','ki-walk','Walk it');A.href='#altitude';A.addEventListener('click',function(e){e.preventDefault();climb.firstElementChild.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});});
    var B=el('a','',"Read the whole route");B.href='kilimanjaro-route.html?route='+route;go.append(A);if(!PLAN)go.append(B);
    card.append(el('h3','',r.name));if(r.stance==='preferred'&&!PLAN)card.append(el('p','ki-first','We would start here.'));card.append(dl,g,go);
  }
  function word(b,t){if(!t)return;var q=el('blockquote','ki-word');q.setAttribute('data-raw','');q.append(el('p','',t),el('footer','','Baraka'));b.append(q);}
  function standButton(){var b=el('button','ki-standb','Stand here');b.type='button';b.addEventListener('click',function(){stand(steps.findIndex(function(s){return s.el.contains(b);}),b);});return b;}
  function stepCard(kind,k){
    var N=climbOf(route),a=el('article','ki-step');a.dataset.kind=kind;var b=el('div','ki-words');a.append(b);
    if(kind==='night'){
      var n=N.nights[k],up=k?n[1]-N.nights[k-1][1]:null,from=Math.max(k?N.nights[k-1][1]:0,nights.advice.above),far=n[1]>nights.advice.above&&n[1]-from>nights.advice.step+nights.advice.rounding;
      b.append(el('p','ki-when','Night '+(k+1)+' of '+N.nights.length),el('p','ki-day',''),el('h3','',n[0]),el('p','ki-alt',num(n[1])+' m'),el('p','ki-text',n[2]));
      var dl=el('dl');facts(dl,[up===null?['Before this','a hotel bed']:up<0?['Down from last night',num(-up)+' m']:['Up from last night',num(up)+' m',far]]);b.append(dl);
      if(far)b.append(el('p','ki-far','More than doctors advise for one night. We say so, and we plan around it.'));word(b,PLAN&&PLAN.notes[k]);b.append(standButton());
    }else if(kind==='top'){b.append(el('p','ki-when','The night nobody sleeps'),el('p','ki-day',''),el('h3','','Uhuru Peak'),el('p','ki-alt','5,895 m'),el('p','ki-text','You walked here in the dark, slowly, behind somebody’s boots. Then the sky goes orange behind Mawenzi, and nobody says anything for a while.'));if(PLAN){var ow=el('p','ki-ours',(es?'Esta es vuestra mañana, ':'This is your morning, ')+PLAN.names+'.');ow.setAttribute('data-raw','');b.append(ow);}word(b,PLAN&&PLAN.word);b.append(standButton());}
    else{b.append(el('p','ki-when','The last morning'),el('h3','',N.end[0]),el('p','ki-alt',num(N.end[1])+' m'),el('p','ki-text','The crew sings. They have learned your name by now. Then a hot shower, which you will describe to people for years.'));}
    return a;
  }
  function paintClimb(){
    var N=climbOf(route),hi=0;climb.textContent='';steps=[];
    N.nights.forEach(function(n,i){if(L){if(L.camps[i]<L.top)hi=i;}else if(n[1]>N.nights[hi][1])hi=i;});
    N.nights.forEach(function(n,i){steps.push({kind:'night',i:i,s:L?L.camps[i]:0,alt:n[1]});if(i===hi)steps.push({kind:'top',s:L?L.top:0,alt:5895});});
    steps.push({kind:'gate',s:L?L.long:0,alt:N.end[1]});
    var ti=steps.findIndex(function(s){return s.kind==='top';});steps.forEach(function(s,i){s.off=s.kind==='top'?0:i<ti?i-ti:i-ti-1;if(s.kind==='gate')s.off=i-ti-1;});
    steps.forEach(function(st){st.el=stepCard(st.kind,st.i);climb.append(st.el);});days();
    $('.ki-hud-route').textContent=N.name;plan();
  }
  function choose(s,byHand){
    if(!byslug(s))s='lemosho';if(s===route&&steps.length&&!byHand)return;
    route=s;L=G&&G.ok?G.L[s]:null;paintPick();paintCard();paintClimb();dirty=true;wake();
    if(byHand){turnTo=0;try{sessionStorage.setItem('enkiama.kilimanjaro.route',s);}catch(e){}var u=new URL(location.href);u.searchParams.set('route',s);history.replaceState(null,'',u.pathname+u.search+u.hash);}
  }
  window.EnkKili={choose:function(s){choose(s,true);}};

  /* ── where the eye is, at each stop ── */
  function sph(t,a,e,d){return [t[0]+d*Math.sin(a*R)*Math.cos(e*R),t[1]+d*Math.sin(e*R),t[2]-d*Math.cos(a*R)*Math.cos(e*R)];}
  function clear(t,a,e,d){for(var n=0;n<16;n++){var p=sph(t,a,e,d),ok=true;for(var i=1;i<=14;i++){var k=i/14;if(G.at(mix(t[0],p[0],k),mix(t[2],p[2],k))+.10+.25*k>mix(t[1]+.12,p[1],k)){ok=false;break;}}if(ok)return e;e+=3;}return e;}
  function near(a,b){while(b-a>180)b-=360;while(b-a<-180)b+=360;return b;}
  function plan(){
    if(!G||!G.ok)return;tall=H>W*1.02;
    var w=tall?1.55:clamp(1.62/(W/H),1,1.5);                                                     /* a narrow window has to stand further back */
    keys=[{t:[0,tall?5.35:5.72,0],a:184,e:tall?-1.2:-2.6,d:29,f:tall?35:20.5*w,x:0,y:tall?.36:0},
      {t:[0,4.3,0],a:212,e:9,d:32,f:tall?40:25*w,x:tall?0:.34,y:tall?.34:0},
      {t:[0,2.2,tall?1:.8],a:SIDE[route],e:tall?44:40,d:tall?66:62,f:tall?46:33*w,x:tall?0:.40,y:tall?.44:-.02,map:1}];
    /* the night you chose: from the side where the moon stands behind the mountain, or, without a moon, looking south into the stars */
    var nm=nightOf();keys.push({t:[0,tall?6.9:6.6,0],a:nm.a,e:-2.4,d:tall?27:26,f:tall?50:34*w,x:tall?0:.30,y:tall?.16:-.20,sky:1});
    var a=SIDE[route];
    steps.forEach(function(s){
      if(s.kind==='top'){a=near(a,251);keys.push({t:[3,5.42*E,-.4],a:a,e:13,d:5,f:tall?62:46*w,x:tall?0:.12,y:tall?.22:-.02,top:1});return;}
      var p=G.on(L,s.s),r=Math.hypot(p[0],p[2]),out=Math.atan2(p[0],-p[2])/R+(s.kind==='gate'?0:16);if(r<2.4)out=near(a,out)*.5+a*.5;a=near(a,out);
      var d=s.kind==='gate'?15:clamp(4.6+r*.42,5.4,10.5),t=[p[0]*.97,p[1]+(s.kind==='gate'?.5:.35),p[2]*.97],e=clear(t,a,s.kind==='gate'?17:19,d);
      keys.push({t:t,a:a,e:e,d:d,f:tall?50:38*w,x:tall?0:.34,y:tall?.30:0,s:s.s,alt:s.alt});
    });
  }
  function where(){
    var y=scrollY,a=[],r=root.getBoundingClientRect().top+y;a.push(r);
    /* a stop taller than the window holds the picture still while it is read */
    var b=[r];function stop(e){var q=e.getBoundingClientRect(),u=q.top+y,m=Math.max(0,q.height-H);if(e===routesE){a.push(u);b.push(u+m);}else if(tall){a.push(u+m-H*.06);b.push(u+m+H*.05);}else{a.push(u+m*.32);b.push(u+m*.68);}}
    stop(sayE);stop(routesE);stop(nightE);steps.forEach(function(s){stop(s.el);});
    for(var i=1;i<a.length;i++){if(y<a[i])return i-1+clamp((y-b[i-1])/Math.max(1,a[i]-b[i-1]),0,1);if(y<=b[i])return i;}return a.length-1;
  }

  /* ── one picture ── */
  function within(h){var x=K.sunAt(at(h)).h;return x>14?h:h<12?9:16.2;}                          /* after dark the map would be black: there we lend it an afternoon */
  function hold(k,a,b){return step(a,b,k);}
  function frame(){
    var p=clamp(pos,0,keys.length-1),i=Math.max(0,Math.min(keys.length-2,Math.ceil(p)-1)),k=p-i,A=keys[i],B=keys[i+1],e=k*k*(3-2*k);
    var F={fov:mix(A.f,B.f,e),dpr:dpr,rise:rise,t:drift?(performance.now()-t0)/1000*.022:0};
    var t=[mix(A.t[0],B.t[0],e),mix(A.t[1],B.t[1],e),mix(A.t[2],B.t[2],e)],a=mix(A.a,near(A.a,B.a),e),el2=mix(A.e,B.e,e),d=mix(A.d,B.d,e),s=null,hour=hourNow==null?local(new Date()):hourNow,alt=null,lamp=0,day=noon0(new Date(Date.now()+3*36e5)),q0=0;
    if(i===2){                                                                                    /* from the map into the night you chose */
      var n2=nightOf(),h2=within(hour);hour=k<.5?mix(h2,h2<12?h2+4:18.6,hold(k,0,.5)):mix(18.6,n2.hour,hold(k,.5,.95));day=topDay-DAY;F.haze=mix(.0024,.010,step(.3,.9,k));F.cloud=mix(0,.60,step(.45,.9,k));var m2=1-step(.1,.55,k);
      F.lines=ORDER.map(function(x){var o=x===route;return {key:x,on:[1,o?.80:.96,o?.42:.86,(o?1:.72)*m2],wide:o?(tall?2.4:3):1.7};}).sort(function(x,y){return x.wide-y.wide;});F.dots=[];
    }else if(i>=3){
      var sa=i===3?0:steps[i-FIRST].s,st=steps[i-FIRST+1],sb=st.s,go;day=topDay+(i===3?st.off:st.kind==='top'?-1:steps[i-FIRST].off)*DAY;
      if(st.kind==='top'){go=hold(k,.14,.96);hour=k<.14?mix(dusk,24,k/.14):mix(24,24+dawn+.1,(k-.14)/.86);}
      else if(i>3&&steps[i-FIRST].kind==='top'){go=hold(k,.06,.84);hour=k<.84?mix(dawn+.1,16.6,k/.84):mix(16.6,st.kind==='gate'?17:dusk,(k-.84)/.16);}
      else if(i===3){go=hold(k,.40,.95);var n3=nightOf().hour-24;hour=k<.40?mix(n3,7.4,hold(k,.05,.40)):mix(7.4,dusk,(k-.40)/.60);}
      else{go=hold(k,.28,.90);hour=k<.30?mix(dusk,24+6.7,k/.30):k<.84?mix(30.7,40.5,(k-.30)/.54):mix(40.5,st.kind==='gate'?41.2:24+dusk,(k-.84)/.16);}
      s=mix(sa,sb,go);var w=G.on(L,s);alt=w[1]/E*1000;
      /* between two camps the eye goes with the feet */
      if(i>3&&!A.top&&!B.top){var mx=1-Math.pow(Math.abs(e*2-1),2);t=[mix(t[0],w[0]*.97,mx*.8),mix(t[1],w[1]+.35,mx*.8),mix(t[2],w[2]*.97,mx*.8)];}
      F.dots=[];steps.forEach(function(q){if(q.kind==='night'&&q.s!=null){var c=G.on(L,q.s);F.dots.push([c[0],c[1],c[2],1]);}});F.dots.push([w[0],w[1],w[2],2]);
      var c=K.sunAt(at(hour)).h;lamp=1-step(-6,7,c);F.glow=mix(.35,1,lamp);F.lamp=[w[0],w[1]+.05,w[2]];F.lampOn=lamp;
      q0=0;var fade=i===3?step(.25,.7,k):1;
      F.lines=false?ORDER.filter(function(x){return x!==route;}).map(function(x){return {key:x,on:[1,.96,.86,.72*q0],wide:1.7};}):[];
      F.lines.push({key:route,on:[1,.82,.46,fade],off:[1,.97,.88,.42*fade],upto:s,wide:mix(tall?1.5:1.9,tall?2.4:3,q0)});
      F.dotSize=tall?20:24;
      F.cloud=mix(.18,.62,step(3.3,4.5,alt/1000))*(i===3?step(.35,.9,k):1);if(i===3)F.cloud=Math.max(F.cloud,.60*(1-step(.1,.5,k)));F.haze=mix(.010,.013,step(3,3.7,p));if(i===3)F.dots=F.dots.slice(k>.4?0:F.dots.length);
    }else{
      var m=step(1.35,1.95,p);F.haze=mix(.012,.0024,m);F.cloud=mix(.58,0,step(1.05,1.7,p));
      if(m>0){hour=hourNow==null&&p>1.2?mix(hour,within(hour),m):hour;F.lines=ORDER.map(function(x){var o=x===route;return {key:x,on:[1,o?.80:.96,o?.42:.86,(o?1:.72)*m],wide:o?(tall?2.4:3):1.7};}).sort(function(x,y){return x.wide-y.wide;});F.dots=[];climbOf(route).nights.forEach(function(n,j){var c=G.on(L,L.camps[j]);F.dots.push([c[0],c[1],c[2],1]);});F.dotSize=(tall?14:17)*m;F.glow=0;}
    }
    F.date=when(day,hour);F.sun=K.sunAt(F.date);F.moon=K2.moon(F.date);
    if(turn||tilt){a+=turn;el2=clamp(el2+tilt,3,80);}
    F.eye=sph(t,a,el2,d);var g=G.at(F.eye[0],F.eye[2])+.22;if(F.eye[1]<g)F.eye[1]=g;F.to=t;F.shift=[mix(A.x,B.x,e),mix(A.y,B.y,e)];
    F.alt=alt;F.hour=hour;F.p=p;F.s=s;return F;
  }

  /* ── painting ── */
  function rgb(c){return 'rgb('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+')';}
  var breath=$('.ki-breath'),bg=breath.getContext('2d'),dots=[],seed=5;(function(){function rn(){seed=seed*16807%2147483647;return seed/2147483647;}for(var i=0;i<100;i++){var r=Math.sqrt((i+.5)/100),a=i*2.39996;dots.push([r*Math.cos(a),r*Math.sin(a),rn()]);}dots.map(function(d){return d;}).sort(function(a,b){return a[2]-b[2];}).forEach(function(d,i){d[3]=i;});})();
  function paintHud(F){
    var on=F.p>FIRST-.45&&!here0;hud.classList.toggle('on',on);if(!on||F.alt==null)return;
    var hi=Math.round(F.p)-FIRST,h=hi>=0&&steps[hi]&&Math.abs(F.p-Math.round(F.p))<.02?steps[hi].alt:F.alt;h=Math.min(5895,h);
    $('.ki-hud-m').textContent=num(h)+' m';$('.ki-hud-t').textContent=hhmm(F.hour);var part=Math.round(air(h)*100);$('.ki-hud-a').textContent=part+'%';
    var s=breath.width;bg.clearRect(0,0,s,s);dots.forEach(function(d){bg.beginPath();bg.arc(s/2+d[0]*s*.45,s/2+d[1]*s*.45,s*.031,0,7);if(d[3]<part){bg.fillStyle='#fbf3e2';bg.fill();}else{bg.strokeStyle='rgba(251,243,226,.4)';bg.lineWidth=s*.007;bg.stroke();}});
  }
  var MARK=[['Uhuru Peak',[0,5.86*E,0]],['Mawenzi',[11.25,5.1*E,2.05]],['Shira Plateau',[-11.8,3.7*E,-4.6]],['Moshi',[-1.4,1.0*E,27.4]]];
  function paintMarks(F){
    var a=step(1.5,1.95,F.p)*(1-step(2.05,2.4,F.p));marks.style.opacity=a;if(a<=.01)return;
    if(!marks.childElementCount)MARK.forEach(function(m){marks.append(el('span','',m[0]));});
    MARK.forEach(function(m,i){var w=G.where(m[1],F.eye),e=marks.children[i],ok=w&&!(w.hid&&i!==0)&&w.x>.02&&w.x<.98&&w.y>.08&&w.y<.97&&(tall||w.x>.40);e.style.opacity=ok?1:0;if(w)e.style.transform='translate('+(w.x*W).toFixed(1)+'px,'+(w.y*H).toFixed(1)+'px) translate(-50%,-150%)';});
  }
  function paintSky(F,li){
    sky.style.background='linear-gradient(180deg,'+rgb(li.top)+' 0%,'+rgb(li.mid)+' '+(F.p<1.4?40:30)+'%,'+rgb(li.low)+' '+(F.p<1.4?66:58)+'%)';
    var n=1-step(-12,-4,F.sun.h);stars.style.opacity=1;K2.paint(stars.getContext('2d'),{M:G.M,inv:G.inv,eye:F.eye,date:F.date,moon:F.moon,dark:n,ys:F.real?E:1,k:stars.width/Math.max(1,W),weak:weak,fine:!going&&(F.real||Math.abs(F.p-3)<.6),sunv:[Math.sin(F.sun.az*R)*Math.cos(F.sun.h*R),Math.sin(F.sun.h*R),-Math.cos(F.sun.az*R)*Math.cos(F.sun.h*R)]});
    var v=[Math.sin(F.sun.az*R)*Math.cos(F.sun.h*R),Math.sin(F.sun.h*R)*(F.real?E:1),-Math.cos(F.sun.az*R)*Math.cos(F.sun.h*R)],M=G.M,w=M[3]*v[0]+M[7]*v[1]+M[11]*v[2];
    if(w>0&&F.sun.h>-7){var x=(M[0]*v[0]+M[4]*v[1]+M[8]*v[2])/w*.5+.5,y=.5-(M[1]*v[0]+M[5]*v[1]+M[9]*v[2])/w*.5;var o=step(-7,1,F.sun.h);glow.style.opacity=o;glow.style.transform='translate('+(x*W).toFixed(0)+'px,'+(y*H).toFixed(0)+'px)';glow.style.setProperty('--c',F.sun.h>14?'255,250,235':'255,206,140');}else glow.style.opacity=0;
  }
  var said='';
  function paintTop(F){
    var o=1-step(.25,.85,F.p);name.style.opacity=o;name.style.transform='translateY('+(F.p*-7).toFixed(2)+'vh)';
    if(F.p<.9){var h=F.hour,s=K.sunAt(at(h)).h,w=hhmm(h),x=s<-7?(F.moon.h>2?'Night. That is tonight’s moon, and those are tonight’s stars.':'Night, and no moon. Those are tonight’s stars.'):s<1?(h<12?'The first light finds the ice before it finds you.':'The sun has gone. The ice keeps it a little longer.'):s<14?(h<12?'Early. This is when it likes to be seen.':'Late light, and the shadows go down into the valleys.'):'Full day. By now it is often behind cloud, down there.';
      clock.textContent=w;if(x!==said){said=x;clockSay.textContent=x;}if(document.activeElement!==hours&&!free)hours.value=h;hours.style.setProperty('--p',(+hours.value/24*100)+'%');hours.setAttribute('aria-valuetext',w);}
  }

  /* words fade before they reach the bar at the top */
  function under(){[sayE.firstElementChild,routesE.firstElementChild,nightE.firstElementChild].concat(steps.map(function(s){return s.el.firstElementChild;})).forEach(function(w){var t=w.getBoundingClientRect(),c=t.bottom<0||t.top>H?0:H<521?0:Math.max(0,(tall?146:84)-t.top);if(c!==w._c){w._c=c;w.style.webkitMaskImage=w.style.maskImage=c?'linear-gradient(180deg,transparent '+c.toFixed(0)+'px,#000 '+(c+44).toFixed(0)+'px)':'';}});}

  /* ── the hand and the wheel ── */
  function wake(){if(!raf&&seen){last=0;raf=requestAnimationFrame(run);}}
  /* their names stand behind the mountain, as large as they fit */
  function fit(){if(!PLAN)return;var a=100,w;name.style.setProperty('font-size',a+'px','important');name.style.width='max-content';w=name.getBoundingClientRect().width;name.style.width='';name.style.setProperty('font-size',Math.min(a*innerWidth*(innerWidth<861?.89:.945)/Math.max(1,w),innerHeight*(innerHeight>innerWidth?.3:.44))+'px','important');}
  if(PLAN){name.setAttribute('data-raw','');name.textContent=PLAN.names;fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);}
  function size(){fit();var r=stage.getBoundingClientRect();W=Math.round(r.width);H=Math.round(r.height);dpr=Math.min(window.devicePixelRatio||1,W<861?2:1.75)*scale;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);breath.width=breath.height=Math.round(112*Math.min(2,window.devicePixelRatio||1));var sk=weak?.6:Math.min(2,window.devicePixelRatio||1);stars.width=Math.round(W*sk);stars.height=Math.round(H*sk);plan();dirty=true;wake();}
  function run(t){
    raf=0;var dt=last?Math.min(.1,(t-last)/1000):.016,real=last?t-last:0;last=t;if(!G||!G.ok)return;
    goal=where();var k=calm?1:1-Math.exp(-dt*7);pos+=(goal-pos)*k;if(Math.abs(goal-pos)<.0004)pos=goal;
    turn+=(turnTo-turn)*(calm?1:1-Math.exp(-dt*9));if(Math.abs(turnTo-turn)<.02)turn=turnTo;if(!held&&(goal<1.5||goal>2.4)&&turnTo){turnTo*=.94;if(Math.abs(turnTo)<.2)turnTo=0;tilt*=.94;}
    /* the camera leans towards the route you chose instead of jumping there */
    if(keys[2]){if(az==null)az=keys[2].a;var want=near(az,SIDE[route]);az+=(want-az)*(calm?1:1-Math.exp(-dt*3.2));if(Math.abs(want-az)<.05)az=want;keys[2].a=az;}
    if(keys[3]){var nw=nightOf().a;if(naz==null)naz=nw;nw=near(naz,nw);naz+=(nw-naz)*(calm?1:1-Math.exp(-dt*2.6));if(Math.abs(nw-naz)<.05)naz=nw;keys[3].a=naz;}
    if(fine>=0&&fine<1){fine=Math.min(1,fine+dt/1.6);G.fineOn(fine);dirty=true;}
    if(rise<1)rise=Math.min(1,rise+(calm?1:dt/1.5));
    if(!asked2&&goal>FIRST-.6&&!weak){asked2=true;EnkStand.load(base).catch(function(){});}   /* the camps come with the first steps, not before */
    var F=here0?hereFrame(dt):frame(),li=G.draw(F);paintSky(F,li);listen(F,dt);if(here0){paintHere(F);if(going&&!here0.busy)dirty=true;going=here0.busy;if(dirty||here0.busy){dirty=false;raf=requestAnimationFrame(run);}else if(drift&&performance.now()-touched<25000)setTimeout(function(){if(!raf&&seen)raf=requestAnimationFrame(run);},40);return;}under();paintTop(F);paintHud(F);paintMarks(F);shade.style.opacity=(tall?step(.35,1,F.p):step(.2,1,F.p)*(1-.35*step(.6,1,Math.abs(((F.p+.5)%1)-.5)*2))).toFixed(3);root.style.setProperty('--dark',(1-step(-6,10,F.sun.h)).toFixed(2));
    /* a machine that cannot keep up gets a lighter picture, then a still one */
    if(real>0){slow=slow*.85+real*.15;if(slow>46&&scale>.4){scale*=.8;slow=20;size();}else if(slow>90)drift=false;}
    var moving=pos!==goal||turn!==turnTo||rise<1||Math.abs(near(az,SIDE[route])-az)>.05||Math.abs(near(naz,nightOf().a)-naz)>.05||held;
    if(going&&!moving)dirty=true;going=moving;
    if(moving||dirty){dirty=false;raf=requestAnimationFrame(run);}
    else if(drift&&F.cloud>.05&&seen&&performance.now()-touched<25000)setTimeout(function(){if(!raf&&seen)raf=requestAnimationFrame(run);},33);
  }
  /* ── the night you choose ── */
  var nightMemo=null;
  function nightOf(){                                                                               /* the hour when the moon stands well above the mountain, or the darkest one */
    if(nightMemo&&nightMemo.day===topDay&&nightMemo.tall===tall)return nightMemo;var best=null,h,ds,x;
    for(h=19;h<=30;h+=.1){ds=when(topDay-DAY,h);if(K.sunAt(ds).h>-10.5)continue;var m=K2.moon(ds),c=Math.abs(m.h-(tall?14:11.5));if(m.h>6&&m.lit>.12&&(!best||c<best.c))best={c:c,hour:h,a:(m.az+180-(tall?0:5)+360)%360};}
    if(best&&best.c>13)best=null;
    /* no moon: the heart of the Milky Way above the summit, or the southern arm of it when the heart is not up */
    if(!best)[[266.4,-29,17],[161,-59.7,20]].some(function(q){var o=null;for(h=19.6;h<=29.4;h+=.1){ds=when(topDay-DAY,h);if(K.sunAt(ds).h>-16)continue;x=K2.horizon(K2.unit(q[0],q[1]),K2.lst(K2.days(ds)));var al=Math.asin(x[1])/R,c=Math.abs(al-q[2]);if(!o||c<o.c)o={c:c,hour:h,a:(Math.atan2(x[0],-x[2])/R+540)%360};}if(o&&o.c<7){best=o;best.stars=true;return true;}return false;});
    return nightMemo={day:topDay,tall:tall,hour:best?best.hour:26.5,a:best?best.a:4,moon:best&&!best.stars};
  }
  var dateI=$('.ki-date'),nOut=$('.ki-night-out'),nAsk=$('.ki-night-ask');
  function days(){steps.forEach(function(s){var e=s.el.querySelector('.ki-day');if(e)e.textContent=s.kind==='top'?said2(topDay,{weekday:'long'})+', '+hhmm(rises):said2(topDay+s.off*DAY,{weekday:'long'});});paintNight();}
  function clock2(h){return hhmm(h);}
  function paintNight(){
    if(!data)return;dateI.value=iso(topDay);var up=[],h;for(h=24;h<24+rises;h+=1/6)if(K2.moon(when(topDay-DAY,h)).h>0)up.push(h);
    var lit=K2.moon(when(topDay,2)).lit,all=up.length>rises*6-2,say,b=[],m=new Date(topDay).getUTCMonth()+1,dd=new Date(topDay).getUTCDate();
    if(lit>.93)say=es?'Luna llena. Quizá no necesites el frontal, y el hielo se verá azul.':'A full moon. You may not need your headlamp, and the ice will be blue.';
    else if(lit>.45)say=es?'Una luna grande, para una parte de la noche.':'A bright moon, for part of the night.';
    else if(lit>.06)say=es?'Una luna fina, que tiene su propio horario.':'A thin moon, and it keeps its own hours.';
    else say=es?'Sin luna. Más estrellas de las que has visto nunca, y una fila de lucecitas.':'No moon. More stars than you have ever seen, and a line of small lamps.';
    if(lit>.06)say+=' '+(!up.length?(es?'Se habrá ido antes de que empieces.':'It has gone before you start.'):all?(es?'Sube contigo hasta arriba.':'It goes with you all the way to the top.'):up[0]<24.2?(es?'Se pone a las '+clock2(up[up.length-1])+'.':'It sets at '+clock2(up[up.length-1])+'.'):(es?'Sale a las '+clock2(up[0])+'.':'It rises at '+clock2(up[0])+'.'));
    if(PLAN&&es)say=say.replace('Quizá no necesites','Quizá no necesitéis').replace('de las que has visto','de las que habéis visto').replace('antes de que empieces','antes de que empecéis').replace('Sube contigo','Sube con vosotros');
    b.push(el('p','ki-night-day',said2(topDay,{weekday:'long',year:'numeric'})));var dl=el('dl');facts(dl,[[es?'Sale el sol':'Sunrise',hhmm(rises)],[es?'Luna':'Moon',Math.round(lit*100)+'%']]);b.push(dl,el('p','',say));
    var loose=!PLAN||PLAN.open,wet=loose&&(m===3&&dd>14)||m===4||m===5,short=loose&&(m===11||(m===10&&dd>24));if(wet)b.push(el('p','ki-far',es?'Es la época de las lluvias largas. Antes, hablaríamos.':'This is the season of the long rains. We would talk first.'));else if(short)b.push(el('p','ki-far',es?'Son las lluvias cortas. Muchas veces bien, a veces mojado.':'The short rains. Often fine, sometimes wet.'));
    nOut.textContent='';b.forEach(function(x){nOut.append(x);});
    var wn=$('.ki-walknight');if(wn)wn.href='summit-night.html?route='+route+'&top='+iso(topDay);var own=$('.ki-own');if(own)own.href='climb.html#'+route+'/'+iso(topDay)+'/';
    var r=byslug(route).name,when0=said2(topDay,{year:'numeric'});nAsk.setAttribute('data-talk-topic',es?'Estamos pensando en el Kilimanjaro, por la ruta '+r+', para llegar arriba el '+when0+'. Somos':'We are thinking of Kilimanjaro by the '+r+' route, reaching the top on '+when0+'. We are');
  }
  function setDay(t,byHand){topDay=t;hours0();nightMemo=null;if(steps.length)days();plan();dirty=true;wake();if(byHand){var u=new URL(location.href);u.searchParams.set('top',iso(t));history.replaceState(null,'',u.pathname+u.search+u.hash);try{sessionStorage.setItem('enkiama.kilimanjaro.top',iso(t));}catch(e){}}}
  var today0=noon0(new Date()),first=today0+DAY,lastDay=today0+1200*DAY;dateI.min=iso(first);dateI.max=iso(lastDay);
  function readDay(v){if(!/^\d{4}-\d\d-\d\d$/.test(v||''))return 0;var t=Date.parse(v+'T00:00:00Z');return t>=first&&t<=lastDay?t:0;}
  dateI.addEventListener('change',function(){var t=readDay(dateI.value);if(t)setDay(t,true);else dateI.value=iso(topDay);});
  $('.ki-full').addEventListener('click',function(){setDay(nextMoon(Math.max(topDay+20*DAY,first),true),true);});
  $('.ki-dark').addEventListener('click',function(){var l=K2.moon(when(topDay,2)).lit;setDay(nextMoon(Math.max(topDay+(l<.05?20:1)*DAY,first),false),true);});
  if(PLAN){topDay=PLAN.top;hours0();}else (function(){var v=readDay(new URLSearchParams(location.search).get('top'));if(!v){try{v=readDay(sessionStorage.getItem('enkiama.kilimanjaro.top'));}catch(e){}}topDay=v||nextMoon(today0+50*DAY,true);hours0();})();

  /* ── standing there ── */
  var NAMES=[['Uhuru Peak',[0,5.86*E,0]],['Mawenzi',[11.25,5.1*E,2.05]],['Shira Plateau',[-11.8,3.7*E,-4.6]],['Moshi',[-1.4,.95*E,27.4]]],hName=here.querySelector('.ki-here-name'),hSay=here.querySelector('.ki-here-say'),hRange=here.querySelector('input'),hClock=here.querySelector('.ki-here-clock'),hMarks=here.querySelector('.ki-here-marks'),hPhone=here.querySelector('.ki-phone'),back=here.querySelector('.ki-back');
  function blink(f){if(calm){f();return;}lid.classList.add('on');setTimeout(function(){f();setTimeout(function(){lid.classList.remove('on');},60);},380);}
  function stand(i,from){
    if(!G||!G.ok||here0)return;var s=steps[i],p=G.on(L,s.s),y=G.foot(p[0],p[2]),N=climbOf(route),top0=s.kind==='top',name=top0?'Uhuru Peak':N.nights[s.i][0];
    var az=top0?100*R:Math.atan2(-p[0],p[2]);
    blink(function(){
      G.plants([],null);var it=EnkStand.around({x:p[0],z:p[2],m:s.alt,look:az,foot:G.foot,E:E,camp:!top0,sign:top0?(tall?[.05,.12,8.4]:[.27,.55,5.6]):null,few:weak||small});Promise.all([EnkStand.load(base),top0?EnkStand.sign(base,['UHURU PEAK',es?'5.895 m':'5,895 m',PLAN?PLAN.names:es?'Lo más alto de África':'The top of Africa']):null]).then(function(q){var A=q[0];if(q[1])G.sign(q[1]);if(here0&&here0.i===i){G.plants(it,A);dirty=true;wake();}}).catch(function(){});
      var pts=NAMES.map(function(n){return n.concat('');});steps.forEach(function(q,j){if(q.kind==='night'&&j!==i&&N.nights[q.i][0]!==name&&(j===i-1||j===i+1||(steps[i+1]&&steps[i+1].kind==='top'&&j===i+2))){var c=G.on(L,q.s);pts.push([N.nights[q.i][0],[c[0],G.foot(c[0],c[2])+.004,c[2]],j<i?'you slept here':'where you go next']);}});
      if(top0)pts=pts.filter(function(q){return q[0]!=='Uhuru Peak';});
      here0={i:i,p:p,y:y,yaw:az,yawTo:az,el:top0?.02:.07,elTo:top0?.02:.07,top:top0,day:topDay+(top0?-1:s.off)*DAY,from:from,pts:pts,busy:true,alt:s.alt};
      hRange.min=top0?28.2:17.2;hRange.max=top0?32:31.5;hRange.value=top0?24+dawn+.05:dusk+.05;hName.textContent=name;hSay.textContent=num(s.alt)+' m';hMarks.textContent='';here0.el0=pts.map(function(q){var e=el('span','',q[0]),d=Math.hypot(q[1][0]-p[0],q[1][2]-p[2]);e.append(el('small','',(d<10?d.toFixed(1):Math.round(d))+' km'));if(q[2])e.append(el('small','',q[2]));hMarks.append(e);return e;});
      here0.cross=el('span','sky','The Southern Cross');here0.moon=el('span','sky','');hMarks.append(here0.cross,here0.moon);
      here.hidden=false;document.body.classList.add('ki-stand');back.focus({preventScroll:true});dirty=true;touched=performance.now();wake();
    });
  }
  function leave(){if(!here0)return;var f=here0.from;phone(false);blink(function(){here0=null;here.hidden=true;document.body.classList.remove('ki-stand');dirty=true;wake();if(f)f.focus({preventScroll:true});});}
  function hereFrame(dt){
    var q=here0,k=calm?1:1-Math.exp(-dt*(q.phone?14:9));q.yaw+=(q.yawTo-q.yaw)*k;q.el+=(q.elTo-q.el)*k;q.busy=Math.abs(q.yawTo-q.yaw)+Math.abs(q.elTo-q.el)>.0006;if(!q.busy){q.yaw=q.yawTo;q.el=q.elTo;}
    var hour=+hRange.value,d=when(q.day,hour),sun=K.sunAt(d),eye=[q.p[0],q.y+.0018*E,q.p[2]],c=Math.cos(q.el),lamp=q.top?0:1-step(-7,3,sun.h),a=q.yaw+.55;
    return {eye:eye,to:[eye[0]+Math.sin(q.yaw)*c,eye[1]+Math.sin(q.el)*E,eye[2]-Math.cos(q.yaw)*c],fov:tall?72:clamp(56*(1.7/(W/H)),46,66),real:true,sun:sun,moon:K2.moon(d),date:d,hour:hour,haze:.012,cloud:q.alt>3300?.52:.12,rise:1,dpr:dpr,lines:[],lamp:[eye[0]+Math.sin(a)*.013,q.y+.001*E,eye[2]-Math.cos(a)*.013],lampOn:lamp,alt:q.alt,p:FIRST,t:drift?(performance.now()-t0)/1000*.022:0};
  }
  function tag(e,w){var ok=w&&w.x>.03&&w.x<.97&&w.y>.09&&w.y<.80;e.style.opacity=ok?1:0;if(w)e.style.transform='translate('+(w.x*W).toFixed(1)+'px,'+(w.y*H).toFixed(1)+'px) translate(-50%,-118%)';}
  function dirAt(v){var y=v[1]*E,M=G.M,w=M[3]*v[0]+M[7]*y+M[11]*v[2];return w<=0?null:{x:(M[0]*v[0]+M[4]*y+M[8]*v[2])/w*.5+.5,y:.5-(M[1]*v[0]+M[5]*y+M[9]*v[2])/w*.5};}
  function clearTo(v){for(var i=1;i<30;i++){var t=.02*Math.pow(1.24,i);if(t>30)break;if(G.at(here0.p[0]+v[0]*t,here0.p[2]+v[2]*t)>here0.y+.002*E+v[1]*t*E)return false;}return true;}
  function paintHere(F){
    hClock.textContent=hhmm(F.hour);hRange.style.setProperty('--p',((hRange.value-hRange.min)/(hRange.max-hRange.min)*100)+'%');hRange.setAttribute('aria-valuetext',hhmm(F.hour));
    var used=[];here0.pts.forEach(function(q,i){var w=G.where(q[1],F.eye);if(w&&w.hid)w=null;if(w)used.forEach(function(u){if(Math.abs(u.x-w.x)*W<120&&Math.abs(u.y-w.y)*H<52)w.y=u.y-56/H;});if(w)used.push(w);tag(here0.el0[i],w);});
    var night=F.sun.h<-11,t=K2.lst(K2.days(F.date)),x=K2.horizon(K2.unit(187.6,-59.9),t);tag(here0.cross,night&&x[1]>.1&&clearTo(x)?dirAt(x):null);
    var m=F.moon,a=m.az*R,h=m.h*R,v=[Math.sin(a)*Math.cos(h),Math.sin(h),-Math.cos(a)*Math.cos(h)];here0.moon.textContent=es?'La luna, al '+Math.round(m.lit*100)+'%':'The moon, '+Math.round(m.lit*100)+'%';var mw=m.h>3&&F.sun.h<-3&&clearTo(v)?dirAt(v):null;if(mw)mw.y-=.03;tag(here0.moon,mw);
  }
  var hh=null;here.addEventListener('pointerdown',function(e){if(e.target.closest('button,input,a'))return;hh={x:e.clientX,y:e.clientY,a:here0.yawTo,b:here0.elTo};try{here.setPointerCapture(e.pointerId);}catch(x){}here.classList.add('held');});
  here.addEventListener('pointermove',function(e){if(!hh||!here0)return;var s=(tall?72:56)*R/H;here0.yawTo=hh.a-(e.clientX-hh.x)*s;here0.elTo=clamp(hh.b+(e.clientY-hh.y)*s,-.75,1.35);if(here0.phone){here0.off=here0.yawTo-here0.raw;}dirty=true;wake();});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){here.addEventListener(n,function(){hh=null;here.classList.remove('held');});});
  here.addEventListener('wheel',function(e){e.preventDefault();if(!here0)return;here0.yawTo+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*.0016;dirty=true;wake();},{passive:false});
  function lookBy(a,b){if(!here0)return;here0.yawTo+=a;here0.elTo=clamp(here0.elTo+b,-.75,1.35);if(here0.phone)here0.off+=a;dirty=true;wake();}
  here.querySelectorAll('[data-look]').forEach(function(b){b.addEventListener('click',function(){lookBy(+b.dataset.look,0);});});
  document.addEventListener('keydown',function(e){if(!here0)return;if(e.key==='Escape'){e.preventDefault();leave();return;}if(e.key==='Tab'){var f=[].slice.call(here.querySelectorAll('button,input')).filter(function(x){return x.offsetParent;}),a=document.activeElement;if(e.shiftKey&&a===f[0]){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus();}return;}if(document.activeElement===hRange)return;var m={ArrowLeft:[-.22,0],ArrowRight:[.22,0],ArrowUp:[0,.16],ArrowDown:[0,-.16]}[e.key];if(m){e.preventDefault();lookBy(m[0],m[1]);}});
  hRange.addEventListener('input',function(){dirty=true;wake();});back.addEventListener('click',leave);
  /* the phone as a window: it turns with you */
  function turned(e){if(!here0||e.alpha==null)return;var a=e.alpha*R,b=e.beta*R,c=e.gamma*R,o=((screen.orientation&&screen.orientation.angle)||window.orientation||0)*R,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cc=Math.cos(c),sc=Math.sin(c);
    var fx=-(ca*sc+sa*sb*cc),fy=-(sa*sc-ca*sb*cc),fz=-(cb*cc),yaw=Math.atan2(fx,fy);if(here0.raw==null){here0.off=here0.yawTo-yaw;here0.raw=yaw;}while(yaw-here0.raw>Math.PI)yaw-=2*Math.PI;while(yaw-here0.raw<-Math.PI)yaw+=2*Math.PI;here0.raw=yaw;here0.phone=true;if(!hh){here0.yawTo=yaw+here0.off;here0.elTo=clamp(Math.asin(clamp(fz,-1,1)),-.75,1.35);}dirty=true;touched=performance.now();wake();}
  function phone(on){removeEventListener('deviceorientation',turned);hPhone.setAttribute('aria-pressed',String(!!on));if(here0){here0.phone=false;here0.raw=null;}if(on)addEventListener('deviceorientation',turned);}
  if(!('DeviceOrientationEvent' in window)||!matchMedia('(pointer:coarse)').matches)hPhone.hidden=true;
  hPhone.addEventListener('click',function(){if(hPhone.getAttribute('aria-pressed')==='true'){phone(false);return;}var D=window.DeviceOrientationEvent;if(D.requestPermission)D.requestPermission().then(function(r){if(r==='granted')phone(true);}).catch(function(){});else phone(true);});

  /* ── sound, only when asked ── */
  var snd=null,ear=[].slice.call(document.querySelectorAll('.ki-ear')),lastS=null,walk=0;
  function hear(on){if(on&&!snd)snd=EnkSound.make();if(!snd)return;snd[on?'start':'stop']();ear.forEach(function(b){b.setAttribute('aria-pressed',String(on));});if(on)wake();}
  if(!window.EnkSound||!(window.AudioContext||window.webkitAudioContext))ear.forEach(function(b){b.hidden=true;});
  ear.forEach(function(b){b.addEventListener('click',function(){hear(b.getAttribute('aria-pressed')!=='true');});});
  document.addEventListener('visibilitychange',function(){if(document.hidden&&snd&&snd.state.on)hear(false);});
  function listen(F,dt){if(!snd||!snd.state.on)return;var mv=F.s!=null&&lastS!=null&&Math.abs(F.s-lastS)>.0008&&!here0;lastS=F.s;walk=mv?1:Math.max(0,walk-dt*1.4);snd.set({h:F.alt!=null?F.alt:2600,walk:walk,hour:((F.hour%24)+24)%24});clearTimeout(listen.t);listen.t=setTimeout(function(){walk=0;if(snd)snd.set({walk:0});},500);}

  var touched=performance.now();['scroll','pointermove','pointerdown','keydown'].forEach(function(n){addEventListener(n,function(){var was=performance.now()-touched>25000;touched=performance.now();if(was)wake();},{passive:true});});   /* nobody there: the cloud rests too */
  var held=false,hx=0,hy=0,h0=0,h1=0;
  routesE.addEventListener('pointerdown',function(e){if(e.target.closest('a,button,.ki-side')&&!e.target.closest('.ki-turn'))return;held=true;hx=e.clientX;hy=e.clientY;h0=turnTo;h1=tilt;routesE.classList.add('held');try{routesE.setPointerCapture(e.pointerId);}catch(x){}wake();});
  routesE.addEventListener('pointermove',function(e){if(!held)return;turnTo=h0-(e.clientX-hx)*.28;if(e.pointerType==='mouse')tilt=clamp(h1+(e.clientY-hy)*.12,-30,38);dirty=true;wake();});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){routesE.addEventListener(n,function(){held=false;routesE.classList.remove('held');});});
  root.querySelectorAll('.ki-turn button').forEach(function(b){b.addEventListener('click',function(){turnTo+=+b.value;wake();});});
  hours.addEventListener('input',function(){free=true;hourNow=+hours.value;dirty=true;wake();});
  $('.ki-now-b').addEventListener('click',function(){free=false;hourNow=null;dirty=true;wake();});
  addEventListener('scroll',wake,{passive:true});addEventListener('resize',function(){size();});
  setInterval(function(){if(hourNow==null&&seen&&pos<1){dirty=true;wake();}},30000);
  new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(!seen&&snd&&snd.state.on)hear(false);inside();wake();}).observe(root);
  function inside(){var r=root.getBoundingClientRect();document.body.classList.toggle('ki-in',r.top<90&&r.bottom>90);document.body.classList.toggle('ki-out',r.bottom<innerHeight*.72);}addEventListener('scroll',inside,{passive:true});inside();

  /* ── begin ── */
  function get(u){return fetch(base+u).then(function(r){if(!r.ok)throw new Error(u);return r.json();});}
  function land(){if(!location.hash)return;var t=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t)t.scrollIntoView({behavior:'instant',block:'start'});}
  var asked=PLAN?PLAN.route:new URLSearchParams(location.search).get('route');if(!asked){try{asked=sessionStorage.getItem('enkiama.kilimanjaro.route');}catch(e){}}
  var words=Promise.all([get('data/kilimanjaro-routes.json'),get('data/kilimanjaro-nights'+(PLAN&&es?'.es':'')+'.json')]).then(function(x){data=x[0];nights=x[1];choose(byslug(asked)?asked:'lemosho');land();document.dispatchEvent(new CustomEvent('kili:routes',{detail:data}));});
  words.catch(function(){pick.innerHTML='';pick.append(el('p','','Route catalogue could not be loaded.'));});
  function still(){if(!root.classList.contains('ki-still-on')){var no=el('p','ki-no3d',es?'Tu dispositivo no admite la vista en 3D. Las rutas, las noches y los campamentos están todos aquí.':'Your device does not support the 3D view. The routes, the nights and the camps are all here.');no.setAttribute('role','note');no.setAttribute('data-raw','');$('.ki-line').after(no);}root.classList.add('ki-still-on');function f(){var k=clamp(scrollY/Math.max(1,innerHeight)*1.5,0,1);name.style.opacity=1-k;shade.style.opacity=k;}addEventListener('scroll',f,{passive:true});f();}
  try{
    small=innerWidth<861||(navigator.deviceMemory&&navigator.deviceMemory<=4);
    /* no graphics card: fewer points, a smaller picture, and the cloud stands still */
    weak=(function(){var c=document.createElement('canvas').getContext('webgl2');if(!c)return true;var i=c.getExtension('WEBGL_debug_renderer_info'),n=i?String(c.getParameter(i.UNMASKED_RENDERER_WEBGL)):'';var x=c.getExtension('WEBGL_lose_context');if(x)x.loseContext();return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(n);})();
    if(weak){small=true;drift=false;scale=.6;}
    G=new K.Ground(cv,{small:small,weak:weak,cloud:weak?.3:small?.42:.5,steps:weak?14:small?26:42});G.L={};
    cv.addEventListener('webglcontextlost',function(e){e.preventDefault();G.ok=false;still();});
    size();
    Promise.all([G.load(base+'assets/kilimanjaro/'+(small?'ground-s':'ground')+'.webp'),get('data/kilimanjaro-lines.json'),words]).then(function(x){
      ORDER.forEach(function(s){G.L[s]=G.line(s,x[1].routes[s]);});G.ok=true;L=G.L[route];paintClimb();root.classList.add('ki-real');get('data/stars.json').then(function(d){K2.load(d);dirty=true;wake();}).catch(function(){});land();pos=where();wake();
      /* the fine ground follows, once the mountain is already there */
      var save=navigator.connection&&navigator.connection.saveData;if(!weak&&!save)setTimeout(function(){G.fine(base+'assets/kilimanjaro/ground-fine.webp',small).then(function(){fine=calm?1:0;G.fineOn(fine);dirty=true;wake();}).catch(function(){});},900);
    }).catch(function(e){if(window.console)console.warn(e);still();});
  }catch(e){G=null;still();}
  }
  window.EnkKiliBegin=begin;
  var here=document.querySelector('.ki');if(here&&!here.hasAttribute('data-wait'))begin(null);
})();
