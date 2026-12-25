/* Homepage chapters: one day with a true sun, and the year month by month. */
(function(){
  'use strict';
  /* ── one day ── */
  var dy=document.getElementById('day');
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(dy&&!calm){
    var stage=dy.querySelector('.dy-stage'),sun=dy.querySelector('.dy-sun'),stars=dy.querySelector('.dy-stars'),clock=dy.querySelector('.dy-clock'),head=dy.querySelector('.dy-head');
    var items=[].slice.call(dy.querySelectorAll('.dy-m')),alt=JSON.parse(dy.dataset.alt);
    var T=items.map(function(li){var t=li.querySelector('time').getAttribute('datetime').split(':');return +t[0]*60+ +t[1];});
    clock.innerHTML='<b></b><b></b><i>:</i><b></b><b></b>';
    var dig=[].slice.call(clock.querySelectorAll('b')),SUNRISE=386,SUNSET=1114,live=false,sized='';
    /* sun height in degrees, every half hour from 05:00 */
    var height=function(m){var x=Math.max(0,Math.min(alt.length-1.001,(m-300)/30)),i=Math.floor(x);return alt[i]+(alt[i+1]-alt[i])*(x-i);};
    /* sky by sun height: [degrees, top, horizon, ground, stars] */
    var K=[[-20,[7,13,18],[24,43,50],[7,13,11],1],[-10,[13,27,36],[52,49,50],[9,17,13],.75],[-5,[28,48,58],[150,86,58],[12,21,15],.18],[0,[58,82,90],[226,136,78],[17,28,19],0],[8,[88,122,126],[240,186,124],[25,38,25],0],[25,[86,136,144],[226,212,174],[34,49,31],0],[90,[66,124,138],[188,208,196],[38,54,34],0]];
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
      var p=Math.max(0,Math.min(1,-r.top/(r.height-vh)))*(T.length-1),i=Math.min(T.length-2,Math.floor(p)),k=p-i;
      /* rest on every moment, travel between them */
      k=rest(k);
      var m=T[i]+(T[i+1]-T[i])*k,c=Math.round(m),txt=('0'+Math.floor(c/60)).slice(-2)+('0'+c%60).slice(-2);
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
      var m=SUNRISE+(SUNSET-SUNRISE)*d,i=0;while(i<T.length-2&&m>=T[i+1])i++;
      var want=(m-T[i])/(T[i+1]-T[i]),lo=0,hi=1;
      for(var n=0;n<18;n++){var mid=(lo+hi)/2;if(rest(mid)<want)lo=mid;else hi=mid;}
      scrollTo({top:dy.getBoundingClientRect().top+scrollY+(dy.offsetHeight-stage.offsetHeight)*(i+(lo+hi)/2)/(T.length-1),behavior:'instant'});
      update();
    }};
    /* keyboard users reach links inside a moment: bring that moment on */
    items.forEach(function(li,n){li.addEventListener('focusin',function(){
      if(!live||li.classList.contains('on'))return;
      scrollTo({top:dy.getBoundingClientRect().top+scrollY+(dy.offsetHeight-stage.offsetHeight)*n/(T.length-1),behavior:'instant'});
    });});
  }

  /* ── the year ── */
  var yr=document.getElementById('season');
  if(!yr)return;
  var S=[
    /* Jan */ {t:'The southern plains are green, and the calving has begun.',
               s:'Hundreds of thousands of wildebeest give birth on the short-grass plains over a few weeks, and every predator on the Serengeti moves toward them. Fewer vehicles than in the river-crossing months.'},
    /* Feb */ {t:'Calving season, at its height.',
               s:'The most concentrated wildlife event of the Tanzanian year is happening in the south of the Serengeti then. It is also a fine month for the coast, and for the mountain\u2019s slopes before the rains.'},
    /* Mar */ {t:'The green is deepening, and the herds begin to drift north.',
               s:'The last of the calving, the plains still lush, and the first hints of the long rains. Quiet, beautiful, and considerably better value than the dry months.'},
    /* Apr */ {t:'The long rains. The country is at its emptiest.',
               s:'Some roads are difficult and a few camps close. In exchange: green country, dramatic skies, almost no other vehicles, and the lowest prices of the year. We will be honest about the trade.'},
    /* May */ {t:'The rains are easing, and almost nobody is here.',
               s:'One of the most underrated windows in Tanzania. Lush landscapes, excellent birding, and the beginning of the herds\u2019 move toward the west and north.'},
    /* Jun */ {t:'The dry season begins, and the migration moves north.',
               s:'The grass is drying, animals gather at shrinking water, and the air clears. Kilimanjaro sheds its cloud. One of the best months for the mountain and for the north.'},
    /* Jul */ {t:'The herds are approaching the northern rivers.',
               s:'Peak dry season. Game viewing at its most reliable, the crossings beginning, and Tarangire\u2019s elephants concentrating along the river. The busiest months, for good reason.'},
    /* Aug */ {t:'The river crossings, when they come.',
               s:'The northern Serengeti holds the herds and the Mara river. We can position you well; nobody can promise you the day. Anyone who does is selling you something they do not control.'},
    /* Sep */ {t:'The north is at its best, and so is Tarangire.',
               s:'Dry, clear, and dense with wildlife. Tarangire in September is a highlight rather than a waypoint, and the crater is superb if you descend at first light.'},
    /* Oct */ {t:'The last of the dry season, and the light is extraordinary.',
               s:'Dust, gold, long shadows. The herds begin their turn south, and the country empties a little before the short rains. A strong month for combining wildlife with clear, dry-season travel.'},
    /* Nov */ {t:'The short rains arrive, and the plains turn green again.',
               s:'Brief afternoon storms, everything greening, and the migration moving back toward the southern plains. An underrated window with real value.'},
    /* Dec */ {t:'The herds are returning south, and the year turns.',
               s:'Green country, the calving still ahead, and the coast at its warmest. A good month for those who would rather not travel in the crowds.'}
  ];
  var W=['green','green','rain','rain','rain','dry','dry','dry','dry','dry','short','short'];
  var bs=[].slice.call(yr.querySelectorAll('.yr-months button')),get=function(id){return document.getElementById(id);};
  var show=function(m){
    var name=bs[m].querySelector('.yr-sr').textContent;
    get('seasonMonth').textContent=name;
    get('seasonNow').textContent=S[m].t;
    get('seasonSub').textContent=S[m].s;
    get('seasonDraw').textContent='Draw a journey in '+name;
    get('seasonDraw').href='your-journey.html#132'+(m+1).toString(16)+'100';
    yr.dataset.season=W[m];
    bs.forEach(function(b,n){b.setAttribute('aria-pressed',n===m);});
  };
  bs.forEach(function(b,m){
    b.addEventListener('click',function(){show(m);});
    b.addEventListener('keydown',function(e){
      var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;
      e.preventDefault();var n=(m+d+12)%12;bs[n].focus();show(n);
    });
  });
  yr.querySelector('.yr-months').hidden=false;
  show(new Date().getMonth());
})();
