/* A whole day at one place. The reader moves the sun.
     sun, dusk     true height for the date and place (same formulas as place-sim.js)
     faces         looking south the sun travels left to right, looking north right to left
     sea           the real tide of that day, five tides fitted to published tables
     elephants     the outline of a real herd, from a film taken by an Enkiama traveller's phone
   Without scripts, or for those who ask for calm on a small window, the day is a plain list. */
(function(){
  'use strict';
  var pd=document.querySelector('.pd');if(!pd)return;
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,R=Math.PI/180,D=pd.dataset;
  var cv=pd.querySelector('canvas'),g=cv.getContext('2d'),list=pd.querySelector('.pd-list'),items=[].slice.call(list.children);
  if(!g)return;
  var T=items.map(function(li){var t=li.querySelector('time').getAttribute('datetime').split(':');return +t[0]*60+ +t[1];});
  var FROM=T[0],TO=T[T.length-1],LAST=T.length-1,RISE=+D.rise,SET=+D.set,lat=+D.lat,lon=+D.lon,zero=Date.parse(D.date+'T00:00:00+03:00'),north=D.faces==='north';
  var W=0,H=0,phone=false,now=T[0],goal=null,on=-1,seen=false,frame=0;
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function mix(a,b,k){return a+(b-a)*k;}
  function rgb(a,b,k){return 'rgb('+a.map(function(v,i){return Math.round(mix(v,b[i],k));}).join(' ')+')';}
  function ease(x,a,b){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);}
  function clock(m){m=Math.round(m);return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);}
  function seeded(s){return function(){s=s*16807%2147483647;return s/2147483647;};}
  function height(m){
    var n=(zero+m*6e4)/864e5-10957.5,a=(357.528+.9856003*n)*R,l=(280.46+.9856474*n+1.915*Math.sin(a)+.02*Math.sin(2*a))*R,e=(23.439-4e-7*n)*R;
    var ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),dec=Math.asin(Math.sin(e)*Math.sin(l)),h=(280.46062+360.98564737*n+lon)*R-ra,p=lat*R;
    return Math.asin(Math.sin(p)*Math.sin(dec)+Math.cos(p)*Math.cos(dec)*Math.cos(h))/R;
  }
  function tide(m){
    var n=(zero+m*6e4)/864e5-10957.5,q=360*n,s=218.316+13.1763965*n,h=280.466+.98564736*n,p=83.353+.11140353*n;
    var w=function(a,d,x){return a*Math.cos((x-d)*R);};
    return w(1.17,23.5,2*q-2*s+2*h)+w(.569,61.6,2*q)+w(.155,61.6,2*q+2*h)+w(.257,10.5,2*q-3*s+2*h+p)+w(.196,84.9,q+h)+w(-.065,84.9,q-h)+w(.109,283,q-2*s+h);
  }

  /* sky by the sun's height: [degrees, top, horizon, land, stars] */
  var SKY=[[-20,[8,15,12],[28,42,34],[9,16,14],1],[-10,[17,28,22],[56,50,42],[12,21,18],.75],[-5,[38,50,42],[150,86,58],[24,31,24],.15],[0,[74,86,74],[226,136,78],[58,52,34],0],[8,[112,124,104],[240,186,124],[104,94,58],0],[25,[124,140,114],[226,212,174],[132,122,76],0],[90,[116,134,108],[206,210,184],[142,132,82],0]];
  function sky(h){var i=0;while(i<SKY.length-2&&h>SKY[i+1][0])i++;var a=SKY[i],b=SKY[i+1],k=clamp((h-a[0])/(b[0]-a[0]),0,1);return {top:rgb(a[1],b[1],k),low:rgb(a[2],b[2],k),land:rgb(a[3],b[3],k),stars:mix(a[4],b[4],k),day:clamp((h+8)/24,0,1)};}

  /* pictures, tinted by the hour */
  var pics={},tints={};
  function pic(n){if(!pics[n]){var i=new Image();i.onload=function(){i.ok=true;wake();};i.src=(document.documentElement.lang==='es'?'../':'')+'assets/images/day/'+n+'.webp';pics[n]=i;}return pics[n];}
  function tinted(n,w,h,color,mode,strength){
    var i=pic(n);if(!i.ok)return null;w=Math.round(w);h=Math.round(h);
    var t=tints[n]||(tints[n]={c:document.createElement('canvas')}),key=[w,h,color,strength].join();
    if(t.key!==key){t.key=key;t.c.width=w;t.c.height=h;var c=t.c.getContext('2d');c.drawImage(i,0,0,w,h);c.globalCompositeOperation=mode;c.globalAlpha=strength;c.fillStyle=color;c.fillRect(0,0,w,h);}
    return t.c;
  }
  function land(hz,s,deep){var q=g.createLinearGradient(0,hz,0,H);q.addColorStop(0,s.land);q.addColorStop(deep||.6,'rgb(12 21 17)');g.fillStyle=q;g.fillRect(0,hz,W,H-hz);}
  function ink(s){return rgb([7,12,10],[34,36,24],s.day);}

  /* one wildebeest, facing right, one unit high at the shoulder */
  function gnu(x,y,u,step){
    g.save();g.translate(x,y);g.scale(u,u);g.beginPath();
    g.moveTo(-.86,-.72);g.quadraticCurveTo(-.4,-.92,.08,-.95);g.quadraticCurveTo(.42,-1.12,.62,-.96);g.quadraticCurveTo(.86,-.9,.98,-.62);g.lineTo(1.03,-.4);g.lineTo(.9,-.38);g.lineTo(.74,-.62);g.lineTo(.6,-.34);g.quadraticCurveTo(.2,-.34,-.2,-.42);g.quadraticCurveTo(-.6,-.42,-.8,-.5);g.closePath();g.fill();
    g.lineWidth=.1;g.beginPath();[[.42,step],[.52,-step],[-.68,-step],[-.6,step]].forEach(function(l){g.moveTo(l[0],-.46);g.lineTo(l[0]+l[1]*.24,0);});g.stroke();
    g.lineWidth=.06;g.beginPath();g.moveTo(-.84,-.7);g.quadraticCurveTo(-1.02,-.5,-.96,-.2);g.moveTo(.74,-.94);g.quadraticCurveTo(.98,-1.04,.94,-1.2);g.moveTo(.68,-.95);g.quadraticCurveTo(.6,-1.12,.76,-1.18);g.stroke();g.restore();
  }
  var r=seeded(7),herd=[],i;
  for(i=0;i<150;i++){var z=Math.pow(r(),1.7);herd.push({x:r()*1.5-.25,z:z,v:.4+r()*.8,s:r()*6,calf:r()<.2});}
  herd.sort(function(a,b){return a.z-b.z;});
  var bush=[];for(i=0;i<46;i++)bush.push([r(),r()]);

  var scenes={
    plain:{hz:[.52,.42],draw:function(hz,s,m,t){
      land(hz,s,.75);
      /* a granite island, far off on the left */
      g.fillStyle=ink(s);var kx=W*(phone?.16:.13),k=phone?.62:1;
      [[-58,0,34,22],[-22,0,46,40],[26,0,40,30],[62,0,26,16],[4,-26,24,20]].forEach(function(b){g.beginPath();g.ellipse(kx+b[0]*k,hz+4+b[1]*k,b[2]*k,b[3]*k,0,0,7);g.fill();});
      var tr=tinted('elephants',1024*.42*k,283*.42*k,ink(s),'source-in',1);if(tr)g.drawImage(tr,170*tr.width/2048,52*tr.height/566,590*tr.width/2048,258*tr.height/566,kx-86*k,hz-88*k,590*tr.width/2048,258*tr.height/566);
      /* the herd: far animals on the skyline, near ones lower and larger. They walk in the cool, stand at noon */
      var go=ease(m,350,430)*(1-ease(m,640,720))+ease(m,930,1000);
      herd.forEach(function(a){
        var u=mix(phone?5:7,phone?17:27,a.z),y=hz+2+a.z*(H-hz)*(phone?.17:.2)+u*.7,x=((a.x+(m-FROM)/9000*a.v+2.5)%1.5-.25)*W,q=rgb([7,12,10],[mix(66,38,a.z),mix(62,34,a.z),mix(44,26,a.z)],s.day);
        var st=calm?.5:Math.sin(t/230*a.v+a.s)*go;g.fillStyle=g.strokeStyle=q;gnu(x,y,u,st);
        if(a.calf&&a.z>.25&&m>470)gnu(x-u*1.6,y+u*.1,u*.55,st);
      });
    }},
    crater:{hz:[.56,.46],draw:function(hz,s,m,t){
      /* the wall all round, about six hundred metres of it */
      var top=function(x){var q=x/W;return hz-H*(phone?.115:.17)*(1+.16*Math.sin(q*3.4+.6)+.07*Math.sin(q*9+2)+.025*Math.sin(q*23));};
      var h=height(m),up=ease(h,-1.5,3.5),g1=g.createLinearGradient(0,hz-H*.21,0,hz);
      var lit=rgb([12,22,20],[88,104,66],s.day),shade=rgb([8,15,14],[30,48,40],s.day);
      g1.addColorStop(0,lit);g1.addColorStop(clamp(up*1.05,.02,.98),lit);g1.addColorStop(clamp(up*1.05+.12,.04,1),shade);g1.addColorStop(1,up>=1?lit:shade);
      g.beginPath();g.moveTo(0,hz+2);for(var x=0;x<=W+6;x+=6)g.lineTo(x,top(x));g.lineTo(W,hz+2);g.fillStyle=g1;g.fill();
      /* spurs and gullies: each has a lit side and a shaded side */
      g.save();g.clip();var N=phone?6:11;for(var n0=0;n0<N;n0++){var b0=bush[n0],cx0=(n0+.2+b0[0]*.6)/N*W,y0=top(clamp(cx0,0,W))+H*(.012+b0[1]*.05),wd=W/N*(.9+b0[1]*.6),f0=g.createLinearGradient(cx0-wd,0,cx0+wd,0);f0.addColorStop(0,'rgba(0,0,0,0)');f0.addColorStop(m<730?.56:.44,'rgba(6,16,12,.26)');f0.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f0;g.beginPath();g.moveTo(cx0,y0);g.quadraticCurveTo(cx0-wd*.2,mix(y0,hz,.6),cx0-wd,hz);g.lineTo(cx0+wd,hz);g.quadraticCurveTo(cx0+wd*.25,mix(y0,hz,.55),cx0,y0);g.fill();}g.restore();
      land(hz,s,.7);
      /* the soda lake */
      var l=g.createLinearGradient(0,hz,0,hz+H*.06);l.addColorStop(0,s.low);l.addColorStop(1,s.top);g.fillStyle=l;g.globalAlpha=.75;g.beginPath();g.ellipse(W*(phone?.7:.66),hz+H*.028,W*(phone?.3:.2),H*.011,0,0,7);g.fill();g.globalAlpha=1;
      /* cloud comes over the rim at night and leaves in the morning */
      var c=(1-ease(m,440,560))+ease(m,1090,1180)*.8,n;if(c>.01)for(n=0;n<16;n++){var cx=((bush[n][0]+(calm?0:t/420000))%1.2-.1)*W,cy=top(clamp(cx,0,W))+H*(.01+bush[n][1]*.05),q=g.createRadialGradient(cx,cy,0,cx,cy,W*.12);q.addColorStop(0,'rgba(200,208,204,'+(.3*c*(.25+s.day*.75))+')');q.addColorStop(1,'rgba(200,208,204,0)');g.fillStyle=q;g.save();g.translate(0,cy*.72);g.scale(1,.28);g.fillRect(cx-W*.12,cy-W*.14,W*.24,W*.28);g.restore();}
    }},
    elephants:{hz:[.55,.45],draw:function(hz,s,m,t){
      land(hz,s,.7);
      var w=phone?W*2.05:Math.max(W*.96,H*1.35),h=w*566/2048,c=tinted('elephants',w,h,ink(s),'source-in',1);
      /* they come down in the morning, and cross again at sunset */
      var a=ease(m,T[2]-110,T[2]+10),b=ease(m,T[4]+20,T[5]+10),x=mix(W*.62,phone?-W*.28:W*.03,a)-b*W*(phone?.42:.0);
      if(c)g.drawImage(c,Math.round(x),Math.round(hz-h*.692));
      g.strokeStyle=ink(s);g.lineWidth=1.3;g.beginPath();var q=seeded(5);for(var n=0;n<(phone?260:620);n++){var gx=q()*W,gy=hz+h*.17+q()*H*.09,gl=5+q()*13;g.moveTo(gx,gy);g.quadraticCurveTo(gx+1,gy-gl*.6,gx+(q()-.3)*7,gy-gl);}g.stroke();
    }},
    mountain:{hz:[.6,.48],draw:function(hz,s,m,t){
      var w=phone?W*1.9:Math.max(W*1.04,H*1.35),h=w*.45,h0=height(m),night=1-ease(h0,-9,9),pink=ease(h0,-4,1)*(1-ease(h0,3,11));
      var c=tinted('kilimanjaro',w,h,rgb([12,22,17],[150,62,52],pink),'source-atop',Math.max(night*.86*(1-pink*.45),pink*.3).toFixed(2)),x=(W-w)*(phone?.5:.5),y=hz-Math.min(h*.8,hz-H*(phone?.2:.17));
      if(c){g.drawImage(c,Math.round(x),Math.round(y));}
      /* cloud: thin at dawn, heavy at midday, thin again before dark */
      var k=ease(m,510,660)*(1-ease(m,SET-75,SET-5)),q=seeded(3),n;
      for(n=0;n<34;n++){var cx=((q()+(calm?0:t/520000))%1.3-.15)*W,cy=y+h*(.12+q()*.6),v=W*(phone?.3:.15)*(.6+q()*.8),f=g.createRadialGradient(cx,0,0,cx,0,v),al=(k*.62+.05)*(.3+.7*s.day);f.addColorStop(0,'rgba(236,232,220,'+al+')');f.addColorStop(1,'rgba(236,232,220,0)');g.save();g.translate(0,cy);g.scale(1,.34);g.fillStyle=f;g.fillRect(cx-v,-v,v*2,v*2);g.restore();}
      /* the forest and the farms, from the terrace */
      var gr=g.createLinearGradient(0,hz-H*.05,0,H);gr.addColorStop(0,rgb([9,18,16],[44,70,50],s.day));gr.addColorStop(.55,'rgb(12 21 17)');g.fillStyle=gr;g.beginPath();g.moveTo(0,H);
      for(var X=0;X<=W+8;X+=8)g.lineTo(X,hz-H*.016-Math.abs(Math.sin(X*.021+1))*H*.013-Math.abs(Math.sin(X*.0073))*H*.02);g.lineTo(W,H);g.fill();
      /* lights in Moshi */
      if(night>.4){var z2=seeded(12);for(n=0;n<40;n++){g.fillStyle='rgba(255,210,140,'+((night-.4)*1.3*(.4+z2()*.6))+')';g.beginPath();g.arc(z2()*W,hz+H*(.012+z2()*.07),1+z2()*1.3,0,7);g.fill();}}
    }},
    sea:{hz:[.5,.4],draw:function(hz,s,m,t,sx,sy,h){
      var e=mix(H*(phone?.66:.74),H*(phone?.52:.6),clamp((1.7-tide(m))/3,0,1));
      var sand=g.createLinearGradient(0,hz,0,H);sand.addColorStop(0,rgb([26,32,32],[196,184,152],s.day));sand.addColorStop(.62,rgb([14,22,20],[84,84,66],s.day));sand.addColorStop(1,'rgb(14 23 20)');g.fillStyle=sand;g.fillRect(0,hz,W,H-hz);
      var edge=function(x){return e+Math.sin(x/W*5+1)*H*.009+Math.sin(x/W*14+(calm?0:t/1500))*H*.003;};
      var sea=g.createLinearGradient(0,hz,0,e);sea.addColorStop(0,h<14?s.low:rgb([12,28,24],[52,112,104],s.day));sea.addColorStop(.3,rgb([14,34,28],[62,124,112],s.day));sea.addColorStop(1,rgb([24,48,50],[142,204,192],s.day));
      g.beginPath();g.moveTo(0,hz);g.lineTo(W,hz);for(var x=W;x>=-8;x-=8)g.lineTo(x,edge(x));g.closePath();g.fillStyle=sea;g.fill();
      g.save();g.clip();
      /* the sun, or the moon, on the water */
      var moon=m>SET,q=seeded(17),lx=moon?mx(m):sx,al=moon?.55*ease(m,SET+5,SET+60):clamp(1-(h-4)/26,0,1)*(h>-2?1:0);
      if(al>.01)for(var n=0;n<120;n++){var k=q(),y=hz+(e-hz)*k,w=(6+k*46)*(.4+q())*(phone?.6:1),d=(q()-.5)*(30+k*170)*(phone?.6:1);g.fillStyle=(moon?'rgba(240,236,214,':'rgba(255,206,140,')+al*(.16+.5*q()*(calm?.7:.5+.5*Math.sin(t/300+n)))+')';g.fillRect(lx+d-w/2,y,w,1.4+k*2);}
      g.restore();
      g.strokeStyle='rgba(255,255,255,'+(.16+.6*s.day)+')';g.lineWidth=3;g.beginPath();for(x=0;x<=W;x+=8)g.lineTo(x,edge(x));g.stroke();
      var bw=phone?W*.62:W*.3,bh=bw*307/1020,by=hz+(H*(phone?.52:.6)-hz)*.42,c=tinted('boat',bw,bh,rgb([6,12,12],[22,40,40],s.day),'source-in',1),bx=W*(phone?.3:.56);
      if(c){g.save();g.translate(bx+bw/2,by+(calm?0:Math.sin(t/1100)*2.4)+bh*.2);g.rotate(calm?0:Math.sin(t/1700)*.008);g.drawImage(c,-bw/2,-bh*.83);g.restore();}
    }}
  };
  var scene=scenes[D.scene];if(!scene)return;
  /* the full moon crosses the way the sun did, half a day later */
  function mx(m){var d=(m-SET+8)/(SET-RISE);return W*(north?.9-.8*d:.1+.8*d);}

  function draw(t){
    var m=now,h=height(m),s=sky(h),hz=H*scene.hz[phone?1:0],d=(m-RISE)/(SET-RISE);
    g.setTransform(cv.width/W,0,0,cv.height/H,0,0);g.globalAlpha=1;
    var q=g.createLinearGradient(0,0,0,hz);q.addColorStop(0,s.top);q.addColorStop(1,s.low);g.fillStyle=q;g.fillRect(0,0,W,H);
    if(s.stars>.02){var z=seeded(9),n=Math.round(W*hz/1900);for(var i=0;i<n;i++){var a=Math.pow(z(),6),x=z()*W,y=z()*hz;g.fillStyle='rgba(255,246,226,'+s.stars*(.28+z()*.5+a*.2)*clamp((hz-y)/(hz*.3),0,1)+')';g.beginPath();g.arc(x,y,.5+a*1.5,0,7);g.fill();}}
    var sx=W*(north?.9-.8*d:.1+.8*d),low=D.scene==='crater'?hz-H*(phone?.115:.17):hz,sy=low-Math.sin(clamp(h,-12,90)*R)*(low-H*.13),rad=clamp(W*.026,20,40);
    if(D.scene==='sea'&&m>SET-6){var x2=mx(m),y2=hz-ease(m,SET-6,SET+260)*hz*.72,w=ease(m,SET-6,SET+30);g.fillStyle='rgba(248,240,214,'+w+')';g.beginPath();g.arc(x2,y2,rad*.86,0,7);g.fill();g.fillStyle='rgba(200,190,164,'+w*.4+')';[[-.3,-.2,.24],[.25,.12,.3],[-.1,.4,.17]].forEach(function(c){g.beginPath();g.arc(x2+c[0]*rad*.86,y2+c[1]*rad*.86,c[2]*rad*.86,0,7);g.fill();});}
    if(h>-6){var gl=g.createRadialGradient(sx,sy,0,sx,sy,rad*9);gl.addColorStop(0,'rgba(255,222,160,.62)');gl.addColorStop(.25,'rgba(255,206,140,.24)');gl.addColorStop(1,'rgba(255,200,130,0)');g.fillStyle=gl;g.fillRect(0,0,W,hz);g.fillStyle='#fff1d0';g.beginPath();g.arc(sx,sy,rad,0,7);g.fill();}
    hold.x=sx;hold.y=sy;hold.up=h>-1;
    scene.draw(hz,s,m,t,sx,sy,h);
    /* the words stand on the dark ground */
    q=g.createLinearGradient(0,hz,0,H);q.addColorStop(0,'rgba(10,18,15,0)');q.addColorStop(phone?.3:.42,'rgba(10,18,15,.72)');q.addColorStop(1,'rgba(10,18,15,.94)');g.fillStyle=q;g.fillRect(0,hz,W,H-hz);
    if(!dayed){q=g.createLinearGradient(0,0,0,hz);q.addColorStop(0,'rgba(8,14,14,.5)');q.addColorStop(1,'rgba(8,14,14,0)');g.fillStyle=q;g.fillRect(0,0,W,hz);}
  }

  /* the hand */
  var hold={x:0,y:0,up:false},dayed=false;
  var nowBox=document.createElement('div'),face=document.createElement('div'),hand=document.createElement('div');
  nowBox.className='pd-now';face.className='pd-clock';face.setAttribute('aria-hidden','true');hand.className='pd-hand';
  hand.innerHTML='<input type="range" min="0" max="'+LAST*100+'" step="1" aria-label="Time of day"><div class="pd-times" role="group" aria-label="Moments of the day"></div>';
  var body=pd.querySelector('.pd-body'),range=hand.firstChild,times=hand.lastChild;
  body.appendChild(nowBox);nowBox.appendChild(face);nowBox.appendChild(list);body.appendChild(hand);
  var tabs=T.map(function(m,n){var b=document.createElement('button');b.type='button';b.textContent=clock(m);b.style.left=n/LAST*100+'%';b.addEventListener('click',function(){touched=true;go(m);});times.appendChild(b);return b;});
  var touched=false,sliding=false;
  /* minutes <-> place on the slider: every moment gets the same length of road */
  function where(m){var n=0;while(n<LAST-1&&m>=T[n+1])n++;return n+clamp((m-T[n])/(T[n+1]-T[n]),0,1);}
  function when(w){var n=Math.min(LAST-1,Math.floor(w));return T[n]+(T[n+1]-T[n])*(w-n);}
  function put(m){
    now=clamp(m,FROM,TO);var c=Math.round(now);face.textContent=clock(c);var w=where(now);if(!sliding)range.value=Math.round(w*100);range.style.setProperty('--p',w/LAST*100+'%');
    var n=0;while(n<T.length-1&&c>=T[n+1]-Math.min(25,(T[n+1]-T[n])*.35))n++;
    if(n!==on){on=n;items.forEach(function(li,i){li.classList.toggle('on',i===n);});tabs.forEach(function(b,i){if(i===n)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});}
    range.setAttribute('aria-valuetext',clock(c)+'. '+items[n].querySelector('h3').textContent);
    var d=c>T[0]+20;if(d!==dayed){dayed=d;pd.classList.toggle('pd-day',d);}
  }
  function go(m){if(calm){put(m);wake();}else{goal={from:now,to:m,t:0,ms:clamp(Math.abs(m-now)*9,700,3200)};wake();}}
  function loop(t){
    frame=0;if(goal){if(!goal.t)goal.t=t;var k=clamp((t-goal.t)/goal.ms,0,1);put(mix(goal.from,goal.to,k*k*(3-2*k)));if(k===1)goal=null;}
    draw(t);if(seen&&!calm&&!document.hidden)wake();
  }
  function wake(){if(!frame&&W)frame=requestAnimationFrame(loop);}
  range.addEventListener('input',function(){touched=true;goal=null;sliding=true;put(when(range.value/100));sliding=false;wake();});
  /* take the sun itself */
  function point(e){var b=cv.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top};}
  cv.addEventListener('pointerdown',function(e){
    var p=point(e),near=hold.up&&Math.hypot(p.x-hold.x,p.y-hold.y)<90;if(e.pointerType!=='mouse'&&!near)return;
    touched=true;goal=null;hold.on=true;hold.from=p.x;hold.m=now;cv.setPointerCapture(e.pointerId);pd.classList.add('pd-hold');if(near)cv.style.touchAction='none';e.preventDefault();
  });
  cv.addEventListener('pointermove',function(e){if(!hold.on)return;var p=point(e);put(hold.m+(p.x-hold.from)/(W*.8)*(SET-RISE)*(north?-1:1));wake();});
  ['pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,function(){hold.on=false;pd.classList.remove('pd-hold');cv.style.touchAction='';});});

  function size(){
    var live=innerHeight>=520;pd.classList.toggle('pd-live',live);face.hidden=hand.hidden=!live;if(!live){W=0;return;}
    W=pd.clientWidth;H=pd.clientHeight;phone=W<=860;var q=Math.min(phone?2:1.6,devicePixelRatio||1);cv.width=W*q;cv.height=H*q;tints={};
    put(now);wake();
  }
  addEventListener('resize',size);
  new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen)wake();}).observe(pd);
  /* it starts by itself once: from the dark to sunrise, then it is yours */
  new IntersectionObserver(function(e,o){if(!e[0].isIntersecting)return;o.disconnect();if(!touched&&!calm)setTimeout(function(){if(!touched)go(RISE+4);},1600);},{threshold:.6}).observe(pd);
  document.addEventListener('visibilitychange',wake);
  size();put(T[0]);
  window.EnkiamaPlaceDay={at:function(m){touched=true;goal=null;put(m);draw(performance.now());},height:height,tide:tide,times:T};
})();
