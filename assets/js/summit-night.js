/* The summit night. Nine moments between the last camp and the top, each at its real place on the trail and its real hour, under the sky of the night you choose.
   You scroll and you walk; where the air is thinner, the same scroll takes you less far. The ground, sky, plants and sound are the ones of the Kilimanjaro page. */
(function(){
  'use strict';
  var root=document.querySelector('.sn');if(!root)return;
  var es=document.documentElement.lang==='es',base=es?'../':'',K=window.EnkGround,K2=window.EnkSky,$=function(q){return root.querySelector(q);},all=function(q){return [].slice.call(root.querySelectorAll(q));};
  /* no 3D here: the same night in nine pictures, with their date and their names, and a line that says why */
  function still(){
    if(root.classList.contains('sn-still'))return;root.classList.remove('sn-real','sn-down','sn-noted');root.classList.add('sn-still');
    var W0=all('.sn-words'),X=[40,54,52,53,52,68,76,66,60],say=document.createElement('p');say.className='sn-no3d';say.setAttribute('role','note');
    say.textContent=es?'Tu dispositivo no admite la vista en 3D, así que aquí tienes la noche en imágenes. En otro teléfono u ordenador puedes recorrerla.':'Your device does not support the 3D view, so here is the night in pictures. On another phone or computer you can walk it.';
    nameI.previousElementSibling.textContent=es?'¿Quién está aquí?':'Who is standing here?';W0[0].insertBefore(say,W0[0].querySelector('.sn-date-l'));
    W0.forEach(function(w,i){w.inert=false;w.removeAttribute('style');w.classList.remove('on');var m=new Image();m.className='sn-pict';m.alt='';m.decoding='async';if(i>1)m.loading='lazy';m.width=1400;m.height=840;m.sizes='(max-width:860px) 150vw, 100vw';m.dataset.n=i;m.style.objectPosition=X[i]+'% 50%';pict(m,i);w.prepend(m);});
    fetch(base+'data/kilimanjaro-nights.json').then(function(r){return r.json();}).then(function(d){var a=asked||route;N=d.routes.filter(function(r){return r.slug===a;})[0]||d.routes[0];route=N.slug;var hi=0;N.nights.forEach(function(n,i){if(n[1]>=N.nights[hi][1]&&n[1]>4400)hi=i;});camp=N.nights[hi];north=camp[0]!=='Barafu';told();if(north)[4,6].forEach(function(i){pict(W0[i].querySelector('.sn-pict'),i+'n');});asks();}).catch(function(){});
  }
  function pict(m,n){var u=base+'assets/images/night/'+n;m.srcset=u+'-s.webp 800w, '+u+'.webp 1400w';m.src=u+'.webp';}
  if(!K||!K2||!window.EnkStand){still();return;}
  var mix=K.mix,clamp=K.clamp,step=K.step,E=K.E,R=Math.PI/180,DAY=864e5,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var stage=$('.sn-stage'),track=$('.sn-track'),cv=$('.sn-ground'),stars=$('.sn-stars'),fx=$('.sn-fx'),sky=$('.sn-sky'),lid=$('.sn-lid'),words=all('.sn-words'),dateI=$('.sn-date'),out=$('.sn-moon'),hud=$('.sn-hud'),nameI=$('.sn-names');
  var G=null,L=null,N=null,route='lemosho',topDay=0,rises=6.5,W=0,H=0,dpr=1,scale=1,tall=false,small=false,weak=false,raf=0,last=0,slow=0,seen=true,dirty=true,ready=false,down=false,now=-1,sc=null,fine=-1,walked=0,yaw=0,yawTo=0,el=0,elTo=0,touched=performance.now(),atlas=null,people=null,play=false;
  /* how many screens each moment lasts */
  var LONG=[1.5,2,1.9,1.9,2,1.9,2,1.8,3.6];

  function when(day,h){return new Date(day+(h-3)*36e5);}
  function iso(t){return new Date(t).toISOString().slice(0,10);}
  function noon0(d){return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate());}
  function hhmm(h){h=((h%24)+24)%24;var m=Math.floor(h*60+.01);return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);}
  function num(v){v=String(Math.round(v));return v.length>3?v.slice(0,-3)+(es?'.':',')+v.slice(-3):v;}
  function said(t,o){return new Date(t).toLocaleDateString(es?'es-ES':'en-GB',Object.assign({timeZone:'UTC',day:'numeric',month:'long'},o||{}));}
  function air(h){return Math.exp(6.63268-.1112*h/1000-.00149*h*h/1e6)/760;}                 /* John West's model atmosphere, 1996 */
  function rnd(s){return function(){s=s*16807%2147483647;return s/2147483647;};}
  function good(t){var m=new Date(t).getUTCMonth()+1,d=new Date(t).getUTCDate();return m<=2||(m>=6&&m<=9)||(m===10&&d<16)||(m===12&&d>14);}
  function lit(t){return K2.moon(when(t,2)).lit;}
  function nextMoon(from,full){for(var t=from;t<from+400*DAY;t+=DAY)if(good(t)&&(full?lit(t)>.985&&lit(t+DAY)<=lit(t):lit(t)<.02&&lit(t+DAY)>=lit(t)))return t;return from;}

  /* ── the night ── */
  var today=noon0(new Date()),first=today+DAY,lastDay=today+1200*DAY;
  function readDay(v,any){if(!/^\d{4}-\d\d-\d\d$/.test(v||''))return 0;var t=Date.parse(v+'T00:00:00Z');return (t>=first||any&&t>Date.UTC(2025,0,1))&&t<=lastDay?t:0;}
  function store(k,v){try{if(v===undefined)return sessionStorage.getItem('enkiama.kilimanjaro.'+k);sessionStorage.setItem('enkiama.kilimanjaro.'+k,v);}catch(e){}return null;}
  function setDay(t,byHand){
    topDay=t;for(var q=5;q<8;q+=1/60)if(K.sunAt(when(t,q)).h>-.83){rises=q;break;}
    dateI.value=iso(t);var l=lit(t),up=[],h,say;for(h=24;h<24+rises;h+=1/6)if(K2.moon(when(t-DAY,h)).h>0)up.push(h);
    say=l>.93?(es?'Luna llena. Quizá no necesites el frontal.':'A full moon. You may not need your headlamp.'):l>.45?(es?'Una luna grande, para una parte de la noche.':'A bright moon, for part of the night.'):l>.06?(es?'Una luna fina.':'A thin moon.'):(es?'Sin luna. Es la noche con más estrellas.':'No moon. This is the night with the most stars.');
    if(l>.06)say+=' '+(!up.length?(es?'Se habrá ido antes de que empieces.':'It has gone before you start.'):up.length>rises*6-2?(es?'Sube contigo hasta arriba.':'It goes with you all the way to the top.'):up[0]<24.2?(es?'Se pone a las '+hhmm(up[up.length-1])+'.':'It sets at '+hhmm(up[up.length-1])+'.'):(es?'Sale a las '+hhmm(up[0])+'.':'It rises at '+hhmm(up[0])+'.'));
    out.textContent=say+' '+(es?'El sol sale a las '+hhmm(rises)+'.':'The sun rises at '+hhmm(rises)+'.');
    if(byHand){store('top',iso(t));var u=new URL(location.href);if(mine)u.hash=route+'/'+iso(t)+'/'+(mine[2]||'');else u.searchParams.set('top',iso(t));history.replaceState(null,'',u.pathname+u.search+u.hash);now=-1;dirty=true;wake();}
    asks();
  }
  function clean(s){return String(s||'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/https?:\/\/\S*|www\.\S*/gi,'').replace(/\s+/g,' ').trim().slice(0,40);}
  function asks(){
    if(!N)return;var d=said(topDay,{year:'numeric'}),n=clean(nameI.value),r=N.name,keep=$('.sn-keep');
    document.querySelectorAll('.sn-ask').forEach(function(a){a.setAttribute('data-talk-topic',es?'Estamos pensando en el Kilimanjaro, por la ruta '+r+', para llegar arriba el '+d+'. Somos '+n:'We are thinking of Kilimanjaro by the '+r+' route, reaching the top on '+d+'. We are '+n);});
    var tail='#'+route+'/'+iso(topDay)+'/'+encodeURIComponent(n).replace(/'/g,'%27');keep.href='climb.html'+tail;document.querySelector('.sn-prep').href='prepare.html'+(n?tail:'');
    $('.sn-to').textContent=n?n+(es?', lo más alto del Kilimanjaro está bajo vuestros pies.':', you are on top of Kilimanjaro.'):(es?'Estás en lo más alto del Kilimanjaro.':'You are on top of Kilimanjaro.');$('.sn-when').textContent=(es?'Pico Uhuru, ':'Uhuru Peak, ')+said(topDay,{year:'numeric'})+', '+hhmm(rises+.1);
  }
  dateI.min=iso(first);dateI.max=iso(lastDay);
  dateI.addEventListener('change',function(){var t=readDay(dateI.value);if(t)setDay(t,true);else dateI.value=iso(topDay);});
  $('.sn-full').addEventListener('click',function(){setDay(nextMoon(Math.max(topDay+20*DAY,first),true),true);});
  $('.sn-dark').addEventListener('click',function(){setDay(nextMoon(Math.max(topDay+(lit(topDay)<.05?20:1)*DAY,first),false),true);});

  /* ── the nine moments ── */
  function told(){   /* what changes with the last camp: its name, the point on the rim, and what lies behind you */
    words[0].querySelector('.sn-place').textContent=camp[0]+', '+num(camp[1])+' m';var g=words[6].querySelector('h2');g.textContent=north?"Gilman's Point":'Stella Point';if(!north)return;
    g.nextElementSibling.textContent=es?'El suelo deja de subir. Este es el borde del cráter. Hacia el este el cielo es un poco menos negro. Todavía queda recorrer el borde.':'The ground stops climbing. This is the rim of the crater. In the east the sky is a little less black. There is still the rim to walk.';
    words[4].querySelector('p').textContent=es?'Esa forma negra es el Mawenzi, la otra cumbre. Los frontales de abajo salieron después que tú.':'That black shape is Mawenzi, the other summit. The lamps below you started later than you did.';
  }
  var D=0,C=0,S0=0,north=false,camp=null;   /* metres along the trail */
  function moments(){
    var hi=0;N.nights.forEach(function(n,i){if(L.camps[i]<L.top)hi=i;});S0=L.camps[hi]*1000;D=L.top*1000-S0;camp=N.nights[hi];north=camp[0]!=='Barafu';told();C=D-1060;if(north)for(var g0=D*.3;g0<D;g0+=8)if(at(g0)[1]/E>5.672){C=g0;break;}   /* Gilman's Point stands at 5,685 m, Stella Point at 5,756 */
    var go=23.75,rim=24+rises-(north?1.05:.85);function hr(d){return go+(rim-go)*clamp(d/C,0,1);}
    function m(d,len,o){return Object.assign({d:d,len:len,h0:hr(d),h1:hr(d)+.12},o);}
    var w=function(d){return 76*Math.pow(air(4650+1100*clamp(d/C,0,1)),2);};
    return [m(0,5,{camp:true,h0:go-.15,h1:go,e0:.03,e1:.0}),m(.07*C,w(.07*C),{e0:-.16,e1:-.10}),m(.30*C,w(.30*C),{up:true,e0:-.06,e1:.62}),m(.52*C,w(.52*C),{e0:-.42,e1:-.20}),m(.68*C,w(.68*C)*.5,{back:true,e0:-.06,e1:-.02}),
      m(.86*C,2.2,{ask:true,e0:-.10,e1:-.07}),m(C-26,w(C),{rim:true,h0:rim,h1:rim+.15,e0:-.06,e1:.05}),m(D-560,w(C),{ice:true,h0:24+rises-.42,h1:24+rises-.30,e0:-.05,e1:-.02}),m(D-15,4,{top:true,h0:24+rises-.10,h1:24+rises+.34,e0:.04,e1:.0})];
  }
  var M=[];
  function at(d){var p=G.on(L,clamp((S0+d)/1000,0,L.long));return [p[0],G.foot(p[0],p[2]),p[2]];}
  function heading(d){var a=at(d-5),b=at(d+13);return Math.atan2(b[0]-a[0],-(b[2]-a[2]));}
  function turnTo(a,b){while(b-a>Math.PI)b-=2*Math.PI;while(b-a<-Math.PI)b+=2*Math.PI;return b;}
  /* what lies behind you: the town, or, from the Kibo side, Mawenzi */
  function moshi(o){return north?Math.atan2(11.25-o[0],-(2.05-o[2])):Math.atan2(-1.4-o[0],-(27.4-o[2]));}
  /* where the Milky Way stands best that night, within a turn of the head */
  function milky(hd,h){var d=when(topDay-DAY,h),t=K2.lst(K2.days(d)),best=hd,w=0;for(var l=-120;l<=90;l+=10){var x=Math.PI/180*l,v=[-.0548756*Math.cos(x)+.4941094*Math.sin(x),-.8734371*Math.cos(x)-.4448296*Math.sin(x),-.4838350*Math.cos(x)+.7469822*Math.sin(x)],q=K2.horizon(v,t),al=Math.asin(q[1]),az=turnTo(hd,Math.atan2(q[0],-q[2])),s=(1.3-Math.abs(l)/130)*Math.max(0,1-Math.abs(al-.75)/.6)*Math.max(0,1-Math.abs(az-hd)/2.2);if(s>w){w=s;best=az;}}return hd+clamp(best-hd,-1.5,1.5);}
  /* the last picture is taken from just behind the highest ground, so that whoever stands on it stands against the sky */
  function behind(az){var b=null,x,z;for(x=-.05;x<=.05;x+=.004)for(z=-.05;z<=.05;z+=.004){var y=G.foot(x,z);if(!b||y>b[1])b=[x,y,z];}for(var k=0;k<40;k++){x=b[0]-Math.sin(az)*.0006*k;z=b[2]+Math.cos(az)*.0006*k;var g=G.foot(x,z),n=G.foot(x+Math.sin(az)*.0066,z-Math.cos(az)*.0066);if((n-g)/E>.00035)break;}return [x,g,z];}
  function dawnAz(){return K.sunAt(when(topDay,rises+.12)).az*R;}
  function enter(i){
    now=i;var q=M[i],mid=q.d+q.len/2,p=q.top?behind(dawnAz()):at(mid),hd=heading(mid),look=q.top?dawnAz():q.back?hd+Math.PI:hd,g=p[1]/E*1000,r=rnd(97+i*31);
    sc={q:q,hd:hd,p:p,lamps:[],town:[]};if(q.top||q.rim||(q.ask&&down))sc.sun=dawnAz();if(q.up)sc.milk=milky(hd,q.h1);
    if(atlas){
      var list=window.EnkStand.around({x:p[0],z:p[2],m:q.camp?4672:g,look:look,foot:G.foot,E:E,camp:!!q.camp,sign:q.top?(tall?[.15,.19,10.5,1]:[.34,.38,6.8,1]):null,few:weak||small});
      if(!q.top){var path=[],k;for(k=-3;k<q.len+14;k+=.8)path.push(at(q.d+k));var gone={};list.forEach(function(o){if(o[5]===6||o[5]===14)return;if(path.some(function(a){return Math.hypot(a[0]-o[0],a[2]-o[2])<.00035+o[3]*.42;}))gone[o[9]]=1;});list=list.filter(function(o){return !gone[o[9]];});}
      G.plants(list,atlas);if(people){G.crowd(people);people=null;sc.ok=true;}
    }
    /* the others on the mountain tonight: small groups, before you and after you */
    var from=q.camp?60:26,groups=[];for(k=0;k<9;k++)groups.push(from+Math.pow(k/8,1.5)*(C-q.d)*.97+r()*40);for(k=0;k<8;k++)groups.push(-50-Math.pow(k/7,1.4)*q.d*.96-r()*30);
    groups.forEach(function(a){if(q.d+a<8||(q.d+a>C&&!q.rim))return;var n=3+Math.floor(r()*6);for(var j=0;j<n;j++)sc.lamps.push({d:q.d+a+j*(2.3+r()),f:r()*6.3,v:.7+.3*r()});});
    if(q.back||q.camp)for(k=0;k<170;k++){var a=r()*6.283,b=Math.pow(r(),1.6)*(k<120?2.4:7),x=-1.4+Math.cos(a)*b*1.3,z=27.4+Math.sin(a)*b;sc.town.push([x,G.at(x,z)+.02*E,z,.35+.65*r()]);}
    words.forEach(function(w,j){var on=j===i;w.classList.toggle('on',on);w.inert=!on;});root.dataset.at=i;
  }

  /* ── where we are in the page ── */
  function tops(){var a=[0];LONG.forEach(function(l,i){a.push(a[i]+l*H);});return a;}
  function total(){var t=tops();return down?t[6]:t[9];}
  function lay(){track.style.height=(total()+H)+'px';}
  function where(){var y=clamp(-root.getBoundingClientRect().top,0,total()),t=tops(),i=0;while(i<(down?5:8)&&y>=t[i+1])i++;return {i:i,p:clamp((y-t[i])/(t[i+1]-t[i]),0,1)};}

  /* ── one picture ── */
  function wake(){if(!raf&&seen&&ready){last=0;raf=requestAnimationFrame(run);}}
  function size(){var r=stage.getBoundingClientRect();W=Math.round(r.width);H=Math.round(r.height);tall=H>W*1.02;dpr=Math.min(window.devicePixelRatio||1,W<861?2:1.75)*scale;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);var k=weak?.6:Math.min(2,window.devicePixelRatio||1);[stars,fx].forEach(function(c){c.width=Math.round(W*k);c.height=Math.round(H*k);});lay();now=-1;dirty=true;wake();}
  var cur=0,goalP=0;
  function run(t){
    raf=0;var dt=last?Math.min(.1,(t-last)/1000):.016,real=last?t-last:0;last=t;if(!G||!G.ok)return;
    if(play&&!document.hidden){var spd=H*(now===8?.16:.155);scrollBy({top:spd*dt+(run.rest||0),behavior:'instant'});run.rest=(spd*dt+(run.rest||0))%1;var z=where();if((z.i===5&&!down&&z.p>.42&&!run.past)||(z.i===8&&z.p>.97)){run.past=z.i===5;walk(false);}}
    var g=where();if(g.i!==now){cur=g.p;enter(g.i);}goalP=g.p;cur+=(goalP-cur)*(calm?1:1-Math.exp(-dt*5));if(Math.abs(goalP-cur)<.0003)cur=goalP;
    yaw+=(yawTo-yaw)*(1-Math.exp(-dt*9));el+=(elTo-el)*(1-Math.exp(-dt*9));if(!held&&Math.abs(goalP-cur)>.002){yawTo*=Math.exp(-dt*1.6);elTo*=Math.exp(-dt*1.6);}
    if(fine>=0&&fine<1){fine=Math.min(1,fine+dt/1.2);G.fineOn(fine);}
    var F=frame(t),li=G.draw(F);paintSky(F,li);paintFx(F,t);paintWords(F);listen(F,dt);
    if(real>0){slow=slow*.85+real*.15;if(slow>48&&scale>.4){scale*=.8;slow=20;size();return;}}
    var moving=play||goalP!==cur||held||Math.abs(yawTo-yaw)+Math.abs(elTo-el)>.0008||(fine>=0&&fine<1);
    if(moving||dirty){dirty=false;raf=requestAnimationFrame(run);}else if(!calm&&!weak&&performance.now()-touched<40000)setTimeout(function(){if(!raf&&seen)raf=requestAnimationFrame(run);},30);
  }
  function person(d,side,kind,hd,up){var p=at(d),x=p[0]+Math.cos(hd)*side/1000,z=p[2]+Math.sin(hd)*side/1000,y=G.foot(x,z);return [x,y-.00003*E+(up||0),z,.0021,.0021,kind,1,0];}
  function frame(t){
    var q=sc.q,p=cur,i=now,d=q.d+q.len*p,h=mix(q.h0,q.h1,q.top?step(0,.72,p)*.999:p),a=sc.hd,e=mix(q.e0,q.e1,step(.1,.85,p)),eye=q.top?sc.p:at(d),ph=d/.92,stand=q.ask||q.top||q.camp,ppl=[],pools=new Float32Array(32),n=0,j;
    if(q.ask&&down){h=24+rises+.12+.25*p;a=sc.sun;e=.02;}
    else if(q.back)a=mix(a,turnTo(a,moshi(eye)),step(.12,.52,p));
    else if(q.up)a=mix(a,turnTo(a,sc.milk),step(.35,.85,p));
    else if(q.rim){a=mix(a,turnTo(a,sc.sun-(tall?0:.12)),step(.25,.72,p));}
    else if(q.ice)a=a-.20*step(.1,.6,p);
    else if(q.top)a=sc.sun+(tall?.03:.02);
    var bob=calm||q.top?0:1,hd=heading(d),lean=function(z){return Math.atan((G.foot(eye[0]+Math.sin(z)*.0065,eye[2]-Math.cos(z)*.0065)-eye[1])/E/.0065);},tilt=q.rim?mix(lean(hd)*.82,lean(a)*.5,step(.25,.72,p)):lean(q.ice?hd:a);
    if(tall&&(q.top||q.camp))e-=q.top?.17+.22*step(.36,.5,p):.15;if(!q.top)e+=tilt*(q.ask&&down?.12:q.rim?1:q.back?mix(.8,.35,step(.12,.52,p)):q.up?.8-.5*step(.3,.8,p):.82);   /* the eye leans with the slope */
    yaw=clamp(yaw,-9,9);a+=yaw;e=clamp(e+el,-.9,1.3);a+=bob*.008*Math.sin(ph*Math.PI);
    eye=[eye[0]+Math.cos(hd)*.00022*Math.sin(ph*Math.PI)*bob,eye[1]+(.00166+bob*.000022*Math.cos(ph*2*Math.PI))*E,eye[2]+Math.sin(hd)*.00022*Math.sin(ph*Math.PI)*bob];
    function pool(dd,s,v){if(n>7)return;var w=at(dd);pools.set([w[0]+Math.cos(hd)*s/1000,w[1]+.0009*E,w[2]+Math.sin(hd)*s/1000,v],n*4);n++;}
    var day=step(-9,-3,K.sunAt(when(topDay-DAY,h)).h),on=1-day;
    if(q.ask&&!down){ppl.push(person(d-q.len*p+3.5,tall?.05:.55,8,hd),person(d-q.len*p+6.2,-1.5,9,hd),person(d-q.len*p+8.4,.9,11,hd));pool(d+1.9,.5,.55*on);pool(d+5.4,-1.3,.5*on);pool(d+7.6,.9,.5*on);}
    else if(q.top){var s1=sc.sun+(tall?-.07:.10),o=sc.p,far=tall?.0088:.0066,x=o[0]+Math.sin(s1)*far,z=o[2]-Math.cos(s1)*far;ppl.push([x,G.foot(x,z)-.00003*E,z,.0021,.0021,10,1,0]);}
    else if(!q.camp&&!down)for(j=0;j<5;j++){var gap=3.1+j*2.15,pp=(ph*.5+j*.37)%1,two=j%2===1;ppl.push(person(d+gap,(j?.22*Math.sin(j*2.1):tall?.1:.30),two?12+Math.floor(pp*4)%4:Math.floor(pp*8)%8,hd));pool(d+gap+1.5,.2,.62*on);}
    else if(q.camp)for(j=0;j<4;j++){ppl.push(person(d+8.5+j*1.7,(j-1.3)*.75,j%2?11:12,hd));pool(d+9.6+j*1.7,(j-1.3)*.9,.6*on);}
    ppl.sort(function(u,v){return Math.hypot(v[0]-eye[0],v[2]-eye[2])-Math.hypot(u[0]-eye[0],u[2]-eye[2]);});
    var c=Math.cos(e),date=when(topDay-DAY,h),be=e-.13,bc=Math.cos(be);
    return {eye:eye,to:[eye[0]+Math.sin(a)*c,eye[1]+Math.sin(e)*E,eye[2]-Math.cos(a)*c],fov:tall?70:clamp(52*(1.7/(W/H)),44,64),real:true,sun:K.sunAt(date),moon:K2.moon(date),date:date,hour:h,haze:.012,cloud:weak?.3:q.back?.34:.5,rise:1,dpr:dpr,lines:[],beam:[Math.sin(a)*bc,Math.sin(be),-Math.cos(a)*bc],beamOn:on*.9,pools:pools,people:ppl,alt:at(d)[1]/E*1000,a:a,e:e,p:p,d:d,on:on,stand:stand,hd:hd,t:calm?0:t/1000*.022};
  }
  function rgb(c){return 'rgb('+c.map(Math.round).join(',')+')';}
  function paintSky(F,li){
    sky.style.background='linear-gradient(180deg,'+rgb(li.top)+' 0%,'+rgb(li.mid)+' 32%,'+rgb(li.low)+' 60%)';
    var s=F.sun,v=[Math.sin(s.az*R)*Math.cos(s.h*R),Math.sin(s.h*R),-Math.cos(s.az*R)*Math.cos(s.h*R)];
    K2.paint(stars.getContext('2d'),{M:G.M,inv:G.inv,eye:F.eye,date:F.date,moon:F.moon,dark:1-step(-13,-4,s.h),ys:E,k:stars.width/Math.max(1,W),big:tall?1.25:1.45,weak:weak,fine:Math.abs(goalP-cur)<.004,sunv:v});
    var x=stars.getContext('2d'),k=stars.width/Math.max(1,W);
    /* the band of light in the east, long before the sun, and then the sun */
    if(s.h>-15){var band=dir([Math.sin(s.az*R),.0,-Math.cos(s.az*R)]),o=step(-15,-5,s.h)*(1-step(-3.5,1.5,s.h));if(band){var cx=band[0]*k,cy=band[1]*k,rr=Math.max(W,H)*k*.85;x.save();x.translate(cx,cy);x.scale(1,.34);var gr=x.createRadialGradient(0,0,0,0,0,rr);gr.addColorStop(0,'rgba(255,150,70,'+(.85*o)+')');gr.addColorStop(.35,'rgba(226,96,52,'+(.42*o)+')');gr.addColorStop(1,'rgba(150,60,50,0)');x.fillStyle=gr;x.fillRect(-rr,-rr,2*rr,2*rr);x.restore();}}
    if(s.h>-1.6){var q=dir([v[0],v[1]*E,v[2]]);if(q){var X=q[0]*k,Y=q[1]*k,r0=H*k*.020,g0=x.createRadialGradient(X,Y,0,X,Y,r0*26);g0.addColorStop(0,'rgba(255,250,232,1)');g0.addColorStop(.035,'rgba(255,244,214,1)');g0.addColorStop(.055,'rgba(255,220,150,.72)');g0.addColorStop(.2,'rgba(255,186,104,.28)');g0.addColorStop(1,'rgba(255,160,80,0)');x.fillStyle=g0;x.fillRect(0,0,stars.width,stars.height);}}
  }
  function dir(v){var m=G.M,w=m[3]*v[0]+m[7]*v[1]+m[11]*v[2];return w<=0?null:[((m[0]*v[0]+m[4]*v[1]+m[8]*v[2])/w*.5+.5)*W,(.5-(m[1]*v[0]+m[5]*v[1]+m[9]*v[2])/w*.5)*H];}
  function spot(p,eye,many){var m=G.M,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];if(w<=0)return null;var x=((m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5)*W,y=(.5-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5)*H;if(x<-20||x>W+20||y<-20||y>H+20)return null;
    for(var i=1;i<many;i++){var t=i/many;t*=t;if(G.at(mix(eye[0],p[0],t),mix(eye[2],p[2],t))>mix(eye[1],p[1],t)+.0006*E)return null;}return [x,y,Math.hypot(p[0]-eye[0],(p[1]-eye[1])/E,p[2]-eye[2])*1000];}
  var noted=false,puffs=[],nextPuff=0,drift=[];(function(){var r=rnd(5);for(var i=0;i<46;i++)drift.push([r(),r(),.4+r(),r()]);})();
  function paintFx(F,t){
    var x=fx.getContext('2d'),k=fx.width/Math.max(1,W),T=t/1000;x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,W,H);if(F.on<=.02&&!F.p)return;x.globalCompositeOperation='lighter';
    function glow(a,b,r,o,c){var g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'rgba(255,252,240,'+o+')');g.addColorStop(.16,'rgba('+c+','+(o*.62)+')');g.addColorStop(.4,'rgba('+c+','+(o*.16)+')');g.addColorStop(1,'rgba('+c+',0)');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r);}
    if(F.on>.02){
      sc.town.forEach(function(q){var s=spot(q,F.eye,16);if(s){x.fillStyle='rgba(255,206,140,'+(.62*q[3]*F.on)+')';x.fillRect(s[0],s[1],1.25,1.25);}});
      sc.lamps.forEach(function(l){var w=at(l.d+(calm?0:T*.12%6)),s=spot([w[0],w[1]+.0017*E,w[2]],F.eye,34);if(!s)return;var r=clamp(420/s[2],2.6,15),o=l.v*(calm?1:.78+.22*Math.sin(T*1.9+l.f))*F.on;glow(s[0],s[1],r,o*.95,'255,224,170');});
      /* the guide has his own lamp on, and looks at you */
      if(sc.q.ask&&!down){var g=F.people.filter(function(q){return q[5]===8;})[0],s=spot([g[0],g[1]+.00164*E,g[2]],F.eye,2);if(s)glow(s[0],s[1],Math.min(H*.20,W*.30),.95*F.on,'255,232,190');}
    }
    if(calm)return;
    /* your breath, in your own light */
    var hgt=clamp((F.alt-1700)/4195,0,1),per=4.3-2*hgt;if(T>nextPuff){nextPuff=T+per;puffs.push({t:T,x:(Math.random()-.5)*.10});if(puffs.length>4)puffs.shift();}
    puffs.forEach(function(q){var u=(T-q.t)/2.5;if(u<0||u>1)return;var o=.16*Math.sin(Math.PI*Math.pow(u,.55))*(.35+.65*F.on),r=H*(.10+.34*u),X=W*(.5+q.x+.10*u),Y=H*(1.0-.24*u);var g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'rgba(226,228,222,'+o+')');g.addColorStop(.5,'rgba(206,210,206,'+o*.42+')');g.addColorStop(1,'rgba(190,196,196,0)');x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r);});
    /* dust of ice, blown through the beam */
    var w=step(5150,5650,F.alt)*F.on;if(w>.02){x.strokeStyle='rgba(240,242,236,.5)';drift.forEach(function(q){var X=((q[0]+T*.16*q[2])%1.1-.05)*W,Y=((q[1]+T*.035*q[2]+.02*Math.sin(T*2+q[3]*9))%1)*H,c=Math.hypot(X/W-.5,Y/H-.56);x.globalAlpha=w*clamp(1-c*2.3,0,1)*.6*q[3];x.lineWidth=.6+1.1*q[3];x.beginPath();x.moveTo(X,Y);x.lineTo(X-9*q[2],Y-1.8*q[2]);x.stroke();});x.globalAlpha=1;}
  }
  function paintWords(F){
    var first1=now===0,last1=now===8||(down&&now===5),p=F.p,dark=Math.max(first1?0:1-step(0,.10,p),last1?0:step(.90,1,p));lid.style.opacity=dark.toFixed(3);
    var o=Math.min(first1?1:step(.10,.22,p),last1?1:1-step(.80,.90,p));words[now].style.opacity=o.toFixed(3);words[now].style.pointerEvents=o>.5?'':'none';
    var nt=now===8&&p>.46;if(nt!==noted){noted=nt;root.classList.toggle('sn-noted',nt);}
    hud.children[0].textContent=hhmm(F.hour);hud.children[1].textContent=num(now===0?camp[1]:now===8?5895:F.alt)+' m';hud.children[2].firstChild.textContent=Math.round(air(now===8?5895:F.alt)*100)+'%';
    hud.style.opacity=now===0?step(.1,.35,p):1;root.style.setProperty('--breath',calm?0:(.5+.5*Math.sin(performance.now()/1000*6.283/(4.3-2*clamp((F.alt-1700)/4195,0,1)))).toFixed(3));root.style.setProperty('--on',now===8?0:mix(.45,1,F.on).toFixed(2));root.style.setProperty('--thin',(F.on*step(5000,5700,F.alt)).toFixed(2));
  }

  /* ── what you can do ── */
  var held=false,hx=0,hy=0,h0=0,h1=0;
  stage.addEventListener('pointerdown',function(e){if(e.target.closest('a,button,input,label'))return;held=true;hx=e.clientX;hy=e.clientY;h0=yawTo;h1=elTo;try{stage.setPointerCapture(e.pointerId);}catch(x){}stage.classList.add('held');wake();});
  stage.addEventListener('pointermove',function(e){if(!held)return;var s=(tall?70:54)*R/H;yawTo=h0-(e.clientX-hx)*s;if(e.pointerType==='mouse')elTo=clamp(h1+(e.clientY-hy)*s,-.8,1.1);dirty=true;wake();});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){stage.addEventListener(n,function(){held=false;stage.classList.remove('held');});});
  function turn(to){lid.classList.add('blink');lid.style.opacity=1;setTimeout(function(){down=to;root.classList.toggle('sn-down',to);lay();now=-1;lid.classList.remove('blink');var t=tops();scrollTo({top:root.getBoundingClientRect().top+scrollY+t[5]+(t[6]-t[5])*(to?.45:.4),behavior:'instant'});dirty=true;wake();var f=words[5].querySelector(to?'.sn-down-only h2':'.sn-go');if(f)f.focus({preventScroll:true});},calm?0:420);}
  $('.sn-stop').addEventListener('click',function(){walk(false);turn(true);});$('.sn-again').addEventListener('click',function(){turn(false);});
  $('.sn-go').addEventListener('click',function(){var t=tops();run.past=true;scrollTo({top:root.getBoundingClientRect().top+scrollY+t[6]+(t[7]-t[6])*.16,behavior:'instant'});dirty=true;wake();});
  /* it can also walk by itself */
  var playB=$('.sn-play');function walk(on){play=on;playB.setAttribute('aria-pressed',String(on));playB.lastElementChild.textContent=on?(es?'Parar':'Stop'):(es?'Reproducir':'Let it walk');document.documentElement.style.scrollBehavior=on?'auto':'';if(on){touched=performance.now();if(now===8&&cur>.9)scrollTo({top:root.getBoundingClientRect().top+scrollY,behavior:'instant'});run.past=now===5&&cur>.4;wake();}}
  playB.addEventListener('click',function(){walk(!play);});['wheel','touchstart'].forEach(function(n){addEventListener(n,function(e){if(play&&!(e.target.closest&&e.target.closest('.sn-play')))walk(false);},{passive:true});});
  addEventListener('keydown',function(e){if(play&&/^(Arrow|Page|Home|End| )/.test(e.key)&&e.target!==playB)walk(false);});
  var signT=0;function paintSign(){if(!G||!G.ok)return;window.EnkStand.sign(base,['UHURU PEAK',es?'5.895 m':'5,895 m',clean(nameI.value)||(es?'Lo más alto de África':'The top of Africa')]).then(function(c){G.sign(c);dirty=true;wake();}).catch(function(){});}
  nameI.addEventListener('input',function(){clearTimeout(signT);signT=setTimeout(paintSign,160);asks();touched=performance.now();});
  /* the picture they take home: what is on the screen, and the note under it. It is made here and goes nowhere. */
  $('.sn-pic').addEventListener('click',function(){
    if(root.classList.contains('sn-still')){var im=new Image();im.onload=function(){card(im,560,0,840,840*960/1080);};im.src=base+'assets/images/night/8.webp';return;}
    if(!G||!G.ok)return;var F=frame(performance.now()),li=G.draw(F),cw=cv.width,ch=cv.height,IW=1080,IH=960;
    var sw=tall?cw:Math.min(cw,ch*IW/IH),sh=sw*IH/IW,sx=tall?0:clamp(cw*.60-sw/2,0,cw-sw),sy=tall?clamp(ch*(noted?.25:.41)-sh/2,0,ch-sh):0;if(sh>ch){sh=ch;sw=sh*IW/IH;}
    var full=document.createElement('canvas');full.width=cw;full.height=ch;var y=full.getContext('2d'),g=y.createLinearGradient(0,0,0,ch);g.addColorStop(0,rgb(li.top));g.addColorStop(.32,rgb(li.mid));g.addColorStop(.6,rgb(li.low));y.fillStyle=g;y.fillRect(0,0,cw,ch);paintSky(F,li);y.drawImage(stars,0,0,cw,ch);G.draw(F);y.drawImage(cv,0,0);card(full,sx,sy,sw,sh);dirty=true;wake();});
  function card(full,sx,sy,sw,sh){
    var c=document.createElement('canvas'),x=c.getContext('2d'),IW=1080,IH=960;c.width=1080;c.height=1350;x.imageSmoothingQuality='high';x.fillStyle='#f4eddf';x.fillRect(0,0,1080,1350);x.drawImage(full,sx,sy,sw,sh,0,0,IW,IH);
    function fit(t,f,z,w){do{x.font=f.replace('#',z);z-=2;}while(x.measureText(t).width>w&&z>20);}
    x.fillStyle='#0f1712';x.textBaseline='alphabetic';fit('Hongera!',"400 #px Fraunces, serif",104,700);x.fillText('Hongera!',64,1078);var n=clean(nameI.value);
    fit(n||(es?'En lo más alto del Kilimanjaro':'On top of Kilimanjaro'),"400 #px Fraunces, serif",50,950);x.fillText(n||(es?'En lo más alto del Kilimanjaro':'On top of Kilimanjaro'),66,1154);
    x.font='400 36px "Instrument Sans", sans-serif';x.fillText($('.sn-when').textContent,66,1210);x.fillText(es?'Gracias por viajar con Enkiama Expeditions.':'Thank you for travelling with Enkiama Expeditions.',66,1290);
    c.toBlob(function(blob){if(!blob)return;var f=new File([blob],'kilimanjaro-enkiama.jpg',{type:'image/jpeg'});
      if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(function(){});return;}
      var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},9000);},'image/jpeg',.92);}
  /* sound, only when asked */
  var snd=null,ear=$('.sn-ear'),lastD=null,legs=0;if(!window.EnkSound||!(window.AudioContext||window.webkitAudioContext))ear.hidden=true;
  function hear(on){if(on&&!snd)snd=window.EnkSound.make();if(!snd)return;snd[on?'start':'stop']();ear.setAttribute('aria-pressed',String(on));wake();}
  ear.addEventListener('click',function(){hear(ear.getAttribute('aria-pressed')!=='true');});document.addEventListener('visibilitychange',function(){if(document.hidden){if(snd&&snd.state.on)hear(false);walk(false);}});
  function listen(F,dt){if(!snd||!snd.state.on)return;var mv=lastD!=null&&Math.abs(F.d-lastD)>.004&&!F.stand;lastD=F.d;legs=mv?1:Math.max(0,legs-dt*1.4);snd.set({h:F.alt,walk:legs,hour:((F.hour%24)+24)%24});clearTimeout(listen.t);listen.t=setTimeout(function(){legs=0;if(snd)snd.set({walk:0});},500);}

  ['scroll','pointermove','pointerdown','keydown'].forEach(function(n){addEventListener(n,function(){var was=performance.now()-touched>39000;touched=performance.now();if(was||n==='scroll')wake();},{passive:true});});
  addEventListener('resize',function(){var r=stage.getBoundingClientRect();if(Math.round(r.width)!==W||Math.round(r.height)!==H)size();});
  new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(!seen&&snd&&snd.state.on)hear(false);wake();}).observe(root);
  function bar(){var r=root.getBoundingClientRect();document.body.classList.toggle('sn-in',r.bottom>90);}addEventListener('scroll',bar,{passive:true});bar();

  /* ── begin ── */
  function get(u){return fetch(base+u).then(function(r){if(!r.ok)throw new Error(u);return r.json();});}
  function img(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i);};i.onerror=function(){no(new Error(u));};i.decoding='async';i.src=base+u;});}
  var P=new URLSearchParams(location.search),asked=P.get('route')||store('route'),mine=location.hash.slice(1).split('/');   /* a private link carries the climb after the #, so it never reaches a server: #route/date/names */
  if(mine.length>1&&readDay(mine[1],true)){asked=mine[0];try{nameI.value=clean(decodeURIComponent(mine[2]||''));}catch(e){}}else mine=null;
  function begin(){
    setDay(mine&&readDay(mine[1],true)||readDay(P.get('top'))||readDay(store('top'))||nextMoon(today+50*DAY,false));
    small=innerWidth<861||(navigator.deviceMemory&&navigator.deviceMemory<=4);
    weak=(function(){var c=document.createElement('canvas').getContext('webgl2');if(!c)return true;var i=c.getExtension('WEBGL_debug_renderer_info'),n=i?String(c.getParameter(i.UNMASKED_RENDERER_WEBGL)):'',x=c.getExtension('WEBGL_lose_context');if(x)x.loseContext();return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(n);})();
    if(weak){small=true;scale=.6;}
    G=new K.Ground(cv,{small:small,weak:weak,cloud:weak?.3:small?.42:.5,steps:weak?14:small?24:38});
    cv.addEventListener('webglcontextlost',function(e){e.preventDefault();G.ok=false;still();});size();
    return Promise.all([G.load(base+'assets/kilimanjaro/'+(small?'ground-s':'ground')+'.webp'),get('data/kilimanjaro-lines.json'),get('data/kilimanjaro-nights.json'),get('data/stars.json'),window.EnkStand.load(base),img('assets/kilimanjaro/walkers.webp'),img('assets/kilimanjaro/walkers-n.webp')]).then(function(x){
      if(x[1].routes[asked])route=asked;N=x[2].routes.filter(function(r){return r.slug===route;})[0];L=G.line(route,x[1].routes[route]);K2.load(x[3]);atlas=x[4];people=[x[5],x[6]];M=moments();G.ok=ready=true;root.classList.add('sn-real');asks();paintSign();now=-1;dirty=true;wake();
      var save=navigator.connection&&navigator.connection.saveData;if(!weak&&!save)setTimeout(function(){G.fine(base+'assets/kilimanjaro/ground-fine.webp',small).then(function(){fine=calm?1:0;G.fineOn(fine);dirty=true;wake();}).catch(function(){});},700);
    });
  }
  try{begin().catch(function(e){if(window.console)console.warn(e);still();});}catch(e){if(window.console)console.warn(e);still();}
})();
