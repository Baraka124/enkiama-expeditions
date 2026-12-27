/* The mountain's sound, made here from noise: wind that grows with height, slow steps on gravel, and a breath that gets shorter as the air does. Silent until asked. */
(function(){
  function make(){
    var A=new (window.AudioContext||window.webkitAudioContext)(),out=A.createGain(),n=A.sampleRate*4,b=A.createBuffer(2,n,A.sampleRate),i,c,d;out.gain.value=0;
    for(c=0;c<2;c++){d=b.getChannelData(c);var q=0;for(i=0;i<n;i++){var w=Math.random()*2-1;q=(q+.03*w)/1.03;d[i]=q*3.2*.72+w*.10;}for(i=0;i<4000;i++){var k=i/4000;d[i]=d[i]*k+d[n-4000+i]*(1-k);}}
    var lim=A.createDynamicsCompressor();out.connect(lim);lim.connect(A.destination);
    function noise(t,f,q){var s=A.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=(n-4000)/A.sampleRate;var F=A.createBiquadFilter();F.type=t;F.frequency.value=f;F.Q.value=q;var g=A.createGain();g.gain.value=0;s.connect(F);F.connect(g);g.connect(out);s.start(0,Math.random()*3);return {f:F,g:g};}
    var low=noise('lowpass',240,.4),whine=noise('bandpass',620,3.2),leaves=noise('bandpass',2600,.6),air=noise('bandpass',900,1.1);
    function burst(t,f,len,v,q){var s=A.createBufferSource();s.buffer=b;var F=A.createBiquadFilter();F.type='bandpass';F.frequency.value=f;F.Q.value=q||1;var g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0004,t+len);s.connect(F);F.connect(g);g.connect(out);s.start(t,Math.random()*3);s.stop(t+len+.02);}
    function chirp(t,f,v){for(var j=0;j<3;j++){var o=A.createOscillator(),g=A.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,t+j*.055);g.gain.linearRampToValueAtTime(v,t+j*.055+.012);g.gain.linearRampToValueAtTime(0,t+j*.055+.04);o.connect(g);g.connect(out);o.start(t+j*.055);o.stop(t+j*.055+.05);}}
    var S={h:2000,walk:0,hour:18,on:false},nb=A.currentTime+.4,ns=A.currentTime+.3,nc=A.currentTime+1,gust=.5,timer;
    function tick(){
      var t=A.currentTime,h=Math.max(0,Math.min(1,(S.h-1700)/4195)),night=S.hour<6.1||S.hour>18.6;gust+=(Math.random()-.5)*.34;gust=Math.max(.15,Math.min(1,gust));
      var calm=S.h>5700?.45:1,v=(.05+.34*Math.pow(h,1.3))*(.45+.75*gust)*calm;low.g.gain.setTargetAtTime(v,t,1.1);low.f.frequency.setTargetAtTime(170+330*h*gust+90*gust,t,1.3);whine.g.gain.setTargetAtTime(.055*h*h*gust*calm,t,1.4);whine.f.frequency.setTargetAtTime(430+420*gust,t,1.6);leaves.g.gain.setTargetAtTime(Math.max(0,1-h*3)*.055*gust,t,1.2);
      if(S.h<3000&&night&&t>nc){chirp(nc=t+.05,3900+Math.random()*500,.012);nc+=.5+Math.random()*1.3;}
      if(S.walk>.02){while(ns<t+.5){if(ns<t)ns=t+.05;var q=.10+.05*Math.random();burst(ns,900+Math.random()*700,.15,q,.8);burst(ns+.05,2300+Math.random()*1400,.13,q*.5,.7);burst(ns+.17,1500,.09,q*.32,.8);ns+=.92+.5*h+Math.random()*.09;}}else ns=t+.12;
      while(nb<t+.6){if(nb<t)nb=t+.05;var per=4.3-2.0*h,a=(.010+.085*Math.pow(h,1.15)),g=air.g.gain,f=air.f.frequency;g.setValueAtTime(.0001,nb);g.linearRampToValueAtTime(a*.75,nb+per*.20);g.linearRampToValueAtTime(.0001,nb+per*.38);g.linearRampToValueAtTime(a,nb+per*.52);g.linearRampToValueAtTime(.0001,nb+per*.86);f.setValueAtTime(1250,nb);f.linearRampToValueAtTime(1700,nb+per*.34);f.setValueAtTime(760,nb+per*.42);f.linearRampToValueAtTime(480,nb+per*.86);nb+=per;}
    }
    return {set:function(o){for(var k in o)S[k]=o[k];},start:function(){S.on=true;A.resume();out.gain.cancelScheduledValues(A.currentTime);out.gain.setTargetAtTime(.95,A.currentTime,.7);clearInterval(timer);timer=setInterval(tick,220);tick();},stop:function(){S.on=false;out.gain.cancelScheduledValues(A.currentTime);out.gain.setTargetAtTime(0,A.currentTime,.18);setTimeout(function(){if(!S.on){clearInterval(timer);A.suspend();}},900);},state:S,ctx:A,out:out};
  }
  window.EnkSound={make:make};
})();
