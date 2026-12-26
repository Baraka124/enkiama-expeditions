/* The Serengeti from south to north, drawn. Shapes are invented; the order, the ground and who lives on it are not. */
(function(){
  'use strict';
  var root=document.querySelector('.ld');if(!root)return;
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cv=root.querySelector('canvas'),g=cv.getContext('2d'),range=root.querySelector('input'),names=[].slice.call(root.querySelectorAll('.ld-names button'));
  var big=root.querySelector('.ld-big'),say=root.querySelector('.ld-say'),who=root.querySelector('.ld-who'),W=0,H=0,now=-1,hz=0,auto=0;
  var T=[
    ['No trees.','Volcanoes to the south covered this plain in ash. Under the thin soil it set so hard that tree roots cannot pass. So there is grass, and sky, and a calf that can see trouble coming a long way off.','Here because of it: wildebeest calves, gazelles, cheetahs.'],
    ['Islands of stone.','Very old granite, standing out of the grass. The rocks keep shade and hold rainwater, so each one is a small country with its own fig tree, its own lizards and, quite often, its own lion.','Here because of it: lions, hyraxes, bright blue and orange lizards.'],
    ['Lines of water.','In the middle, small rivers draw green lines across the gold. When you see such a line, look up into the branches first. Then look down into the pool. Then hold your nose.','Here because of it: leopards, giraffes, hippos in unreasonable numbers.'],
    ['A forest, briefly.','The west has more rain and darker, heavier ground. Along the Grumeti there is real forest, with black and white monkeys in it that have never needed the plain.','Here because of it: colobus monkeys, crocodiles, and birds that keep out of the sun.'],
    ['Then it folds.','In the north the land rises into hills, the trees come back, and the Mara river cuts through everything. The herds are usually here from July to October. The rest of the year it is wonderfully empty.','Here because of it: elephants, eland, and very patient crocodiles.']];
  var SKY=[['#c9d6cf','#f0dfb4'],['#d9cda6','#f3ddae'],['#cfd2ba','#f1deb1'],['#bccabb','#e9dbb4'],['#c7cbb6','#f2d6a2']];
  var FAR=['#8b9a92','#a39a78','#93997c','#7f917d','#8a9278'],TOPS=['#a9a75a','#c2a254','#b29b52','#7f8a4a','#a08d4c'],LOW=['#48522c','#5a4a26','#3f4526','#27331f','#3c3d22'];
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function hex(h){return [1,3,5].map(function(i){return parseInt(h.substr(i,2),16);});}
  function mix(L,p){var i=clamp(Math.floor(p),0,3),k=clamp(p-i,0,1),a=hex(L[i]),b=hex(L[i+1]);k=k*k*(3-2*k);return 'rgb('+a.map(function(v,j){return Math.round(v+(b[j]-v)*k);}).join(' ')+')';}
  function seeded(s){return function(){s=s*16807%2147483647;return s/2147483647;};}
  function bump(u,c,w){return Math.exp(-Math.pow(Math.abs((u-c)/w),1.45));}
  /* height of the ground above the horizon line, in shares of the height; u is the place, 0 to 5 */
  function rise(u){return .004*Math.sin(u*9)+(W<861?.07:.12)*clamp(u-3.85,0,1)*(1+.55*Math.sin(u*7.3))+.012*bump(u,2.6,.5);}
  function gy(u,z){return hz-rise(u)*H*(1-z)+z*z*(H-hz)*.9;}              /* z: 0 horizon, 1 near the feet */
  var things=[];
  (function(){
    var r=seeded(29),i,u,z;function put(k,u,z,s,o){things.push({k:k,u:u,z:z,s:s||1,o:o||r()});}
    for(i=0;i<620;i++){u=r()*1.02;z=.004+.05*r()+.2*Math.pow(r(),5);if(Math.sin(u*17)+Math.sin(u*41+1)<-.5&&r()<.85)continue;put('gnu',u,z,1);}
    for(i=0;i<11;i++)put('gazelle',.3+r()*.6,.16+r()*.26,1);
    put('cheetah',.74,.27,1);
    [[1.2,.1,.85],[1.5,.2,1.25],[1.9,.12,.75],[1.38,.03,.4],[1.7,.03,.36],[2.05,.04,.42]].forEach(function(k,i){put('kopje',k[0],k[1],k[2],i);});
    for(i=0;i<9;i++)put('acacia',1.05+r()*.95,.02+r()*.1,.7+r()*.5);
    for(i=0;i<40;i++){u=2.02+r()*1.02;put(r()>.45?'fever':'acacia',u,.07+.1*bump(u,2.55,.4)+r()*.05,.8+r()*.8);}
    for(i=0;i<5;i++)put('acacia',2.08+i*.19+r()*.05,.17+r()*.07,.8+r()*.3);
    put('giraffe',2.34,.2,1);put('giraffe',2.39,.21,.86);
    for(i=0;i<150;i++){u=3.02+r()*.98;put(r()>.88?'palm':'forest',u,.0+r()*.2,.62+r()*.62);}
    for(i=0;i<58;i++){u=3.98+r()*1.04;put(r()>.4?'acacia':'bush',u,r()*r()*.34,.45+r()*.55);}
    for(i=0;i<190;i++){u=4.35+r()*.66;put('gnu',u,.02+.09*r(),1);}
    [[4.3,.3,1],[4.335,.305,.84],[4.36,.31,.5]].forEach(function(e){put('elephant',e[0],e[1],e[2]);});
    things.sort(function(a,b){return a.z-b.z;});
  })();
  var blades=[];(function(){var r=seeded(5);for(var i=0;i<5200;i++){var z=Math.sqrt(r());blades.push([r()*5.4-.2,z,r(),r()]);}})();

  function acacia(x,y,s,c){g.strokeStyle=c;g.lineWidth=Math.max(1,s*.055);g.beginPath();g.moveTo(x,y);g.lineTo(x+s*.03,y-s*.5);g.lineTo(x-s*.34,y-s*.76);g.moveTo(x+s*.03,y-s*.5);g.lineTo(x+s*.38,y-s*.78);g.moveTo(x+s*.02,y-s*.5);g.lineTo(x+s*.06,y-s*.8);g.stroke();g.fillStyle=c;g.beginPath();g.moveTo(x-s*.66,y-s*.76);g.quadraticCurveTo(x-s*.3,y-s*1.02,x+s*.05,y-s*1);g.quadraticCurveTo(x+s*.46,y-s*1.02,x+s*.7,y-s*.77);g.quadraticCurveTo(x+s*.3,y-s*.73,x+s*.05,y-s*.77);g.quadraticCurveTo(x-s*.3,y-s*.71,x-s*.66,y-s*.76);g.fill();}
  function blob(x,y,w,h){g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill();}
  function tree(k,x,y,s,o,c){
    if(k==='acacia')return acacia(x,y,s,c);
    if(k==='fever'){g.strokeStyle='#b7a24f';g.lineWidth=Math.max(1,s*.05);g.beginPath();g.moveTo(x,y);g.lineTo(x+s*.04,y-s*.55);g.lineTo(x-s*.2,y-s*.95);g.moveTo(x+s*.04,y-s*.55);g.lineTo(x+s*.24,y-s*1);g.stroke();g.fillStyle=c;blob(x-s*.2,y-s*1,s*.3,s*.15);blob(x+s*.22,y-s*1.08,s*.32,s*.16);blob(x+s*.02,y-s*1.2,s*.28,s*.14);return;}
    if(k==='palm'){g.strokeStyle=c;g.lineWidth=Math.max(1,s*.05);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*.06,y-s*.8,x+s*.02,y-s*1.5);g.stroke();for(var i=0;i<9;i++){var a=-2.9+i*.33;g.beginPath();g.moveTo(x+s*.02,y-s*1.5);g.quadraticCurveTo(x+s*.02+Math.cos(a)*s*.28,y-s*1.5+Math.sin(a)*s*.34,x+s*.02+Math.cos(a)*s*.46,y-s*1.46+Math.sin(a)*s*.14);g.stroke();}return;}
    g.fillStyle=c;if(k==='bush'){blob(x,y-s*.14,s*.3,s*.17);return;}
    g.fillRect(x-s*.035,y-s*.6,s*.07,s*.6);[[0,.85,.46,.36],[-.36,.66,.3,.24],[.38,.7,.32,.26],[.1,1.12,.32,.24],[-.18,1.02,.24,.2]].forEach(function(b){blob(x+b[0]*s,y-b[1]*s,b[2]*s,b[3]*s);});g.fillStyle='rgba(168,178,96,.26)';[[-.1,1.02,.26,.11],[.16,1.24,.2,.09],[-.42,.76,.18,.08],[.34,.84,.2,.08]].forEach(function(b){blob(x+b[0]*s,y-b[1]*s,b[2]*s,b[3]*s);});if(o>.93){g.fillStyle='#14150f';blob(x+s*.2,y-s*.9,s*.035,s*.05);g.fillStyle='#f4eddf';blob(x+s*.2,y-s*.83,s*.014,s*.06);}
  }
  function beast(k,x,y,s,o){                                                /* s = shoulder height in pixels */
    var f=o>.5?1:-1;g.save();g.translate(x,y);g.scale(f*s,s);g.fillStyle='#1b1a13';g.strokeStyle='#1b1a13';g.lineCap='round';
    function legs(a,h,w){g.lineWidth=w;g.beginPath();a.forEach(function(q){g.moveTo(q,-h);g.lineTo(q,0);});g.stroke();}
    if(s<4){g.fillRect(-.6,-1,1.2,.62);g.fillRect(.45,-.95,.35,.5);g.fillRect(-.5,-.5,.14,.5);g.fillRect(.34,-.5,.14,.5);g.restore();return;}
    if(k==='gnu'||k==='gazelle'){var t=k==='gazelle';if(t)g.fillStyle=g.strokeStyle='#6b4722';legs([-.45,-.32,.3,.42],.6,t?.07:.1);blob(0,-.72,.56,t?.2:.27);blob(.34,-.82,.26,t?.18:.27);g.beginPath();g.moveTo(.42,-1);g.lineTo(.86,-.86);g.lineTo(.84,-.62);g.lineTo(.52,-.66);g.fill();g.lineWidth=.06;g.beginPath();g.moveTo(.68,-.92);g.lineTo(t?.62:.86,t?-1.3:-1.06);g.stroke();}
    else if(k==='cheetah'){g.fillStyle='#7a5524';g.strokeStyle='#7a5524';g.beginPath();g.moveTo(-.4,0);g.quadraticCurveTo(-.42,-.5,.02,-.98);g.lineTo(.24,-.9);g.lineTo(.2,0);g.fill();blob(.18,-1.08,.17,.14);g.lineWidth=.07;g.beginPath();g.moveTo(-.36,-.04);g.quadraticCurveTo(-.8,.02,-.95,-.14);g.stroke();}
    else if(k==='lion'){g.fillStyle='#a77a3c';blob(0,-.3,.8,.27);blob(.72,-.52,.26,.24);g.lineWidth=.08;g.strokeStyle='#a77a3c';g.beginPath();g.moveTo(-.75,-.3);g.quadraticCurveTo(-1.1,-.1,-1.05,.2);g.stroke();}
    else if(k==='giraffe'){g.fillStyle='#80551f';g.strokeStyle='#80551f';legs([-.4,-.28,.28,.4],.95,.09);blob(0,-1.08,.52,.24);g.lineWidth=.2;g.beginPath();g.moveTo(.34,-1.15);g.lineTo(.78,-2.2);g.stroke();blob(.92,-2.26,.2,.1);}
    else{g.fillStyle='#5b574a';g.strokeStyle='#5b574a';legs([-.55,-.3,.3,.52],.55,.24);blob(-.06,-.72,.78,.42);blob(.72,-.82,.3,.32);blob(.52,-.78,.22,.3);g.lineWidth=.14;g.beginPath();g.moveTo(.92,-.76);g.quadraticCurveTo(1.12,-.4,1,-.06);g.stroke();}
    g.restore();
  }
  function kopje(x,y,s,o){
    var L=[[-.95,.26,.42],[-.4,.44,.5],[.2,.36,.52],[.72,.24,.38],[-.16,.86,.38],[.34,.76,.3]],top='#a58d6d',dark='#5f4e3b';
    tree('fever',x-s*.5,y-s*.5,s*.62,o,'#4d5630');
    L.forEach(function(b,i){
      var bx=x+b[0]*s,by=y-b[1]*s,r=b[2]*s,rr=seeded(31+i*17+o*101),P=[],n=8,k,a;
      for(k=0;k<n;k++){a=k/n*6.283+.2;var q=.84+rr()*.26;P.push([bx+Math.cos(a)*r*q*1.06,by+Math.sin(a)*r*q*.8]);}
      function path(){g.beginPath();for(k=0;k<n;k++){var u=P[k],v=P[(k+1)%n];if(k)g.quadraticCurveTo(u[0],u[1],(u[0]+v[0])/2,(u[1]+v[1])/2);else g.moveTo((u[0]+v[0])/2,(u[1]+v[1])/2);}g.quadraticCurveTo(P[0][0],P[0][1],(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2);}
      var c=g.createLinearGradient(bx-r*.5,by-r*.9,bx+r*.5,by+r*.9);c.addColorStop(0,'#d3bb92');c.addColorStop(.4,top);c.addColorStop(1,dark);g.fillStyle=c;path();g.fill();
      g.save();path();g.clip();g.strokeStyle='rgba(52,38,26,.34)';g.lineWidth=1;for(k=0;k<3;k++){g.beginPath();var yy=by-r*.4+k*r*.42;g.moveTo(bx-r*1.2,yy+rr()*r*.3);g.quadraticCurveTo(bx,yy-r*.16,bx+r*1.2,yy+rr()*r*.3);g.stroke();}
      g.fillStyle='rgba(60,72,40,.22)';blob(bx-r*.3,by-r*.5,r*.4,r*.12);g.restore();
    });
    if(o===1)beast('lion',x+s*.74,y-s*.56,s*.085,1);
  }
  function river(p,a,b,z,w,c){                                               /* a band of water between two places */
    g.fillStyle=c;g.beginPath();var i,u;for(i=0;i<=60;i++){u=a+(b-a)*i/60;g.lineTo(X(u,p,z),gy(u,z+.02*Math.sin(u*13)));}for(i=60;i>=0;i--){u=a+(b-a)*i/60;g.lineTo(X(u,p,z),gy(u,z+w*Math.sin(Math.PI*i/60)+.02*Math.sin(u*13+.4)));}g.fill();
  }
  function X(u,p,z){return (u-p)*W*(.72+.5*z)-W*.0+W*(.28-.5*z)*.5;}
  function draw(p){
    var i,x,u,s=g.createLinearGradient(0,0,0,hz);s.addColorStop(0,mix(SKY.map(function(q){return q[0];}),p));s.addColorStop(1,mix(SKY.map(function(q){return q[1];}),p));g.fillStyle=s;g.fillRect(0,0,W,H);
    /* far away: the volcanoes that made the south, then hills that grow toward the north */
    g.fillStyle=mix(FAR,p);g.globalAlpha=.55;g.beginPath();g.moveTo(0,hz+4);
    for(x=0;x<=W+8;x+=8){u=p*.4+x/W*.9;g.lineTo(x,hz-H*(.1*bump(u,.2,.16)+.135*bump(u,.52,.1)+.075*bump(u,.8,.2)+.012+.05*clamp(u-1.7,0,1)*(1+.5*Math.sin(u*11))));}g.lineTo(W,hz+4);g.fill();g.globalAlpha=1;
    /* ground */
    var q=g.createLinearGradient(0,hz-H*.1,0,H);q.addColorStop(0,mix(TOPS,p));q.addColorStop(.32,mix(TOPS,p));q.addColorStop(1,mix(LOW,p));g.fillStyle=q;g.beginPath();g.moveTo(0,H);
    for(x=0;x<=W+8;x+=8){u=p+(x-W*.14)/(W*.72);g.lineTo(x,gy(u,0));}g.lineTo(W,H);g.fill();
    /* water: pools in the middle, the Grumeti, the Mara */
    river(p,2.18,2.86,.26,.05,'rgba(196,205,180,.8)');river(p,3,4.02,.34,.12,'#5d6a4c');river(p,3.02,4,.36,.07,'#8a9470');river(p,3.98,5.1,.42,.14,'#6d5633');river(p,4,5.1,.44,.09,'#a98a57');
    /* grass, blade by blade: short in the south, long in the north */
    var tall=6+10*clamp(p,0,4)/4;g.lineWidth=1;
    for(var pass=0;pass<2;pass++){g.strokeStyle=pass?'rgba(250,232,176,.32)':'rgba(30,34,16,.3)';g.beginPath();for(i=pass;i<blades.length;i+=2){var b=blades[i];x=X(b[0],p,b[1]);if(x<-5||x>W+5)continue;var wet=(b[0]>3&&b[1]>.32&&b[1]<.5);if(wet)continue;var y=gy(b[0],b[1]),h=(2+tall*b[1]*1.5)*(.6+b[2]);g.moveTo(x,y);g.lineTo(x+(b[3]-.4)*h*.5,y-h);}g.stroke();}
    var sc=H/900*(W<861?.74:1);
    things.forEach(function(t){x=X(t.u,p,t.z);if(x<-W*.3||x>W*1.3)return;var y=gy(t.u,t.z),d=.16+1.25*t.z;
      if(t.k==='kopje')kopje(x,y,t.s*(70+170*t.z)*sc,t.o);
      else if(/acacia|fever|palm|forest|bush/.test(t.k))tree(t.k,x,y,t.s*128*(.2+d)*sc,t.o,t.k==='forest'?(t.z<.12?'#3f5238':'#26371f'):t.z<.08?'#59663f':'#36431f');
      else beast(t.k,x,y,({gnu:17,gazelle:13,cheetah:17,giraffe:34,elephant:46}[t.k])*t.s*(.015+1.75*t.z+.1)*sc*1.5,t.o);});
    /* hippos: two bumps and an opinion */
    [[2.42,.29],[2.47,.295],[2.55,.285],[2.6,.3],[2.7,.29]].forEach(function(h){x=X(h[0],p,h[1]);var y=gy(h[0],h[1]);g.fillStyle='#4b4438';blob(x,y,13*sc,5*sc);blob(x+15*sc,y+1,6*sc,3.4*sc);});
    [[3.5,.41],[4.62,.5]].forEach(function(h){x=X(h[0],p,h[1]);var y=gy(h[0],h[1]);g.fillStyle='#39402a';g.beginPath();g.moveTo(x-46*sc,y);g.quadraticCurveTo(x-10*sc,y-9*sc,x+18*sc,y-5*sc);g.lineTo(x+48*sc,y-1);g.quadraticCurveTo(x,y+5*sc,x-46*sc,y);g.fill();});
    var f=g.createLinearGradient(0,H*.74,0,H);f.addColorStop(0,'rgba(18,26,16,0)');f.addColorStop(1,'rgba(18,26,16,.82)');g.fillStyle=f;g.fillRect(0,H*.74,W,H*.26);
  }
  function paint(){
    var p=+range.value,n=Math.round(p);draw(p);range.style.setProperty('--p',p/4*100+'%');range.setAttribute('aria-valuetext',names[n].textContent+'. '+T[n][0]);
    if(n!==now){now=n;big.textContent=T[n][0];say.textContent=T[n][1];who.textContent=T[n][2];names.forEach(function(b,i){b.setAttribute('aria-pressed',String(i===n));});}
  }
  function size(){var r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;hz=H*(W<861?.66:.6);cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);}
  function go(to,ms){var from=+range.value,my=++auto,t0=0;if(calm||!ms){range.value=to;paint();return;}requestAnimationFrame(function step(t){if(my!==auto)return;t0=t0||t;var k=clamp((t-t0)/ms,0,1),e=k*k*(3-2*k);range.value=from+(to-from)*e;paint();if(k<1)requestAnimationFrame(step);});}
  range.addEventListener('input',function(){auto++;paint();});
  names.forEach(function(b,i){b.addEventListener('click',function(){go(i,900+350*Math.abs(i-range.value));});});
  var drag=null;cv.addEventListener('pointerdown',function(e){if(e.button)return;auto++;drag=[e.clientX,+range.value];cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',function(e){if(!drag)return;range.value=drag[1]-(e.clientX-drag[0])/W*1.25;paint();});
  ['pointerup','pointercancel'].forEach(function(n){cv.addEventListener(n,function(){drag=null;});});
  range.value=0;size();paint();
  addEventListener('resize',function(){size();paint();});
  window.EnkiamaLand={go:go};
})();
