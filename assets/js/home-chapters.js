/* Homepage chapters: one day with a true sun, and the year month by month. */
(function(){
  'use strict';
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};
  /* ── one day ── */
  var dy=document.getElementById('day');
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(dy&&!calm){
    var stage=dy.querySelector('.dy-stage'),sun=dy.querySelector('.dy-sun'),stars=dy.querySelector('.dy-stars'),clock=dy.querySelector('.dy-clock'),head=dy.querySelector('.dy-head');
    var items=[].slice.call(dy.querySelectorAll('.dy-m')),alt=JSON.parse(dy.dataset.alt);
    var AT=items.map(function(li){var t=li.querySelector('time').getAttribute('datetime').split(':');return +t[0]*60+ +t[1];});
    clock.innerHTML='<b></b><b></b><i>:</i><b></b><b></b>';
    var dig=[].slice.call(clock.querySelectorAll('b')),SUNRISE=386,SUNSET=1114,live=false,sized='';
    /* sun height in degrees, every half hour from 05:00 */
    var height=function(m){var x=Math.max(0,Math.min(alt.length-1.001,(m-300)/30)),i=Math.floor(x);return alt[i]+(alt[i+1]-alt[i])*(x-i);};
    /* sky by sun height: [degrees, top, horizon, ground, stars] */
    var K=[[-20,[8,15,12],[30,44,36],[7,13,11],1],[-10,[17,28,22],[56,50,42],[9,17,13],.75],[-5,[38,50,42],[150,86,58],[12,21,15],.18],[0,[74,86,74],[226,136,78],[17,28,19],0],[8,[112,124,104],[240,186,124],[25,38,25],0],[25,[124,140,114],[226,212,174],[34,49,31],0],[90,[116,134,108],[206,210,184],[38,54,34],0]];
    var mix=function(a,b,k){return a.map(function(v,i){return Math.round(v+(b[i]-v)*k);}).join(' ');};
    var paint=function(m){
      var h=height(m),i=0;while(i<K.length-2&&h>K[i+1][0])i++;
      var a=K[i],b=K[i+1],k=Math.max(0,Math.min(1,(h-a[0])/(b[0]-a[0])));
      stage.style.setProperty('--top','rgb('+mix(a[1],b[1],k)+')');
      stage.style.setProperty('--low','rgb('+mix(a[2],b[2],k)+')');
      stage.style.setProperty('--earth','rgb('+mix(a[3],b[3],k)+')');
      stars.style.opacity=a[4]+(b[4]-a[4])*k;
      var d=(m-SUNRISE)/(SUNSET-SUNRISE);
      stage.style.setProperty('--sx',d.toFixed(4));
      stage.style.setProperty('--sy',Math.sin(Math.max(-12,h)*Math.PI/180).toFixed(4));
      sun.style.opacity=h>-4?1:0;sun.style.pointerEvents=h>-1?'auto':'none';
    };
    var draw=function(){
      var r=stage.getBoundingClientRect(),key=r.width+'x'+r.height;if(key===sized)return;sized=key;
      var q=Math.min(2,devicePixelRatio||1),c=stars.getContext('2d'),s=7;stars.width=r.width*q;stars.height=stars.offsetHeight*q;
      var rnd=function(){s=(s*16807)%2147483647;return s/2147483647;};
      var n=Math.round(r.width*r.height/2600);
      for(var i=0;i<n;i++){var g=Math.pow(rnd(),6);c.fillStyle='rgba(255,246,226,'+(.28+rnd()*.5+g*.2)+')';c.beginPath();c.arc(rnd()*stars.width,rnd()*stars.height,(.45+g*1.5)*q,0,7);c.fill();}
    };
    var rest=function(k){k=Math.max(0,Math.min(1,(k-.3)/.4));return k*k*(3-2*k);};
    var on=-1,tick=false;
    var update=function(){
      tick=false;if(!live)return;
      var r=dy.getBoundingClientRect(),vh=stage.offsetHeight;
      if(r.top>vh||r.bottom<0)return;
      var p=Math.max(0,Math.min(1,-r.top/(r.height-vh)))*(AT.length-1),i=Math.min(AT.length-2,Math.floor(p)),k=p-i;
      /* rest on every moment, travel between them */
      k=rest(k);
      var m=AT[i]+(AT[i+1]-AT[i])*k,c=Math.round(m),txt=('0'+Math.floor(c/60)).slice(-2)+('0'+c%60).slice(-2);
      dig.forEach(function(el,n){if(el.textContent!==txt[n])el.textContent=txt[n];});
      paint(m);
      var now=k<.5?i:i+1;
      if(now!==on){on=now;items.forEach(function(li,n){li.classList.toggle('on',n===now);});}
      head.style.opacity=Math.max(0,1-Math.max(0,p-.25)*3);
      head.style.visibility=p>.62?'hidden':'';
    };
    var setup=function(){
      live=innerHeight>=520;dy.classList.toggle('dy-live',live);
      if(live){draw();on=-1;update();}
    };
    addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(update);}},{passive:true});
    addEventListener('resize',setup);setup();
    /* put the sun at a point between sunrise (0) and sunset (1): find the scroll that shows it */
    window.EnkiamaDay={at:function(d){
      if(!live)return;
      var m=SUNRISE+(SUNSET-SUNRISE)*d,i=0;while(i<AT.length-2&&m>=AT[i+1])i++;
      var want=(m-AT[i])/(AT[i+1]-AT[i]),lo=0,hi=1;
      for(var n=0;n<18;n++){var mid=(lo+hi)/2;if(rest(mid)<want)lo=mid;else hi=mid;}
      scrollTo({top:dy.getBoundingClientRect().top+scrollY+(dy.offsetHeight-stage.offsetHeight)*(i+(lo+hi)/2)/(AT.length-1),behavior:'instant'});
      update();
    }};
    /* keyboard users reach links inside a moment: bring that moment on */
    items.forEach(function(li,n){li.addEventListener('focusin',function(){
      if(!live||li.classList.contains('on'))return;
      scrollTo({top:dy.getBoundingClientRect().top+scrollY+(dy.offsetHeight-stage.offsetHeight)*n/(AT.length-1),behavior:'instant'});
    });});
  }

  /* ── the year ── */
  var yr=document.getElementById('season');
  if(!yr)return;
  var S=window.EnkSeasons||[
    ['The southern plains are green, and the calving has begun.','Hundreds of thousands of wildebeest are born on the short grass within a few weeks, and every predator in the Serengeti has heard about it. Fewer cars than in the river-crossing months.'],
    ['Calving season, at its height.','The south of the Serengeti is full of calves that learned to run before anything else. Also a fine month for the coast, and for the mountain before the rains.'],
    ['The green is deepening, and the herds begin to drift away.','The last of the calving, the plains still fresh, and the first hint of the long rains. Quiet, and very beautiful.'],
    ['The long rains. The country is nearly empty.','Some roads get difficult and a few camps close. In exchange everything is green, the sky does what it likes, and you meet almost nobody. We will tell you whether it is worth it for you.'],
    ['The rain is easing, and almost nobody is here.','Green country, a great many birds, and the herds on their way west. The month nobody recommends, and we are not sure why.'],
    ['The dry season begins, and the herds move north.','The grass dries, animals gather at what water is left, and the air clears. Kilimanjaro takes its cloud off more often. One of the best months for the mountain.'],
    ['The herds are approaching the northern rivers.','Everything is dry and animals are easy to find. In Tarangire the elephants live by the river. It is the busiest month, for good reason.'],
    ['The river crossings, when they come.','The herds and the Mara river are in the north of the Serengeti. We can put you in a good place. Nobody can promise you the day, and be careful with anyone who does.'],
    ['The north is at its best, and so is Tarangire.','Dry, clear and full of animals. Tarangire in September deserves days of its own, and the crater is best entered at first light.'],
    ['The end of the dry season, in a light you will not believe.','Dust, gold and long shadows. The herds begin their turn south, and the country empties a little before the short rains.'],
    ['The short rains arrive, and the plains turn green again.','Brief storms in the afternoon, everything green again, and the herds heading south. Few people come in November. Their loss.'],
    ['The herds are returning south, and the year turns.','Green country, the calving still to come, and the coast at its warmest. Outside the holidays there is plenty of room.']
  ];
  var W=['green','green','rain','rain','rain','dry','dry','dry','dry','dry','short','short'];
  var bs=[].slice.call(yr.querySelectorAll('.yr-months button')),get=function(id){return document.getElementById(id);};
  var show=function(m){
    var name=bs[m].querySelector('.yr-sr').textContent;
    get('seasonMonth').textContent=name.charAt(0).toUpperCase()+name.slice(1);
    get('seasonNow').textContent=S[m][0];
    get('seasonSub').textContent=S[m][1];
    get('seasonDraw').textContent=T('Draw a journey in {m}',{m:name});
    get('seasonDraw').href='your-journey.html#1'+(yr.dataset.pull||1)+(yr.dataset.time||2)+(m+1).toString(16)+'100';
    yr.dataset.season=W[m];
    bs.forEach(function(b,n){b.setAttribute('aria-pressed',n===m);});
  };
  bs.forEach(function(b,m){
    b.addEventListener('click',function(){show(m);dispatchEvent(new CustomEvent('enkiama:month',{detail:m+1}));});
    b.addEventListener('keydown',function(e){
      var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;
      e.preventDefault();var n=(m+d+12)%12;bs[n].focus();bs[n].click();
    });
  });
  yr.querySelector('.yr-months').hidden=false;
  addEventListener('enkiama:trip',function(e){yr.dataset.pull=e.detail.pull;yr.dataset.time=e.detail.time;if(e.detail.month)show(e.detail.month-1);});
  show(new Date().getMonth());
})();
