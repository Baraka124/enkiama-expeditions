/* The herd. One point three million wildebeest, and you, standing still in the south of the Serengeti in the weeks when the calves are born.
   The counter is simple: if they passed you one behind another, one each second. The land, the number you see and the way they walk are ours; the sun is the real one. */
(function(){
  'use strict';
  var root=document.querySelector('.hd');if(!root)return;
  var O=window.EnkOpen,LAT=-2.99,LON=34.99,es=document.documentElement.lang==='es',T=function(a,b){return es?b:a;},ALL=1300000;
  var d=new Date(),Y=d.getUTCMonth()>1?d.getUTCFullYear()+1:d.getUTCFullYear(),DAY0=Date.UTC(Y,1,12);          /* the twelfth of the next February */
  function when(h){return DAY0+(h-3)*36e5;}function clock(h){var m=Math.round(h*60);return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);}
  /* n: how many animals are round you, of each hundred drawn; near: how close they come; dust; the hour; the look */
  var M=[{yaw:96,p:-.5,f:44,h:6.55,n:3,near:420,dust:0,up:2.8},{yaw:84,p:-.5,f:34,h:6.8,n:12,near:260,dust:.05,up:2.8},{yaw:20,p:-1,f:30,h:7.25,n:10,near:60,dust:.12,up:2.6,line:1},{yaw:62,p:-2.5,f:50,h:8.2,n:100,near:9,dust:.22,up:2.7},{yaw:118,p:-3,f:30,h:9.4,n:80,near:14,dust:.10,up:2.4},{yaw:162,p:.6,f:17,h:11,n:55,near:40,dust:.06,up:2.6},{yaw:238,p:2.5,f:52,h:15.6,n:90,near:16,dust:.12,up:2.8,rain:1},{yaw:262,p:-.5,f:40,h:18.52,n:100,near:10,dust:.66,up:2.6},{yaw:268,p:0,f:46,h:18.84,n:2,near:500,dust:.12,up:2.8}];
  var me=window.EnkDay({root:root,long:[1.5,1.6,2,2,1.9,1.9,1.9,2,2.4],stills:['worlds/craters.webp','worlds/craters.webp','album/wildebeest-climb.webp','album/mara-crossing.webp','worlds/craters.webp','album/termite-lioness.webp','album/wildebeest-climb.webp','hero-dawn.webp','acacia-horizon.webp'],
    load:function(D,cv,small){var A=D.base+'assets/crater/';return Promise.all([O.image(A+'herd.webp'),fetch(A+'herd.json').then(function(r){return r.json();})]).then(function(r){
      var n=256,S=24000,H=new Float32Array(n*n),C=new Uint8Array(n*n*4),i,j;
      function wave(x,z){return 5*Math.sin(x*.00071+1)*Math.cos(z*.00052)+3*Math.sin(x*.0017-z*.0011)+1.4*Math.sin(x*.0041+z*.0037);}
      for(j=0;j<n;j++)for(i=0;i<n;i++){var x=(i/(n-1)-.5)*S,z=(j/(n-1)-.5)*S,l=Math.hypot(x,z),a=Math.atan2(z,x),h=wave(x,z)*Math.min(1,l/900);
        /* the crater highlands stand to the east, far and blue */
        var e=Math.exp(-Math.pow((a+.12)/.62,2));h+=e*O.step(8800,11600,l)*(430+190*Math.sin(a*5+.6)+90*Math.sin(a*13+1)+34*Math.sin(a*37)+22*Math.sin(a*71+l*.002));var w=Math.exp(-Math.pow((Math.abs(a)-2.9)/.5,2));h+=w*O.step(9500,11800,l)*(90+50*Math.sin(a*11));
        H[j*n+i]=h+40;C[(j*n+i)*4+2]=40*(Math.sin(x*.002)*Math.sin(z*.0016)>.55?1:0);}
      var G=new O({canvas:cv,n:n,side:S,height:H,cover:C,place:{lat:LAT,lon:LON},herd:{img:r[0],map:r[1]},small:small});
      /* hardly any trees: under the grass the ash set too hard for roots */
      var q=O.rnd(3),t=[];for(i=0;i<26;i++){var b=q()*6.283,c=1500+q()*5200;t.push([Math.cos(b)*c,Math.sin(b)*c,q()<.5?'tree':'tree2',.5+q()*.4,q()]);}G.put(t);
      var lion=G.put([[Math.sin(166*Math.PI/180)*33,-Math.cos(166*Math.PI/180)*33,'lioness',1,0,0]]);lion.off=true;
      /* the walkers */
      var N=small?2200:5600,L=[],K=['side','side2','look','side','side2','stand','look','side','side2','zebra'];
      for(i=0;i<N;i++){var far=Math.pow(q(),1.9);L.push({a:q(),u:q(),far:far,rank:q(),kind:K[Math.floor(q()*10)],s:.9+q()*.18,v:.75+q()*.5,w:q(),calf:i%7===0});}
      var herd=G.put(L.map(function(m){return [0,9000,m.kind,m.s*(m.calf?.52:1),m.a,.10];}),true),clockT=0;
      function place(a,b,m,i,now,dt,line){
        clockT+=dt*1.05;var many=O.mix(a.n,b.n,m)/100,near=O.mix(a.near,b.near,m),nn=herd.n,A=herd.a,VX=-.94,VZ=.34,cam=(O.mix(a.yaw,b.yaw,m))*Math.PI/180,rx=Math.cos(cam),rz=Math.sin(cam),way=VX*rx+VZ*rz>0?1:0;
        for(var j=0;j<nn;j++){var w=L[j],k=j*12,side=(j%2?1:-1),c,l=1500;
          if(line&&j<nn*.16){c=near+3*Math.sin(w.u*40)*w.w+4*Math.sin(w.u*9);l=520;}              /* one behind another */
          else{c=w.far*(line?2600:w.w<.72?230:1700)+(line?near+420:0);if(!line&&w.w<.72)l=330;}
          var s=((w.u*2*l+clockT*w.v*(line&&j<nn*.16?1.1:1))%(2*l))-l;if(line&&j<nn*.16)s=((j/(nn*.16)*2*l+clockT*1.15)%(2*l))-l;
          if(!(line&&j<nn*.16)){if(!line){var e=s/(near*3.2+14);c+=near*(1+.5*w.u)*Math.exp(-e*e);}c*=side;}            /* they open round you, and close again */
          var px=VX*s-VZ*c,pz=VZ*s+VX*c;
          var on=(w.rank<many||line&&j<nn*.16);A[k]=px;A[k+2]=pz;A[k+1]=on?G.y(px,pz)-A[k+9]*.085:-400;
          var stands=w.kind==='stand'||w.kind==='zebra';A[k+3]=(stands?way:1-way)?0:1;A[k+11]=2;}
        G.move(herd);}
      return {ground:G,moving:true,frame:function(i,k,cur,now,o){
        var a=M[i],b=M[Math.min(M.length-1,i+1)],m=i===M.length-1?0:O.step(.62,1,k),turn=((b.yaw-a.yaw+540)%360)-180,h=O.mix(a.h,b.h,m),y=G.y(0,0);place(a,b,m,i,now,o.dt||.016,(m<.5?a:b).line);lion.off=!(i===5||(i===4&&k>.7)||(i===6&&k<.1));
        var sun=O.sunAt(when(h),LAT,LON),rain=(a.rain||0)*(1-m)+(b.rain||0)*m,passed=Math.round((h-M[0].h)*3600)+(now%60|0);
        return {view:{x:0,z:0,y:y+O.mix(a.up,b.up,m),yaw:a.yaw+turn*m,pitch:O.mix(a.p,b.p,m),fov:O.mix(a.f,b.f,m)},world:{sun:sun,cover:rain*.86,base:640,green:.52,haze:O.mix(15000,27000,O.step(6.5,9,h)),time:o.calm?0:now,wind:.5+rain*.5,dust:O.mix(a.dust,b.dust,m),rain:rain,rainAt:252,lush:.62,dry:[.33,.25,.12]},
          hud:[clock(h),me.num(Math.max(0,Math.min(ALL,Math.round((h-M[0].h)*3600)))),T('of 1,300,000','de 1.300.000')],sound:{wind:.35+rain*.4,dove:i===0?.4:0,gnu:O.clamp(O.mix(a.n,b.n,m)/70,0,1)}};
      }};});}});
  root.querySelector('.sn-pic').addEventListener('click',function(){me.keep(T('I stood in the herd','He estado dentro de la manada'),T('February, the southern Serengeti','Febrero, sur del Serengeti'),'herd-enkiama.jpg',3,.4);});
  window.EnkHerd={M:M};
})();
