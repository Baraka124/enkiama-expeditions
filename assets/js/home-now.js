/* The first seconds: what time it is in Tanzania, what is usually happening there, and the mountain in that light.
   Tanzania is at UTC+3 all year, and close enough to the equator for the sun to keep nearly the same hours. */
(function(){
  'use strict';
  var home=document.getElementById('home'),say=document.getElementById('hkNow');if(!home||!say)return;
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};
  /* from this minute of the day, this light and this line */
  var DAY=[[0,'night',T('The hyenas are still at work.')],[290,'night',T('Somebody is lighting the stove for the first coffee.')],[365,'dawn',T('The sun is coming up, and nobody has said a word yet.')],[540,'day',T('The elephants are walking to the river.')],[720,'day',T('Too hot for the lions. They are asleep under a tree.')],[950,'dawn',T('The light is turning gold.')],[1115,'dusk',T('The sun has just gone. Somebody is lighting the fire.')],[1175,'night',T('Dinner is by the fire, and something is calling in the dark.')],[1320,'night',T('The camp is asleep. The hyenas are starting work.')]];
  function now(){
    var d=new Date(Date.now()+108e5),m=d.getUTCHours()*60+d.getUTCMinutes(),n=DAY[0];
    DAY.forEach(function(x){if(m>=x[0])n=x;});
    home.setAttribute('data-light',n[1]);
    say.textContent=T('It is {t} in Tanzania.',{t:d.getUTCHours()+':'+('0'+d.getUTCMinutes()).slice(-2)})+' '+n[2];say.hidden=false;
  }
  /* a few stars, always the same ones */
  var box=home.querySelector('.hk-stars'),s=11,o='';function r(){return (s=s*16807%2147483647)/2147483647;}
  for(var i=0;i<130;i++)o+='<circle cx="'+(r()*1600).toFixed(0)+'" cy="'+(r()*r()*620).toFixed(0)+'" r="'+(.5+r()*r()*1.5).toFixed(2)+'" opacity="'+(.35+r()*.65).toFixed(2)+'"/>';
  if(box)box.innerHTML='<svg viewBox="0 0 1600 700" preserveAspectRatio="xMidYMin slice" fill="#fbf3e2">'+o+'</svg>';
  now();setInterval(now,20000);
})();
/* a journey they asked this browser to keep: shown instead of the hour, until they forget it */
(function(){
  'use strict';
  var box=document.getElementById('hkKept'),now=document.getElementById('hkNow'),k=null,T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,x){return v[x];}):s;};if(!box)return;
  try{k=JSON.parse(localStorage.getItem('enkiama.kept')||'null');}catch(e){}
  if(!k||!/^1[0-9a-f]{6}(~[^#<>]{0,160})?$/.test(k.code||''))return;
  var t={short:T('a week'),mid:T('ten days'),long:T('two weeks')}[k.time],m=k.month>=1&&k.month<=12?new Date(Date.UTC(2027,k.month-1,15)).toLocaleDateString(document.documentElement.lang==='es'?'es-ES':'en-GB',{month:'long',timeZone:'UTC'}):'',a=box.querySelector('a');
  a.href='your-journey.html#'+k.code;a.textContent=t&&m?T('The journey you kept: {t} in {m}',{t:t,m:m}):T('Open the journey you kept');
  box.hidden=false;if(now)now.style.display='none';
  box.querySelector('button').addEventListener('click',function(){try{localStorage.removeItem('enkiama.kept');}catch(e){}box.hidden=true;if(now)now.style.display='';});
})();
