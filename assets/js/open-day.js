/* A page you move through: a few words at a time over one living landscape. Used by the crater and by the herd.
   EnkDay({root, long:[screens of each moment], load:function(help) -> promise of a scene}) ; scene: {ground, frame(at, k, p, now) -> {view, world, hud:[a,b,c]}, moving:bool} */
(function(){
  'use strict';
  window.EnkDay=function(o){
    var root=o.root,es=document.documentElement.lang==='es',base=es?'../':'',$=function(q){return root.querySelector(q);},words=[].slice.call(root.querySelectorAll('.sn-words')),O=window.EnkOpen,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    var stage=$('.sn-stage'),track=$('.sn-track'),cv=$('canvas'),hud=[].slice.call(root.querySelectorAll('.sn-hud p')),W=0,H=0,tall=false,small=false,scale=1,scene=null,raf=0,last=0,slow=0,good=0,seen=true,dirty=true,play=false,cur=0,at=-1,yaw=0,yawTo=0,el=0,elTo=0,held=false,hx,hy,h0,h1,touched=performance.now();
    var D={root:root,es:es,base:base,words:words,still:still,wake:wake,num:function(v){v=String(Math.round(v));return v.replace(/\B(?=(\d{3})+$)/g,es?'.':',');},hhmm:function(h){var m=Math.floor(h*60+.01);return ('0'+Math.floor(m/60)%24).slice(-2)+':'+('0'+m%60).slice(-2);}};
    /* no 3D here: the same hours in photographs */
    function still(){
      if(root.classList.contains('sn-still'))return;cancelAnimationFrame(raf);scene=null;root.classList.add('sn-still');var say=document.createElement('p');say.className='sn-no3d';say.setAttribute('role','note');say.textContent=es?'Tu dispositivo no admite la vista en 3D, así que aquí tienes la mañana en fotografías. En otro teléfono u ordenador puedes recorrerla.':'Your device does not support the 3D view, so here it is in photographs. On another phone or computer you can move through it.';
      words[0].appendChild(say);words.forEach(function(w,i){w.inert=false;w.removeAttribute('style');var m=new Image();m.className='sn-pict';m.alt='';m.decoding='async';if(i>1)m.loading='lazy';m.src=base+'assets/images/'+o.stills[i%o.stills.length];w.prepend(m);});
    }
    function tops(){var a=[0],i;for(i=0;i<o.long.length;i++)a.push(a[i]+o.long[i]*H);return a;}
    function size(){var r=stage.getBoundingClientRect();W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));tall=W/H<.95;small=Math.min(W,H)<560;var t=tops();track.style.height=Math.round(t[t.length-1]+H)+'px';fit();dirty=true;wake();}
    function fit(){var d=Math.min(devicePixelRatio||1,small?1.6:1.5)*scale;cv.width=Math.max(2,Math.round(W*d));cv.height=Math.max(2,Math.round(H*d));}
    function where(){var y=Math.max(0,-root.getBoundingClientRect().top),t=tops(),n=o.long.length,i=0;while(i<n-1&&y>=t[i+1])i++;return {i:i,k:O.clamp((y-t[i])/(t[i+1]-t[i]),0,1),y:y,end:t[n]};}
    function wake(){if(!raf)raf=requestAnimationFrame(tick);}
    function tick(now){
      raf=0;if(!scene||!seen)return;var dt=Math.min(.1,(now-last)/1000||.016);last=now;
      if(play){var w=where();if(w.y>=w.end-2)walk(false);else scrollBy({top:H*dt*.30,behavior:'instant'});}
      var w1=where(),p=w1.i+w1.k;cur=calm?p:cur+(p-cur)*(1-Math.exp(-dt*7));if(Math.abs(p-cur)<.0004)cur=p;var i=Math.min(o.long.length-1,Math.floor(cur)),k=cur-i;
      if(!held&&now-touched>2600&&!play){yawTo*=.985;elTo*=.985;}yaw+=(yawTo-yaw)*(1-Math.exp(-dt*9));el+=(elTo-el)*(1-Math.exp(-dt*9));
      words.forEach(function(e,j){var a=j===0?1-O.step(.62,.9,cur):j===words.length-1?O.step(j+.16,j+.42,cur):O.step(j+.10,j+.28,cur)*(1-O.step(j+.80,j+.96,cur)),on=a>.02;e.style.opacity=a.toFixed(3);e.classList.toggle('on',on);e.inert=a<.5;});
      if(i!==at){at=i;root.dataset.at=i;if(o.onmoment)o.onmoment(i);}
      var F=scene.frame(i,k,cur,now/1000,{tall:tall,small:small,dt:dt,calm:calm});F.view.yaw+=yaw;F.view.pitch=O.clamp(F.view.pitch+el,-50,40);if(tall)F.view.fov=Math.min(74,F.view.fov*1.34);
      var t0=performance.now();scene.ground.draw(F.view,F.world);F.hud.forEach(function(t,j){if(hud[j]&&hud[j].textContent!==t)hud[j].textContent=t;});$('.sn-hud').style.opacity=O.step(.35,.9,cur)*(1-.0*cur);hear.set(F);
      /* as sharp as this device can hold, and no sharper */
      if(dt>.030)slow+=dt;else good+=dt;if(slow>1.1&&scale>.5){scale=Math.max(.5,scale*.84);slow=good=0;fit();}if(good>3)slow=0;
      var moving=Math.abs(p-cur)>.0004||Math.abs(yawTo-yaw)>.01||Math.abs(el-elTo)>.01||held||play;dirty=false;if(moving||(scene.moving&&!calm&&now-touched<60000)||Math.abs(yawTo)>.02)wake();
    }
    stage.addEventListener('pointerdown',function(e){if(!scene||e.target.closest('a,button,input,label,select'))return;held=true;hx=e.clientX;hy=e.clientY;h0=yawTo;h1=elTo;try{stage.setPointerCapture(e.pointerId);}catch(x){}stage.classList.add('held');touched=performance.now();wake();});
    stage.addEventListener('pointermove',function(e){if(!held)return;var s=(tall?74:54)/H;yawTo=h0-(e.clientX-hx)*s;if(e.pointerType==='mouse')elTo=O.clamp(h1+(e.clientY-hy)*s,-30,30);touched=performance.now();wake();});
    ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){stage.addEventListener(n,function(){held=false;stage.classList.remove('held');});});
    var playB=$('.sn-play'),label=playB.lastElementChild.textContent;
    function walk(on){play=on;playB.setAttribute('aria-pressed',String(on));playB.lastElementChild.textContent=on?(es?'Parar':'Stop'):label;if(on){touched=performance.now();var w=where();if(w.y>=w.end-4)scrollTo({top:root.getBoundingClientRect().top+scrollY,behavior:'instant'});wake();}}
    playB.addEventListener('click',function(){walk(!play);});['wheel','touchstart'].forEach(function(n){addEventListener(n,function(e){if(play&&!(e.target.closest&&e.target.closest('.sn-play')))walk(false);},{passive:true});});
    addEventListener('keydown',function(e){if(play&&/^(Arrow|Page|Home|End| )/.test(e.key)&&e.target!==playB)walk(false);});
    ['scroll','pointermove','keydown'].forEach(function(n){addEventListener(n,function(){touched=performance.now();wake();},{passive:true});});
    addEventListener('resize',function(){var r=stage.getBoundingClientRect();if(Math.round(r.width)!==W||Math.round(r.height)!==H)size();});
    new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(!seen)hear.on(false);wake();}).observe(root);
    function bar(){document.body.classList.toggle('sn-in',root.getBoundingClientRect().bottom>90);}addEventListener('scroll',bar,{passive:true});bar();
    document.addEventListener('visibilitychange',function(){if(document.hidden){hear.on(false);walk(false);}});

    /* sound, only when asked, made here: wind, doves in the early light, and the herd, which talks all the time */
    var ear=$('.sn-ear'),hear=(function(){
      var A=null,out,wind,S={w:.4,dove:0,gnu:0},timer,is=false;
      function start(){A=new (window.AudioContext||window.webkitAudioContext)();out=A.createGain();out.gain.value=0;out.connect(A.destination);var n=A.sampleRate*4,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0),q=0,i;for(i=0;i<n;i++){q=(q+.03*(Math.random()*2-1))/1.03;d[i]=q*3;}for(i=0;i<4000;i++)d[i]=d[i]*i/4000+d[n-4000+i]*(1-i/4000);var s=A.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=(n-4000)/A.sampleRate;var f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=420;wind=A.createGain();wind.gain.value=0;s.connect(f);f.connect(wind);wind.connect(out);s.start();}
      function pan(v){if(!A.createStereoPanner)return out;var p=A.createStereoPanner();p.pan.value=v;p.connect(out);return p;}
      function coo(t,v){var P=pan(Math.random()*1.4-.7);[[0,.16,560],[.24,.42,620],[.74,.2,540]].forEach(function(c){var x=A.createOscillator(),g=A.createGain();x.frequency.setValueAtTime(c[2]*.94,t+c[0]);x.frequency.linearRampToValueAtTime(c[2],t+c[0]+c[1]*.4);x.frequency.linearRampToValueAtTime(c[2]*.93,t+c[0]+c[1]);g.gain.setValueAtTime(0,t+c[0]);g.gain.linearRampToValueAtTime(v,t+c[0]+.05);g.gain.linearRampToValueAtTime(0,t+c[0]+c[1]);x.connect(g);g.connect(P);x.start(t+c[0]);x.stop(t+c[0]+c[1]+.02);});}
      function gnu(t,v){var P=pan(Math.random()*1.8-.9),x=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain(),l=.13+Math.random()*.13,h=95+Math.random()*75;x.type='sawtooth';x.frequency.setValueAtTime(h,t);x.frequency.linearRampToValueAtTime(h*.72,t+l);f.type='bandpass';f.frequency.value=330+Math.random()*260;f.Q.value=2.2;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.025);g.gain.exponentialRampToValueAtTime(.0005,t+l);x.connect(f);f.connect(g);g.connect(P);x.start(t);x.stop(t+l+.03);}
      function beat(){var t=A.currentTime;wind.gain.setTargetAtTime(S.w*(.10+.12*Math.random()),t,1.2);if(Math.random()<S.dove*.09)for(var i=0;i<3;i++)coo(t+.1+i*1.15,.030);var n=S.gnu*7;while(n>0){if(Math.random()<n)gnu(t+Math.random()*.3,.03+.10*S.gnu*Math.random());n--;}}
      return {set:function(F){var s=F.sound||{};S.w=s.wind==null?.4:s.wind;S.dove=s.dove||0;S.gnu=s.gnu||0;},on:function(v){if(v===is)return;if(v&&!A)start();is=v;if(!A)return;clearInterval(timer);if(v){A.resume();out.gain.setTargetAtTime(.9,A.currentTime,.5);timer=setInterval(beat,300);}else{out.gain.setTargetAtTime(0,A.currentTime,.15);setTimeout(function(){if(!is)A.suspend();},900);}ear.setAttribute('aria-pressed',String(v));},is:function(){return is;}};
    })();
    if(!(window.AudioContext||window.webkitAudioContext))ear.hidden=true;ear.addEventListener('click',function(){hear.on(!hear.is());});

    /* the picture to keep is made on this device, and goes nowhere */
    D.keep=function(title,line,file){var w=where(),F=scene&&scene.frame(Math.min(o.long.length-1,Math.floor(cur)),cur-Math.floor(cur),cur,performance.now()/1000,{tall:true,small:small,dt:0,calm:calm});
      function card(im,sx,sy,sw,sh){var c=document.createElement('canvas'),x=c.getContext('2d');c.width=1080;c.height=1350;x.fillStyle='#f4eddf';x.fillRect(0,0,1080,1350);x.drawImage(im,sx,sy,sw,sh,0,0,1080,1040);x.fillStyle='#0f1712';var z=84;do{x.font='400 '+z+'px Fraunces, serif';z-=2;}while(x.measureText(title).width>950);x.fillText(title,64,1154);x.font='400 34px "Instrument Sans", sans-serif';x.fillText(line,66,1216);x.fillText('Enkiama Expeditions, enkiama.com',66,1290);
        c.toBlob(function(b){if(!b)return;var f=new File([b],file,{type:'image/jpeg'});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(function(){});return;}var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=file;document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},9000);},'image/jpeg',.92);}
      void w;if(!scene){var im=new Image();im.onload=function(){var s=Math.min(im.width,im.height*1080/1040);card(im,(im.width-s)/2,0,s,s*1040/1080);};im.src=base+'assets/images/'+o.stills[o.stills.length-1];return;}
      var ow=cv.width,oh=cv.height;cv.width=1080;cv.height=1040;F.view.yaw+=yaw;F.view.fov=58;scene.ground.draw(F.view,F.world);card(cv,0,0,1080,1040);cv.width=ow;cv.height=oh;dirty=true;wake();};
    D.redraw=function(){touched=performance.now();wake();};
    cv.addEventListener('webglcontextlost',function(e){e.preventDefault();still();});
    size();root.classList.add('sn-real');
    Promise.resolve().then(function(){if(!O||/[?&]still\b/.test(location.search))throw new Error('no ground');return o.load(D,cv,small);}).then(function(s){scene=s;cur=where().i+where().k;root.dataset.ready='1';last=performance.now();wake();}).catch(function(e){if(window.console)console.info('open day',e&&e.message);still();});
    window.EnkDay.now=function(){return {at:at,cur:cur,scale:scale};};return D;
  };
})();
