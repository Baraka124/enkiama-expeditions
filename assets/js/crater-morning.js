/* One morning in the Ngorongoro Crater, along its own roads. The wall, the lake, the forest and the road are where they are;
   the sun and the shadow of the wall are worked out for the day you choose; the cold is what four weather stations have measured. */
(function(){
  'use strict';
  var root=document.querySelector('.cr');if(!root)return;
  var O=window.EnkOpen,LAT=-3.172,LON=35.573,DAY=864e5,es=document.documentElement.lang==='es',T=function(a,b){return es?b:a;},dateI=root.querySelector('.sn-date'),out=root.querySelector('.sn-moon'),KEY='enkiama.crater.day';
  var WEA=null,L=null,way=null,len=null,day=0,rises=6.6,line=7.1,sky=null,G=null;
  function iso(t){return new Date(t).toISOString().slice(0,10);}function when(h){return day+(h-3)*36e5;}
  var N=new Date(),today=Date.UTC(N.getUTCFullYear(),N.getUTCMonth(),N.getUTCDate()),first=today+DAY,end=today+1200*DAY;
  function read(v){if(!/^\d{4}-\d\d-\d\d$/.test(v||''))return 0;var t=Date.parse(v+'T00:00:00Z');return t>=first&&t<=end?t:0;}
  function wet(){return WEA.damp[new Date(day).getUTCMonth()];}
  /* the usual temperature at this hour, between the floor and the rim by height */
  function usual(h,y){var m=new Date(day).getUTCMonth(),q=Math.min(46.99,h*2),i=Math.floor(q),k=q-i,f=O.mix(WEA.floor[m][i],WEA.floor[m][i+1],k),r=O.mix(WEA.rim[m][i],WEA.rim[m][i+1],k);return O.mix(f,r,O.clamp((y-60)/620,0,1));}
  function spot(s){s=O.clamp(s*1000,0,len[len.length-1]);var i=1;while(i<len.length-1&&len[i]<s)i++;var k=(s-len[i-1])/(len[i]-len[i-1]||1);return [O.mix(way[i-1][0],way[i][0],k),O.mix(way[i-1][1],way[i][1],k)];}
  function choose(t,hand){
    day=t;dateI.value=iso(t);for(var h=5.8;h<7.2;h+=1/60)if(O.sunAt(when(h),LAT,LON).h>-.3){rises=h;break;}
    line=rises+.5;if(G){var p=spot(M[4].s);for(h=rises;h<9;h+=1/60)if(G.sunny(p[0],p[1],when(h))){line=h;break;}}
    var w=wet(),ten=Math.round(w*10),mo=new Date(t).toLocaleDateString(es?'es-ES':'en-GB',{month:'long',timeZone:'UTC'});sky=sky===null||!hand?w>=.5:sky;
    out.textContent=(ten>=10?T('In '+mo+' the rim wakes in wet air, usually cloud, almost every morning.','En '+mo+', casi todas las mañanas el borde amanece en aire húmedo, normalmente entre nubes.'):ten<=0?'':T('In '+mo+', about '+ten+' mornings in ten start in wet air on the rim, usually cloud.','En '+mo+', unas '+ten+' de cada diez mañanas amanecen con aire húmedo en el borde, normalmente entre nubes.'))+' '+T('The sun comes up at '+clock(rises)+'.','El sol sale a las '+clock(rises)+'.');
    press();try{sessionStorage.setItem(KEY,iso(t));}catch(e){}
    root.querySelectorAll('.cr-line').forEach(function(e){e.textContent=clock(line);});
    var d=new Date(t).toLocaleDateString(es?'es-ES':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});document.querySelectorAll('.cr-ask').forEach(function(a){a.setAttribute('data-talk-topic',T('We would like a morning in the Ngorongoro Crater, around '+d+'. We are ','Nos gustaría una mañana en el cráter del Ngorongoro, alrededor del '+d+'. Somos '));});
    if(me)me.redraw();
  }
  function clock(h){var m=Math.round(h*60);return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);}
  function press(){root.querySelector('.cr-cloud').setAttribute('aria-pressed',String(!!sky));root.querySelector('.cr-clear').setAttribute('aria-pressed',String(!sky));}
  /* where each moment stands: kilometres along the road, metres above it, where you look, the hour */
  var M=[{s:.02,up:7,yaw:101,p:-3,h:5.95,f:48,back:212},{s:.45,up:7,yaw:112,p:-3,h:6.05,f:50},{s:1.9,up:9,yaw:104,p:-5,h:6.45,f:48},{s:4.65,up:3.4,yaw:262,p:7,h:6.75,f:52},{s:6.2,up:3,yaw:84,p:-1.5,h:7.1,f:46},{s:8.2,up:5,yaw:183,p:-.5,h:8,f:13},{s:17.35,up:3.4,yaw:104,p:-1.4,h:9.1,f:17},{s:27.35,up:3,yaw:278,p:2.5,h:10.2,f:50},{s:33.9,up:26,yaw:38,p:-7,h:11.3,f:50}];
  var me=window.EnkDay({root:root,long:[1.5,1.6,1.9,1.8,1.9,1.9,1.9,1.9,2.4],stills:['living/crater-cloud.webp','album/elephant-cloud.webp','living/crater-cloud.webp','album/elephant-cloud.webp','worlds/craters.webp','album/flamingo-shore.webp','album/hippo-pool.webp','album/elephant-cloud.webp','worlds/craters.webp'],
    load:function(D,cv,small){var A=D.base+'assets/crater/',J=function(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.json();});};
      return Promise.all([ready,O.image(A+'ground.webp'),O.image(A+'cover.webp'),O.image(A+'herd.webp'),J(A+'herd.json')]).then(function(r){
        var h=O.heights(r[1],0,.1),n=h.n,cover=O.pixels(r[2],n),S=27000,i,j;
        /* the pool of Ngoitokitok, where breakfast is */
        for(j=0;j<n;j++)for(i=0;i<n;i++){var x=(i/(n-1)-.5)*S,z=(j/(n-1)-.5)*S,e=Math.pow((x-3330)/250,2)+Math.pow((z-4010)/150,2);if(e<1.5)cover[(j*n+i)*4]=Math.max(cover[(j*n+i)*4],255*O.clamp(1.5-e,0,1));if(e<6)cover[(j*n+i)*4+2]=Math.max(cover[(j*n+i)*4+2],200*O.clamp((6-e)/4,0,1));}
        G=new O({canvas:cv,n:n,side:S,height:h.h,cover:cover,place:{lat:LAT,lon:LON},herd:{img:r[3],map:r[4]},crater:true,small:small});G.road(way,2.6);people(G,small);choose(day,false);
        var last=0;return {ground:G,moving:true,frame:function(i,k,cur,now,q){return frame(i,k,now,q);}};
      });}});
  function people(G,small){
    var r=O.rnd(11),herd=[],kinds=['side','lie','side2','stand','look','side','side2','face','front','lie'],i,j,x,z;
    function dry(x,z){return G.cover(x,z,0)<.04&&G.y(x,z)<130;}
    function group(cx,cz,n,spread,f){for(var q=0;q<n;q++){var a=r()*6.283,d=Math.sqrt(r())*spread;x=cx+Math.cos(a)*d*1.5;z=cz+Math.sin(a)*d;if(dry(x,z))herd.push(f(x,z));}}
    function gnu(x,z){return [x,z,kinds[Math.floor(r()*10)],.92+r()*.16,r()];}function zeb(x,z){return [x,z,'zebra',.95+r()*.1,r()];}
    /* the floor: small herds everywhere, more of them where the road goes */
    for(i=0;i<(small?26:60);i++){var a=r()*6.283,d=Math.sqrt(r())*7600;group(-200+Math.cos(a)*d,300+Math.sin(a)*d,14+r()*26,40+r()*120,i%3===2?zeb:gnu);}
    [[6.2,95,90,34,46,gnu],[6.2,70,210,40,90,gnu],[6.2,120,330,26,70,zeb],[7.4,160,140,30,50,gnu],[8.2,150,110,16,34,gnu],[12,40,120,40,70,gnu],[17.35,150,120,18,40,zeb],[22,60,150,40,80,gnu]].forEach(function(g){var p=spot(g[0]);group(p[0]+Math.sin(g[1]*Math.PI/180)*g[2],p[1]-Math.cos(g[1]*Math.PI/180)*g[2],g[3],g[4],g[5]);});
    /* three old bulls by the Lerai forest */
    var e=spot(M[7].s);[[285,92,1],[271,150,.94],[292,205,.97]].forEach(function(b){herd.push([e[0]+Math.sin(b[0]*Math.PI/180)*b[1],e[1]-Math.cos(b[0]*Math.PI/180)*b[1],'elephant',b[2],b[1]>100?.9:.1]);});
    G.put(herd);
    var h=[];for(i=0;i<16;i++)h.push([3128+r()*80,3958+r()*60,'hippo',1+r()*.35,r()]);G.put(h);
    /* flamingos stand where the water is a hand deep: along the edge of the lake */
    var f=[];for(i=0;i<260000&&f.length<(small?2400:7000);i++){x=-6400+r()*4600;z=-300+(r()<.75?r()*900:r()*4000);var w=G.cover(x,z,0);if(w>.5&&w<.93&&Math.sin(x*.006)+Math.sin(z*.009+1)>-.6)f.push([x,z,'flamingo',.85+r()*.3,r()]);}G.put(f);
    /* trees: the Lerai forest where it is, and the slope beside the two roads */
    var t=[];for(i=0;i<60000&&t.length<(small?420:900);i++){x=-8000+r()*3800;z=900+r()*5400;if(G.cover(x,z,1)>.45)t.push([x,z,r()<.55?'tree':'tree2',.8+r()*.55,r()]);}
    var road=way;for(i=0;i<(small?2600:7000);i++){var up=r()<.5,q=road[up?Math.floor(r()*72):Math.floor(505+r()*(road.length-506))];var b=r()*6.283,c=11+r()*r()*1500;x=q[0]+Math.cos(b)*c;z=q[1]+Math.sin(b)*c;var s=Math.abs(G.y(x+30,z)-G.y(x-30,z))+Math.abs(G.y(x,z+30)-G.y(x,z-30));if((s>8||G.y(x,z)>400)&&clear(x,z))t.push([x,z,r()<.45?'tree':'tree2',.3+r()*.5,r()]);}
    function clear(x,z){for(var n=0;n<road.length;n+=2)if(Math.abs(road[n][0]-x)<13&&Math.abs(road[n][1]-z)<13)return false;for(var v=0;v<M.length;v++){var p=spot(M[v].s),dx=x-p[0],dz=z-p[1],l=Math.hypot(dx,dz),y=M[v].yaw*Math.PI/180;if(l<16||(l<160&&(dx*Math.sin(y)-dz*Math.cos(y))/l>.86))return false;}return true;}
    /* the first trees of the rim forest, close by, where the morning begins */
    var w0=M[0].yaw*Math.PI/180,p0=spot(M[0].s);p0=[p0[0]-Math.sin(w0)*212,p0[1]+Math.cos(w0)*212];[[133,44,1],[141,30,.8],[126,58,1.15],[138,74,1.3],[119,34,.55],[146,56,1.2],[64,50,1],[72,40,.7]].forEach(function(b,n){var w=b[0]*Math.PI/180;t.push([p0[0]+Math.sin(w)*b[1],p0[1]-Math.cos(w)*b[1],n%2?'tree2':'tree',b[2],(n*.37)%1]);});
    G.put(t);
  }
  function ease(k){return k*k*(3-2*k);}
  function frame(i,k,now,q){
    var a=M[i],b=M[Math.min(M.length-1,i+1)],m=i===M.length-1?0:ease(O.clamp((k-.58)/.42,0,1)),s=O.mix(a.s,b.s,m),p=spot(s),far=Math.min(1,(b.s-a.s)/9),turn=((b.yaw-a.yaw+540)%360)-180,ha=i===4?line:a.h,hb=i===3?line:b.h;
    var h=O.mix(i===3?Math.min(a.h,line-.1):ha,hb,O.clamp((k-.1)/.9,0,1));if(i===4)h=O.mix(line-.13,line+.12,O.clamp(k/.58,0,1));if(i===4&&k>.58)h=O.mix(line+.12,b.h,m);if(i===3)h=O.mix(Math.max(a.h,rises+.02),line-.13,O.clamp((k-.1)/.9,0,1));if(i===M.length-1)h=a.h;if(i===2)h=O.mix(a.h,Math.max(M[3].h,rises+.02),O.clamp((k-.1)/.9,0,1));
    var lift=Math.sin(Math.PI*m)*far*150,bk=O.mix(a.back||0,b.back||0,m),_=(p[0]-=Math.sin(a.yaw*Math.PI/180)*bk,p[1]+=Math.cos(a.yaw*Math.PI/180)*bk),y0=G.y(p[0],p[1]),y=y0+O.mix(a.up,b.up,m)+lift,c=sky?O.mix(.95,.52,O.step(6.15,6.95,h))*O.mix(1,.72,O.step(8,11,h)):.10*(1-O.step(7,10,h)),sun=O.sunAt(when(h),LAT,LON),mo=new Date(day).getUTCMonth();
    /* look ahead a little while the car moves, so that it follows its own road */
    var g=[.62,.66,.74,.82,.8,.5,.32,.22,.18,.18,.3,.5][mo];
    return {view:{x:p[0],z:p[1],y:y,yaw:a.yaw+turn*m,pitch:O.mix(a.p,b.p,m)-lift*.05,fov:O.mix(a.f,b.f,m)},world:{sun:sun,cover:c,base:O.mix(430,760,O.step(6.3,10.4,h)),green:g,haze:O.mix(19000,34000,O.step(6.5,10,h)),time:q.calm?0:now,wind:.4,lush:y-y0<14?1:0},
      hud:[clock(h),me.num(1700+y0)+' m',Math.round(usual(h,y0))+'° '+T('is usual now','es lo normal')],sound:{wind:O.mix(.8,.3,O.step(0,3,i+k)),dove:i>1&&i<8?.8:.15,gnu:i===4?.35:i===3||i===5?.15:0}};
  }
  dateI.min=iso(first);dateI.max=iso(end);dateI.addEventListener('change',function(){var t=read(dateI.value);if(t)choose(t,true);else dateI.value=iso(day);});
  root.querySelector('.cr-cloud').addEventListener('click',function(){sky=true;press();me.redraw();});root.querySelector('.cr-clear').addEventListener('click',function(){sky=false;press();me.redraw();});
  root.querySelector('.sn-pic').addEventListener('click',function(){me.keep(T('A morning in the crater','Una mañana en el cráter'),new Date(day).toLocaleDateString(es?'es-ES':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})+T(', Ngorongoro, Tanzania',', Ngorongoro, Tanzania'),'crater-enkiama.jpg',4,.5);});
  var base=es?'../':'',ready=Promise.all(['data/crater-weather.json','assets/crater/lines.json'].map(function(u){return fetch(base+u).then(function(r){if(!r.ok)throw new Error(u);return r.json();});})).then(function(r){
    WEA=r[0];L=r[1];way=L.way.map(function(p){return [p[0]*1000,p[1]*1000];});len=[0];for(var i=1;i<way.length;i++)len.push(len[i-1]+Math.hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1]));
    var q=new URLSearchParams(location.search).get('day'),kept=null;try{kept=sessionStorage.getItem(KEY);}catch(e){}choose(read(q)||read(kept)||first+30*DAY,false);});
  window.EnkCrater={M:M,line:function(){return line;},rises:function(){return rises;}};
})();
