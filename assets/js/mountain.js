/* Kilimanjaro: the shape of each climb, the belts of the mountain, and the bag. Heights and rain are published figures; the drawing is ours. */
(function(){
  'use strict';
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function mix(a,b,k){return a+(b-a)*k;}
  function ease(k){return k*k*(3-2*k);}
  function rnd(s){return function(){s=s*16807%2147483647;return s/2147483647;};}
  function num(v){return Math.round(v).toLocaleString('en-GB');}
  function air(h){return Math.exp(6.63268-.1112*h/1000-.00149*h*h/1e6)/760;}                     /* John West's model atmosphere, 1996 */
  function facts(box,L){box.textContent='';L.forEach(function(f){var d=document.createElement('div'),a=document.createElement('dt'),b=document.createElement('dd');a.textContent=f[0];b.textContent=f[1];if(f[2])d.className='far';d.append(a,b);box.append(d);});}
  function stage(root,draw,measure){
    var cv=root.querySelector('canvas'),g=cv.getContext('2d'),s={g:g,W:0,H:0,seen:false};
    s.size=function(){var r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);s.W=r.width;s.H=r.height;cv.width=s.W*d;cv.height=s.H*d;g.setTransform(d,0,0,d,0,0);if(measure)measure(s);draw(s);};
    addEventListener('resize',s.size);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(s.size);
    new IntersectionObserver(function(e){s.seen=e[0].isIntersecting;if(s.seen&&s.wake)s.wake();}).observe(root);
    return s;
  }

  /* 1. Night by night: the line of beds and high points is the mountain */
  var N=document.querySelector('.mt[data-mt=nights]');
  if(N)(function(){
    var D=JSON.parse(document.getElementById('mtNights').textContent),A=D.advice,range=N.querySelector('input'),picks=[].slice.call(N.querySelectorAll('.mt-pick button')),big=N.querySelector('.mt-big'),say=N.querySelector('.mt-say'),box=N.querySelector('.mt-facts'),top=N.querySelector('.mt-top'),hand=N.querySelector('.mt-hand');
    var R=D.routes[0],from=null,at=0,to=0,morph=1,raf=0,last=0,y0=0,y1=0,stars=[],hatch=[],r=rnd(77),i;
    for(i=0;i<190;i++)stars.push([r(),r(),r()]);for(i=0;i<420;i++)hatch.push([r(),r(),r()]);
    function step(k,n){var h=n[1],p=k?R.nights[k-1][1]:0,g=h-Math.max(p,A.above);return {up:k?h-p:null,far:h>A.above&&g>A.step+A.rounding,g:g};}
    function shape(Q){                                                       /* points: gate, high points, beds, gate; x in days */
      var P=[[0,Q.start[1]]],n=Q.nights.length;Q.nights.forEach(function(t,k){if(t[3])P.push([k+(t[3]===5895?.42:.55),t[3]]);P.push([k+1,t[1]]);});P.push([n+1,Q.end[1]]);
      P.forEach(function(p){p[0]/=n+1;});
      var m=P.map(function(p,k){if(!k||k===P.length-1)return 0;var a=(p[1]-P[k-1][1])/(p[0]-P[k-1][0]),b=(P[k+1][1]-p[1])/(P[k+1][0]-p[0]);return a*b<=0?0:2*a*b/(a+b);}),L=[],j=0;
      for(var q=0;q<=300;q++){var x=q/300;while(j<P.length-2&&x>P[j+1][0])j++;var w=P[j+1][0]-P[j][0],t=(x-P[j][0])/w,t2=t*t,t3=t2*t;L.push((2*t3-3*t2+1)*P[j][1]+(t3-2*t2+t)*w*m[j]+(3*t2-2*t3)*P[j+1][1]+(t3-t2)*w*m[j+1]);}
      return L;
    }
    var cur=shape(R),old=cur;
    function hAt(x){var q=clamp(x,0,1)*300,a=Math.floor(q),b=Math.min(300,a+1),e=ease(morph);function v(L){return mix(L[a],L[b],q-a);}return mix(v(old),v(cur),e);}
    var S=stage(N,draw,function(s){                                           /* keep the peak under the longest text */
      var a=N.getBoundingClientRect().top,b=0,k=to;top.style.minHeight='';D.routes.forEach(function(Q){Q.nights.forEach(function(n){big.textContent=n[0];say.textContent=n[2];b=Math.max(b,top.getBoundingClientRect().height);});});
      top.style.minHeight=Math.ceil(b)+'px';y0=top.getBoundingClientRect().bottom-a+70;y1=range.getBoundingClientRect().top-a-26;if(y1-y0<150)y0=y1-150;words(k);});
    function Y(h){return y1-(h-1500)/(5895-1500)*(y1-y0);}
    function draw(s){
      var g=s.g,W=s.W,H=s.H,pad=W<861?22:Math.max(22,W*.04),X=function(x){return pad+x*(W-2*pad);},x,k,q;
      var sky=g.createLinearGradient(0,0,0,y1);sky.addColorStop(0,'#0c1620');sky.addColorStop(.62,'#1b3036');sky.addColorStop(1,'#5d5a4a');g.fillStyle=sky;g.fillRect(0,0,W,H);
      g.fillStyle='#fbf3e2';stars.forEach(function(t){g.globalAlpha=.16+.5*t[2];g.fillRect(t[0]*W,t[1]*y1*.86,1+t[2],1+t[2]);});g.globalAlpha=1;
      function path(d){g.beginPath();g.moveTo(-4,H);g.lineTo(-4,Y(hAt(0))+d);for(q=0;q<=300;q+=2)g.lineTo(X(q/300),Y(hAt(q/300))+d);g.lineTo(W+4,Y(hAt(1))+d);g.lineTo(W+4,H);g.closePath();}
      var f=g.createLinearGradient(0,Y(5895),0,Y(1500));[[5895,'#f3efe4'],[5550,'#d6cfc0'],[5250,'#8f7f6b'],[4400,'#6e5843'],[3900,'#6c6238'],[3200,'#4b5a33'],[2850,'#264430'],[1500,'#152a1f']].forEach(function(c){f.addColorStop(clamp((5895-c[0])/4395,0,1),c[1]);});
      path(0);g.fillStyle=f;g.fill();g.save();g.clip();
      g.lineWidth=1;hatch.forEach(function(t){x=X(t[0]);var top=Y(hAt(t[0])),y=top+6+t[1]*t[1]*(H-top),l=18+t[2]*54;g.strokeStyle=t[2]>.5?'rgba(251,243,226,.1)':'rgba(8,14,10,.22)';g.beginPath();g.moveTo(x-l,y+l*.34);g.quadraticCurveTo(x,y-l*.1,x+l,y+l*.42);g.stroke();});
      var d=g.createLinearGradient(0,y1-60,0,H);d.addColorStop(0,'rgba(13,23,18,0)');d.addColorStop(.35,'rgba(13,23,18,.94)');d.addColorStop(1,'#0d1712');g.fillStyle=d;g.fillRect(0,y1-60,W,H);g.restore();
      /* beds */
      var n=R.nights.length;g.globalAlpha=ease(clamp(morph*2-1,0,1));g.textAlign='center';g.font='500 '+(W<861?15:17)+'px "Instrument Sans"';
      R.nights.forEach(function(t,k){x=X((k+1)/(n+1));var y=Y(hAt((k+1)/(n+1))),on=clamp(1-Math.abs(at-k),0,1),z=(W<861?6:8)+on*4;
        if(on>0){var h=g.createRadialGradient(x,y-6,0,x,y-6,64);h.addColorStop(0,'rgba(255,214,140,'+(.75*on)+')');h.addColorStop(1,'rgba(255,214,140,0)');g.fillStyle=h;g.fillRect(x-64,y-70,128,128);}
        g.fillStyle=on>.5?'#ffe2a6':'#d9b979';g.beginPath();g.moveTo(x-z,y+1);g.lineTo(x,y-z*1.35);g.lineTo(x+z,y+1);g.fill();g.fillStyle='rgba(60,34,14,.8)';g.beginPath();g.moveTo(x-z*.24,y+1);g.lineTo(x,y-z*.8);g.lineTo(x+z*.24,y+1);g.fill();
        var st=step(k,t);if(st.far){g.fillStyle='#ffc79a';g.textAlign='right';g.fillText('+'+num(st.up===null?st.g:st.up),x-z-7,y-z*1.35-6);}});
      g.globalAlpha=1;
    }
    function words(k){var t=R.nights[k],st=step(k,t),n=R.nights.length;big.textContent=t[0];say.textContent=t[2];
      facts(box,[['Night',(k+1)+' of '+n],['You sleep at',num(t[1])+' m'],st.up===null?['Before this','a hotel bed']:st.up<0?['Down from last night',num(-st.up)+' m']:['Up from last night',num(st.up)+' m',st.far],['Air, against the sea',Math.round(air(t[1])*100)+'%']]);
      range.setAttribute('aria-valuetext','Night '+(k+1)+', '+t[0]+', '+num(t[1])+' metres'+(st.far?', a bigger step than doctors advise':''));range.style.setProperty('--p',(n>1?k/(n-1)*100:0)+'%');}
    function run(t){raf=0;var dt=Math.min(.05,(t-last)/1000||.016);last=t;at+=(to-at)*(1-Math.exp(-dt*9));if(Math.abs(at-to)<.004)at=to;morph=Math.min(1,morph+dt/1.1);draw(S);if(at!==to||morph<1)raf=requestAnimationFrame(run);}
    function kick(){if(calm){at=to;morph=1;draw(S);}else if(!raf){last=performance.now();raf=requestAnimationFrame(run);}}
    function go(k){to=clamp(k,0,R.nights.length-1);range.value=to;words(to);kick();}
    function route(slug){var Q=D.routes.filter(function(q){return q.slug===slug;})[0];if(!Q)return;old=cur.map(function(v,j){return hAt(j/300);});R=Q;cur=shape(Q);morph=0;range.max=Q.nights.length-1;at=0;picks.forEach(function(b){b.setAttribute('aria-pressed',String(b.value===slug));});document.querySelector('.mt-whole').href='kilimanjaro-route.html?route='+slug;document.querySelector('.mt-whole').textContent='The whole '+Q.name+' route';go(0);}
    range.addEventListener('input',function(){go(+range.value);});
    picks.forEach(function(b){b.addEventListener('click',function(){route(b.value);});});
    N.querySelector('canvas').addEventListener('click',function(e){var c=e.currentTarget.getBoundingClientRect(),n=R.nights.length;go(Math.round((e.clientX-c.left)/c.width*(n+1))-1);});
    S.size();words(0);var want=new URLSearchParams(location.search).get('route');if(want)route(want);
    window.EnkiamaNights={route:route,go:go,step:function(k){return step(k,R.nights[k]);}};
  })();

  /* 2. Up through the belts: the rain is the measured rain */
  var B=document.querySelector('.mt[data-mt=belts]');
  if(B)(function(){
    var range=B.querySelector('input'),big=B.querySelector('.mt-big'),say=B.querySelector('.mt-say'),box=B.querySelector('.mt-facts'),h=+range.value,goal=h,last=0,raf=0,P=[],drops=[],r=rnd(41),i,a,now=null;
    var RAIN=[[1830,2300],[2740,1300],[3718,525],[4630,200]];
    var T=[[2800,'The forest.','This is where the mountain keeps its water. It rains here more than anywhere else on it, and everything is green, including the stones. Look up for the monkeys in black and white.','A day walk'],
      [3500,'Heather, as tall as you.','The trees shrink and grow beards. You know this plant from a pot at home. Here it is a small forest.','A long day, or a climb'],
      [4000,'The giants.','Groundsels and lobelias that grew very large because nobody told them not to. They close their leaves at night, when it freezes, and open them for breakfast.','A day by car on the Shira side, or a climb'],
      [5000,'Almost nothing.','Dust, stone and light. By day you burn and by night you freeze. A few small plants manage. So do the ravens, who have learned what lunch is.','Only on a climb'],
      [6000,'Ice, for now.','Old ice standing on black sand, getting smaller every year. Nothing lives here except moss and lichen, and people for about fifteen minutes.','Only on a climb']];
    for(i=0;i<950;i++){a=1500+4700*r();P.push([a,r(),r(),r()]);}P.sort(function(p,q){return p[1]-q[1];});
    for(i=0;i<420;i++)drops.push([r(),r(),.6+r()*.8]);
    function rain(v){if(v<=1830)return 2300;for(var k=0;k<3;k++)if(v<RAIN[k+1][0])return Math.exp(mix(Math.log(RAIN[k][1]),Math.log(RAIN[k+1][1]),(v-RAIN[k][0])/(RAIN[k+1][0]-RAIN[k][0])));return 200;}
    function belt(v){for(var k=0;k<5;k++)if(v<T[k][0])return k;return 4;}
    var C=[[1500,[44,84,58],[126,150,138]],[2800,[58,88,52],[150,164,148]],[3400,[104,104,58],[152,172,170]],[3950,[128,108,70],[132,164,176]],[4500,[134,106,78],[92,134,160]],[5300,[112,94,80],[58,96,132]],[6000,[176,172,164],[34,66,104]]];
    function col(v,j,k){var q=0;while(q<C.length-2&&v>C[q+1][0])q++;var t=clamp((v-C[q][0])/(C[q+1][0]-C[q][0]),0,1);return 'rgb('+C[q][j].map(function(c,z){return Math.round(mix(c,C[q+1][j][z],t)*(k||1));}).join(' ')+')';}
    function blob(g,x,y,w,q){g.beginPath();g.ellipse(x,y,w,q,0,0,7);g.fill();}
    var S=stage(B,draw,function(s){                                           /* room for the longest words, so nothing jumps and no tree grows into them */
      var top=B.querySelector('.mt-top'),m=0;top.style.minHeight='';T.forEach(function(t,k){big.textContent=t[1];say.textContent=t[2];facts(box,[['You are at','5,555 m'],['Rain in a year','under 200 mm'],['To stand here',t[3]]]);m=Math.max(m,top.getBoundingClientRect().height);});
      top.style.minHeight=Math.ceil(m)+'px';s.tb=top.getBoundingClientRect().bottom-B.getBoundingClientRect().top;now=null;words();});
    function draw(s){
      var g=s.g,W=s.W,H=s.H,sm=W<861,t=calm?0:performance.now()/1000,y=0,L=S.floor=(B.querySelector('input').getBoundingClientRect().top-B.getBoundingClientRect().top)-14,tb=S.tb||200,cy=mix(tb,L,sm?.66:.64),px=sm?.5:.62,sl=clamp((cy-tb-(sm?56:84))/(W/2),.05,.26);
      var sky=g.createLinearGradient(0,0,0,L);sky.addColorStop(0,col(h,2,.42));sky.addColorStop(1,col(h,2,1));g.fillStyle=sky;g.fillRect(0,0,W,H);
      /* one straight slope; what is above you is really above you */
      function gy(x,z){return cy-(x-W/2)*sl+z*(L-cy)*1.15+7*Math.sin(x*.013+h*.02+z*4);}
      function alt(x){return h+(x-W/2)*sl/px;}
      var f=g.createLinearGradient(0,cy-W*.1,0,L+40);f.addColorStop(0,col(h,1,1.12));f.addColorStop(1,col(h,1,.5));g.fillStyle=f;g.beginPath();g.moveTo(0,H);for(var x=0;x<=W+8;x+=8)g.lineTo(x,gy(x,0));g.lineTo(W,H);g.fill();
      var k0=sm?.72:1;
      P.forEach(function(p){var x=W/2+(p[0]-h)*px/sl,z=p[1],q=(.34+.95*z)*k0,v=p[0],u=p[2],c=p[3];if(x<-160||x>W+160)return;var y=gy(x,z*.92);
        if(v<2800&&u<.8){var s1=q*(70+90*c);g.fillStyle=z<.3?'#2f5540':z<.65?'#21402f':'#162c20';g.fillRect(x-s1*.03,y-s1*.8,s1*.06,s1*.8);[[0,.9,.34,.3],[-.26,.72,.26,.2],[.28,.76,.26,.2],[.06,1.14,.24,.2]].forEach(function(b){blob(g,x+b[0]*s1,y-b[1]*s1,b[2]*s1,b[3]*s1);});if(u<.25){g.strokeStyle='rgba(176,190,150,.4)';g.lineWidth=1;g.beginPath();for(var j=-2;j<3;j++){g.moveTo(x+j*s1*.13,y-s1*.62);g.lineTo(x+j*s1*.13,y-s1*(.42-.05*Math.abs(j)));}g.stroke();}}
        else if(v>=2800&&v<3600&&u<.72){var s2=q*(26+44*c)*(v<3150?1.35:1);g.strokeStyle='#4a3f2a';g.lineWidth=Math.max(1,q*2);g.beginPath();g.moveTo(x,y);g.lineTo(x-s2*.1,y-s2*.6);g.moveTo(x,y);g.lineTo(x+s2*.2,y-s2*.5);g.stroke();g.fillStyle=z<.4?'#6d7a4c':'#4d5a35';blob(g,x-s2*.12,y-s2*.8,s2*.34,s2*.36);blob(g,x+s2*.24,y-s2*.66,s2*.28,s2*.28);}
        else if(v>=3400&&v<4250&&u<.24){var s3=q*(56+56*c);g.strokeStyle='#4b3a26';g.lineWidth=s3*.13;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x,y-s3*.55);g.moveTo(x,y-s3*.45);g.lineTo(x-s3*.24,y-s3*.82);g.moveTo(x,y-s3*.45);g.lineTo(x+s3*.24,y-s3*.92);g.stroke();[[-.24,.86],[.24,.96],[0,.62]].forEach(function(b){for(var j=0;j<11;j++){var an=-Math.PI+j/10*Math.PI;g.strokeStyle=j%2?'#8d9c58':'#6f8046';g.lineWidth=s3*.05;g.beginPath();g.moveTo(x+b[0]*s3,y-b[1]*s3);g.lineTo(x+b[0]*s3+Math.cos(an)*s3*.19,y-b[1]*s3+Math.sin(an)*s3*.19);g.stroke();}});}
        else if(v>=3500&&v<4200&&u<.36){var s4=q*(30+22*c);g.fillStyle='#7c8a68';g.beginPath();g.moveTo(x-s4*.13,y);g.lineTo(x-s4*.1,y-s4*1.3);g.quadraticCurveTo(x,y-s4*1.5,x+s4*.1,y-s4*1.3);g.lineTo(x+s4*.13,y);g.fill();}
        else if(v>=3500&&u<.62){var s5=q*(8+34*c*c);g.fillStyle=v>5100?'#4b443d':'#6b5743';g.beginPath();g.moveTo(x-s5,y+2);g.lineTo(x-s5*.7,y-s5*.6);g.lineTo(x+s5*.1,y-s5*.85);g.lineTo(x+s5*.9,y-s5*.3);g.lineTo(x+s5,y+2);g.fill();g.fillStyle='rgba(251,243,226,.16)';g.beginPath();g.moveTo(x-s5*.7,y-s5*.6);g.lineTo(x+s5*.1,y-s5*.85);g.lineTo(x+s5*.2,y-s5*.5);g.fill();}
        if(v>5250&&u>.8){var s6=q*(60+130*c);g.fillStyle='rgba(246,244,238,.92)';blob(g,x,y,s6,s6*.1);}});
      /* the ice wall near the top */
      var ix=W/2+(5720-h)*px/sl;if(ix<W+600&&ix>-600){var iw=W*(sm?.62:.4),ih=sm?44:66,e0=function(j){return ix-iw/2+iw*j/40;},ty=function(j){var u=j/40;return gy(e0(j),.12)-ih*Math.pow(Math.sin(Math.PI*clamp(u*.94+.03,0,1)),.32)*(1+.09*Math.sin(j*.9)+.06*Math.sin(j*2.3));};
        var ig=g.createLinearGradient(0,gy(ix,.12)-ih*1.2,0,gy(ix,.12)+8);ig.addColorStop(0,'#fbfbf6');ig.addColorStop(.35,'#d8e6ea');ig.addColorStop(1,'#7fa3b4');g.fillStyle=ig;g.beginPath();g.moveTo(e0(0),gy(e0(0),.12)+4);for(var j=0;j<=40;j++)g.lineTo(e0(j),ty(j));for(j=40;j>=0;j--)g.lineTo(e0(j),gy(e0(j),.12)+4+3*Math.sin(j*1.7));g.fill();
        g.lineWidth=1.4;for(j=1;j<80;j++){var fx=ix-iw/2+iw*j/80,f0=ty(j/2),f1=gy(fx,.12);g.strokeStyle=j%3?'rgba(70,112,134,.28)':'rgba(255,255,255,.5)';g.beginPath();g.moveTo(fx,f0+3+((j*37)%11));g.lineTo(fx+1.5,mix(f0,f1,.55+((j*53)%40)/100));g.stroke();}}
      /* cloud in the forest, then rain: as many drops as the gauge says */
      var w=rain(h),m=clamp((3300-h)/900,0,1);if(m>0){var c=g.createLinearGradient(0,cy-120,0,cy+90);c.addColorStop(0,'rgba(214,222,212,0)');c.addColorStop(.5,'rgba(214,222,212,'+.34*m+')');c.addColorStop(1,'rgba(214,222,212,0)');g.fillStyle=c;g.fillRect(0,cy-120,W,210);}
      g.strokeStyle='rgba(236,242,238,.5)';g.lineWidth=1.2;g.beginPath();var n=Math.round(drops.length*Math.max(0,w-190)/2110);for(i=0;i<n;i++){var d=drops[i],dy=(d[1]+t*d[2]*.9)%1,dx=d[0]*W*1.1-dy*30;g.moveTo(dx,dy*L);g.lineTo(dx-3,dy*L+16*d[2]);}g.stroke();
      var e=g.createLinearGradient(0,L-90,0,L+10);e.addColorStop(0,'rgba(13,23,18,0)');e.addColorStop(1,'#0d1712');g.fillStyle=e;g.fillRect(0,L-90,W,100);g.fillStyle='#0d1712';g.fillRect(0,L+9,W,H);
      var v=g.createLinearGradient(0,0,0,cy);v.addColorStop(0,'rgba(9,18,16,.66)');v.addColorStop(.75,'rgba(9,18,16,.5)');v.addColorStop(1,'rgba(9,18,16,0)');g.fillStyle=v;g.fillRect(0,0,W,cy);
    }
    function words(){var k=belt(goal),w=rain(goal);if(k!==now){now=k;big.textContent=T[k][1];say.textContent=T[k][2];}
      facts(box,[['You are at',num(goal)+' m'],['Rain in a year',goal>4600?'under 200 mm':num(Math.round(w/50)*50)+' mm'],['To stand here',T[k][3]]]);range.setAttribute('aria-valuetext',num(goal)+' metres. '+T[k][1]);range.style.setProperty('--p',(goal-range.min)/(range.max-range.min)*100+'%');}
    function run(t){raf=0;var dt=Math.min(.05,(t-last)/1000||.016);last=t;h+=(goal-h)*(1-Math.exp(-dt*5));if(Math.abs(h-goal)<.5)h=goal;draw(S);if(S.seen&&!calm)raf=requestAnimationFrame(run);}
    S.wake=function(){if(!raf&&!calm)raf=requestAnimationFrame(run);};
    range.addEventListener('input',function(){goal=+range.value;words();if(calm){h=goal;draw(S);}else S.wake();});
    [].forEach.call(B.querySelectorAll('.mt-pick button'),function(b){b.addEventListener('click',function(){range.value=b.value;range.dispatchEvent(new Event('input'));});});
    words();S.size();window.EnkiamaBelts={rain:rain};
  })();

  /* 3. The bag */
  var K=document.querySelector('.mb');
  if(K)(function(){
    var boxes=[].slice.call(K.querySelectorAll('input[data-g]')),kg=K.querySelector('.mb-kg'),say=K.querySelector('.mb-say'),hang=K.querySelector('.mb-hang'),spring=K.querySelector('.mb-spring'),bag=K.querySelector('.mb-bag'),hand=K.querySelector('.mb-hand');
    function weigh(e){
      var g=boxes.reduce(function(s,b){return s+(b.checked?+b.dataset.g:0);},900),v=g/1000,left=20-v,y=v*4.6,p='M160 74';kg.textContent=v.toFixed(1)+' kg';
      for(var i=1;i<=9;i++)p+=' L'+(i%2?146:174)+' '+(74+(46+y)*i/10);spring.setAttribute('d',p+' L160 '+(120+y));hang.style.transform='translateY('+y+'px)';bag.style.transform='scale('+(.72+v*.026)+')';hand.style.transform='rotate('+(v/20*180-90)+'deg)';
      var t=e&&e.target&&e.target.checked&&e.target.dataset.note;
      say.textContent=(t?t+' ':'')+'A porter carries 20 kg at most, and your bag is only part of it. This one leaves '+left.toFixed(1)+' kg for tents, food and everything else.';
    }
    K.addEventListener('change',weigh);weigh();
  })();
})();
