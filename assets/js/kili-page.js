/* The Kilimanjaro page: you scroll, and you climb. The ground, the trails and the sun are real (kili-ground.js); this file only walks. */
(function(){
  'use strict';
  var root=document.querySelector('.ki');if(!root||!window.EnkGround)return;
  var K=window.EnkGround,mix=K.mix,clamp=K.clamp,step=K.step,E=K.E,R=Math.PI/180,es=document.documentElement.lang==='es',base=es?'../':'';
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=function(s){return root.querySelector(s);};
  var stage=$('.ki-stage'),cv=$('.ki-ground'),sky=$('.ki-sky'),stars=$('.ki-stars'),glow=$('.ki-glow'),name=$('.ki-name'),top=$('.ki-top'),sayE=$('.ki-say'),routesE=$('.ki-routes'),climb=$('.ki-climb'),shade=$('.ki-shade'),hud=$('.ki-hud'),marks=$('.ki-marks'),clock=$('.ki-clock'),clockSay=$('.ki-clock-say'),hours=$('.ki-hours'),pick=$('.ki-pick'),card=$('.ki-card');
  var G=null,data=null,nights=null,route='lemosho',L=null,steps=[],keys=[],pos=0,goal=0,turn=0,turnTo=0,tilt=0,rise=0,seen=true,raf=0,last=0,t0=performance.now(),W=0,H=0,dpr=1,scale=1,slow=0,az=null,hourNow=null,free=false,dirty=true,drift=!calm,tall=false;
  var ORDER=['lemosho','northern-circuit','machame','rongai','marangu','shira','umbwe'];
  /* from where each route is best seen, as a bearing */
  var SIDE={'lemosho':238,'northern-circuit':292,'machame':214,'rongai':62,'marangu':132,'shira':262,'umbwe':198};

  function num(v){return Math.round(v).toLocaleString('en-GB');}
  function air(h){return Math.exp(6.63268-.1112*h/1000-.00149*h*h/1e6)/760;}                 /* John West's model atmosphere, 1996 */
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function local(d){return ((d.getUTCHours()+3+d.getUTCMinutes()/60+d.getUTCSeconds()/3600)%24);}
  function at(h){var d=new Date(),b=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate());return new Date(b+(h-3)*36e5);}
  function hhmm(h){h=((h%24)+24)%24;var m=Math.floor(h*60+.01);return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);}
  var dawn=6.2;for(var q=5;q<8;q+=1/60)if(K.sunAt(at(q)).h>1.4){dawn=q;break;}
  var dusk=18.3;for(q=17.4;q<19.4;q+=1/60)if(K.sunAt(at(q)).h<3.6){dusk=q;break;}                  /* you reach camp in the last good light */

  /* ── words ── */
  function byslug(s){return data&&data.routes.find(function(r){return r.slug===s;});}
  function climbOf(s){return nights.routes.find(function(r){return r.slug===s;});}
  function facts(dl,list){dl.textContent='';list.forEach(function(f){var d=el('div',f[2]?'far':'');d.append(el('dt','',f[0]),el('dd','',f[1]));dl.append(d);});}
  function paintPick(){
    pick.textContent='';ORDER.forEach(function(s){var r=byslug(s),b=el('button','km-route');b.type='button';b.dataset.slug=s;b.setAttribute('aria-pressed',String(s===route));b.append(el('span','ki-pn',r.name),el('span','ki-pd',r.recommended_days+' days'));b.addEventListener('click',function(){choose(s,true);});pick.append(b);});
  }
  function paintCard(){
    var r=byslug(route),A;card.textContent='';card.id='kmRoutePanel';
    var dl=el('dl');facts(dl,[['Days',String(r.recommended_days)],['Overnight',r.overnight],['People on the trail',r.crowds]]);
    var g=el('div','ki-gives');[['What it gives',r.gives],['What it takes',r.takes]].forEach(function(x){var d=el('div');d.append(el('h4','',x[0]),el('p','',x[1]));g.append(d);});
    var go=el('p','ki-go');A=el('a','ki-walk','Walk it');A.href='#altitude';A.addEventListener('click',function(e){e.preventDefault();climb.firstElementChild.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});});
    var B=el('a','',"Read the whole route");B.href='kilimanjaro-route.html?route='+route;go.append(A,B);
    card.append(el('h3','',r.name));if(r.stance==='preferred')card.append(el('p','ki-first','We would start here.'));card.append(dl,g,go);
  }
  function stepCard(kind,k){
    var N=climbOf(route),a=el('article','ki-step');a.dataset.kind=kind;var b=el('div','ki-words');a.append(b);
    if(kind==='night'){
      var n=N.nights[k],up=k?n[1]-N.nights[k-1][1]:null,from=Math.max(k?N.nights[k-1][1]:0,nights.advice.above),far=n[1]>nights.advice.above&&n[1]-from>nights.advice.step+nights.advice.rounding;
      b.append(el('p','ki-when','Night '+(k+1)+' of '+N.nights.length),el('h3','',n[0]),el('p','ki-alt',num(n[1])+' m'),el('p','ki-text',n[2]));
      var dl=el('dl');facts(dl,[up===null?['Before this','a hotel bed']:up<0?['Down from last night',num(-up)+' m']:['Up from last night',num(up)+' m',far]]);b.append(dl);
      if(far)b.append(el('p','ki-far','More than doctors advise for one night. We say so, and we plan around it.'));
    }else if(kind==='top'){b.append(el('p','ki-when','The night nobody sleeps'),el('h3','','Uhuru Peak'),el('p','ki-alt','5,895 m'),el('p','ki-text','You walked here in the dark, slowly, behind somebody’s boots. Then the sky goes orange behind Mawenzi, and nobody says anything for a while.'));}
    else{b.append(el('p','ki-when','The last morning'),el('h3','',N.end[0]),el('p','ki-alt',num(N.end[1])+' m'),el('p','ki-text','The crew sings. They have learned your name by now. Then a hot shower, which you will describe to people for years.'));}
    return a;
  }
  function paintClimb(){
    var N=climbOf(route),hi=0;climb.textContent='';steps=[];
    N.nights.forEach(function(n,i){if(L){if(L.camps[i]<L.top)hi=i;}else if(n[1]>N.nights[hi][1])hi=i;});
    N.nights.forEach(function(n,i){steps.push({kind:'night',i:i,s:L?L.camps[i]:0,alt:n[1]});if(i===hi)steps.push({kind:'top',s:L?L.top:0,alt:5895});});
    steps.push({kind:'gate',s:L?L.long:0,alt:N.end[1]});
    steps.forEach(function(st){st.el=stepCard(st.kind,st.i);climb.append(st.el);});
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
    stop(sayE);stop(routesE);steps.forEach(function(s){stop(s.el);});
    for(var i=1;i<a.length;i++){if(y<a[i])return i-1+clamp((y-b[i-1])/Math.max(1,a[i]-b[i-1]),0,1);if(y<=b[i])return i;}return a.length-1;
  }

  /* ── one picture ── */
  function within(h){var x=K.sunAt(at(h)).h;return x>14?h:h<12?9:16.2;}                          /* after dark the map would be black: there we lend it an afternoon */
  function hold(k,a,b){return step(a,b,k);}
  function frame(){
    var p=clamp(pos,0,keys.length-1),i=Math.max(0,Math.min(keys.length-2,Math.ceil(p)-1)),k=p-i,A=keys[i],B=keys[i+1],e=k*k*(3-2*k);
    var F={fov:mix(A.f,B.f,e),dpr:dpr,rise:rise,t:drift?(performance.now()-t0)/1000*.022:0};
    var t=[mix(A.t[0],B.t[0],e),mix(A.t[1],B.t[1],e),mix(A.t[2],B.t[2],e)],a=mix(A.a,near(A.a,B.a),e),el2=mix(A.e,B.e,e),d=mix(A.d,B.d,e),s=null,hour=hourNow==null?local(new Date()):hourNow,alt=null,lamp=0;
    if(i>=2){
      var sa=i===2?0:steps[i-3].s,st=steps[i-2],sb=st.s,go;
      if(st.kind==='top'){go=hold(k,.14,.96);hour=k<.14?mix(dusk,24,k/.14):mix(24,24+dawn+.1,(k-.14)/.86);}
      else if(i>2&&steps[i-3].kind==='top'){go=hold(k,.06,.84);hour=k<.84?mix(dawn+.1,16.6,k/.84):mix(16.6,st.kind==='gate'?17:dusk,(k-.84)/.16);}
      else if(i===2){go=hold(k,.45,.95);var h0=within(hour);hour=k<.45?mix(h0,8,hold(k,.1,.45)):mix(8,dusk,(k-.45)/.55);}
      else{go=hold(k,.28,.90);hour=k<.30?mix(dusk,24+6.7,k/.30):k<.84?mix(30.7,40.5,(k-.30)/.54):mix(40.5,st.kind==='gate'?41.2:24+dusk,(k-.84)/.16);}
      s=mix(sa,sb,go);var w=G.on(L,s);alt=w[1]/E*1000;
      /* between two camps the eye goes with the feet */
      if(i>2&&!A.top&&!B.top){var mx=1-Math.pow(Math.abs(e*2-1),2);t=[mix(t[0],w[0]*.97,mx*.8),mix(t[1],w[1]+.35,mx*.8),mix(t[2],w[2]*.97,mx*.8)];}
      F.dots=[];steps.forEach(function(q){if(q.kind==='night'&&q.s!=null){var c=G.on(L,q.s);F.dots.push([c[0],c[1],c[2],1]);}});F.dots.push([w[0],w[1],w[2],2]);
      var c=K.sunAt(at(hour)).h;lamp=1-step(-6,7,c);F.glow=mix(.35,1,lamp);F.lamp=[w[0],w[1]+.05,w[2]];F.lampOn=lamp;
      var q0=i===2?1-step(.05,.5,k):0;                                                             /* the map lets go slowly */
      F.lines=q0>0?ORDER.filter(function(x){return x!==route;}).map(function(x){return {key:x,on:[1,.96,.86,.72*q0],wide:1.7};}):[];
      F.lines.push({key:route,on:[1,.82,.46,1],off:[1,mix(.97,.80,q0),mix(.88,.42,q0),mix(.42,1,q0)],upto:s,wide:mix(tall?1.5:1.9,tall?2.4:3,q0)});
      F.dotSize=mix(tall?20:24,tall?14:17,q0);
      F.cloud=mix(.18,.62,step(3.3,4.5,alt/1000))*step(2.05,2.9,p);F.haze=mix(.0024,.013,step(2.05,2.7,p));
    }else{
      var m=step(1.35,1.95,p);F.haze=mix(.012,.0024,m);F.cloud=mix(.58,0,step(1.05,1.7,p));
      if(m>0){hour=hourNow==null&&p>1.2?mix(hour,within(hour),m):hour;F.lines=ORDER.map(function(x){var o=x===route;return {key:x,on:[1,o?.80:.96,o?.42:.86,(o?1:.72)*m],wide:o?(tall?2.4:3):1.7};}).sort(function(x,y){return x.wide-y.wide;});F.dots=[];climbOf(route).nights.forEach(function(n,j){var c=G.on(L,L.camps[j]);F.dots.push([c[0],c[1],c[2],1]);});F.dotSize=(tall?14:17)*m;F.glow=0;}
    }
    F.sun=K.sunAt(at(hour));
    if(turn||tilt){a+=turn;el2=clamp(el2+tilt,3,80);}
    F.eye=sph(t,a,el2,d);var g=G.at(F.eye[0],F.eye[2])+.22;if(F.eye[1]<g)F.eye[1]=g;F.to=t;F.shift=[mix(A.x,B.x,e),mix(A.y,B.y,e)];
    F.alt=alt;F.hour=hour;F.p=p;F.s=s;return F;
  }

  /* ── painting ── */
  function rgb(c){return 'rgb('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+')';}
  var starH=0;
  function paintStars(){var g=stars.getContext('2d'),r=77,i;stars.width=W;stars.height=H;function rn(){r=r*16807%2147483647;return r/2147483647;}g.fillStyle='#fbf3e2';for(i=0;i<Math.round(W*H/2600);i++){g.globalAlpha=.15+.75*Math.pow(rn(),3);var z=.6+rn()*1.1;g.fillRect(rn()*W,rn()*H*.8,z,z);}starH=H;}
  var breath=$('.ki-breath'),bg=breath.getContext('2d'),dots=[],seed=5;(function(){function rn(){seed=seed*16807%2147483647;return seed/2147483647;}for(var i=0;i<100;i++){var r=Math.sqrt((i+.5)/100),a=i*2.39996;dots.push([r*Math.cos(a),r*Math.sin(a),rn()]);}dots.map(function(d){return d;}).sort(function(a,b){return a[2]-b[2];}).forEach(function(d,i){d[3]=i;});})();
  function paintHud(F){
    var on=F.p>2.55;hud.classList.toggle('on',on);if(!on||F.alt==null)return;
    var h=F.p>=2.99&&steps[Math.round(F.p)-3]&&Math.abs(F.p-Math.round(F.p))<.02?steps[Math.round(F.p)-3].alt:F.alt;h=Math.min(5895,h);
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
    var n=1-step(-11,-3.5,F.sun.h);stars.style.opacity=n.toFixed(3);
    var v=[Math.sin(F.sun.az*R)*Math.cos(F.sun.h*R),Math.sin(F.sun.h*R)+.0,-Math.cos(F.sun.az*R)*Math.cos(F.sun.h*R)],M=G.M,w=M[3]*v[0]+M[7]*v[1]+M[11]*v[2];
    if(w>0&&F.sun.h>-7){var x=(M[0]*v[0]+M[4]*v[1]+M[8]*v[2])/w*.5+.5,y=.5-(M[1]*v[0]+M[5]*v[1]+M[9]*v[2])/w*.5;var o=step(-7,1,F.sun.h);glow.style.opacity=o;glow.style.transform='translate('+(x*W).toFixed(0)+'px,'+(y*H).toFixed(0)+'px)';glow.style.setProperty('--c',F.sun.h>14?'255,250,235':'255,206,140');}else glow.style.opacity=0;
  }
  var said='';
  function paintTop(F){
    var o=1-step(.25,.85,F.p);name.style.opacity=o;name.style.transform='translateY('+(F.p*-7).toFixed(2)+'vh)';
    if(F.p<.9){var h=F.hour,s=K.sunAt(at(h)).h,w=hhmm(h),x=s<-7?'Night. The moon is ours. The rest was measured.':s<1?(h<12?'The first light finds the ice before it finds you.':'The sun has gone. The ice keeps it a little longer.'):s<14?(h<12?'Early. This is when it likes to be seen.':'Late light, and the shadows go down into the valleys.'):'Full day. By now it is often behind cloud, down there.';
      clock.textContent=w;if(x!==said){said=x;clockSay.textContent=x;}if(document.activeElement!==hours&&!free)hours.value=h;hours.style.setProperty('--p',(+hours.value/24*100)+'%');hours.setAttribute('aria-valuetext',w);}
  }

  /* words fade before they reach the bar at the top */
  function under(){[sayE.firstElementChild,routesE.firstElementChild].concat(steps.map(function(s){return s.el.firstElementChild;})).forEach(function(w){var t=w.getBoundingClientRect(),c=t.bottom<0||t.top>H?0:H<521?0:Math.max(0,84-t.top);if(c!==w._c){w._c=c;w.style.webkitMaskImage=w.style.maskImage=c?'linear-gradient(180deg,transparent '+c.toFixed(0)+'px,#000 '+(c+44).toFixed(0)+'px)':'';}});}

  /* ── the hand and the wheel ── */
  function wake(){if(!raf&&seen){last=0;raf=requestAnimationFrame(run);}}
  function size(){var r=stage.getBoundingClientRect();W=Math.round(r.width);H=Math.round(r.height);dpr=Math.min(window.devicePixelRatio||1,W<861?2:1.75)*scale;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);breath.width=breath.height=Math.round(112*Math.min(2,window.devicePixelRatio||1));paintStars();plan();dirty=true;wake();}
  function run(t){
    raf=0;var dt=last?Math.min(.1,(t-last)/1000):.016,real=last?t-last:0;last=t;if(!G||!G.ok)return;
    goal=where();var k=calm?1:1-Math.exp(-dt*7);pos+=(goal-pos)*k;if(Math.abs(goal-pos)<.0004)pos=goal;
    turn+=(turnTo-turn)*(calm?1:1-Math.exp(-dt*9));if(Math.abs(turnTo-turn)<.02)turn=turnTo;if(!held&&(goal<1.5||goal>2.5)&&turnTo){turnTo*=.94;if(Math.abs(turnTo)<.2)turnTo=0;tilt*=.94;}
    /* the camera leans towards the route you chose instead of jumping there */
    if(keys[2]){if(az==null)az=keys[2].a;var want=near(az,SIDE[route]);az+=(want-az)*(calm?1:1-Math.exp(-dt*3.2));if(Math.abs(want-az)<.05)az=want;keys[2].a=az;}
    if(rise<1)rise=Math.min(1,rise+(calm?1:dt/1.5));
    var F=frame(),li=G.draw(F);paintSky(F,li);under();paintTop(F);paintHud(F);paintMarks(F);shade.style.opacity=(tall?step(.35,1,F.p):step(.2,1,F.p)*(1-.35*step(.6,1,Math.abs(((F.p+.5)%1)-.5)*2))).toFixed(3);root.style.setProperty('--dark',(1-step(-6,10,F.sun.h)).toFixed(2));
    /* a machine that cannot keep up gets a lighter picture, then a still one */
    if(real>0){slow=slow*.85+real*.15;if(slow>46&&scale>.4){scale*=.8;slow=20;size();}else if(slow>90)drift=false;}
    var moving=pos!==goal||turn!==turnTo||rise<1||Math.abs(near(az,SIDE[route])-az)>.05||held;
    if(moving||dirty){dirty=false;raf=requestAnimationFrame(run);}
    else if(drift&&F.cloud>.05&&seen&&performance.now()-touched<25000)setTimeout(function(){if(!raf&&seen)raf=requestAnimationFrame(run);},33);
  }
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
  new IntersectionObserver(function(e){seen=e[0].isIntersecting;document.body.classList.toggle('ki-in',seen&&root.getBoundingClientRect().bottom>90);wake();}).observe(root);
  addEventListener('scroll',function(){document.body.classList.toggle('ki-in',root.getBoundingClientRect().bottom>90);},{passive:true});document.body.classList.add('ki-in');

  /* ── begin ── */
  function get(u){return fetch(base+u).then(function(r){if(!r.ok)throw new Error(u);return r.json();});}
  function land(){if(!location.hash)return;var t=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t)t.scrollIntoView({behavior:'instant',block:'start'});}
  var asked=new URLSearchParams(location.search).get('route');if(!asked){try{asked=sessionStorage.getItem('enkiama.kilimanjaro.route');}catch(e){}}
  var words=Promise.all([get('data/kilimanjaro-routes.json'),get('data/kilimanjaro-nights.json')]).then(function(x){data=x[0];nights=x[1];choose(byslug(asked)?asked:'lemosho');land();document.dispatchEvent(new CustomEvent('kili:routes',{detail:data}));});
  words.catch(function(){pick.innerHTML='';pick.append(el('p','','Route catalogue could not be loaded.'));});
  function still(){root.classList.add('ki-still-on');document.body.classList.add('ki-flat');}
  try{
    var small=innerWidth<861||(navigator.deviceMemory&&navigator.deviceMemory<=4);
    /* no graphics card: fewer points, a smaller picture, and the cloud stands still */
    var weak=(function(){var c=document.createElement('canvas').getContext('webgl2');if(!c)return true;var i=c.getExtension('WEBGL_debug_renderer_info'),n=i?String(c.getParameter(i.UNMASKED_RENDERER_WEBGL)):'';var x=c.getExtension('WEBGL_lose_context');if(x)x.loseContext();return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(n);})();
    if(weak){small=true;drift=false;scale=.6;}
    G=new K.Ground(cv,{small:small,weak:weak,cloud:weak?.3:small?.42:.5,steps:weak?14:small?26:42});G.L={};
    cv.addEventListener('webglcontextlost',function(e){e.preventDefault();G.ok=false;still();});
    size();
    Promise.all([G.load(base+'assets/kilimanjaro/'+(small?'ground-s':'ground')+'.webp'),get('data/kilimanjaro-lines.json'),words]).then(function(x){
      ORDER.forEach(function(s){G.L[s]=G.line(s,x[1].routes[s]);});G.ok=true;L=G.L[route];paintClimb();root.classList.add('ki-real');land();pos=where();wake();
    }).catch(function(e){if(window.console)console.warn(e);still();});
  }catch(e){G=null;still();}
})();
