/* Gazeti: a front page for one reader. Everything on it follows from what they choose.
   Sunrise and sunset are computed for the central Serengeti, new moons with Meeus' series (minutes),
   rain is the usual monthly amount in Tarangire, the herds are where they usually are. */
(function(){
  'use strict';
  var root=document.getElementById('paper');if(!root)return;
  var ES=window.EnkPaper,R=Math.PI/180,D=864e5,EAT=108e5,form=root.querySelector('form'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var MON='January February March April May June July August September October November December'.split(' '),DAY='Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');
  var N='no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twenty-one twenty-two twenty-three twenty-four'.split(' ');
  var RAIN=[85,97,130,166,46,5,0,0,1,14,71,99];
  var HERD=[['Herds still in the south.','Short grass, new grass, and most of the wildebeest in one place.'],['Half a million births expected.','The calves come in the south within a few weeks of each other. The lions have been informed.'],['Herds spread across the south.','Few visitors come this month. Their loss.'],['Herds on the move, roads permitting.','The long rains. Some camps close, and we will tell you which.'],['Long columns reported in the centre.','Nobody can say which day they pass. Anyone who does is guessing.'],['First river ahead.','The herds are usually in the west, looking at the Grumeti and thinking about it.'],['Front of the herd nears the north.','The rest is late. It is always late.'],['Half the herd may be in Kenya.','The other half is on our side of the river, considering its options.'],['Crossings possible in the north.','Before breakfast, or not at all. The river does not take bookings.'],['Herds turn for home.','The north empties of people faster than it empties of animals.'],['Rain in the south, and they can smell it.','The month nobody advertises.'],['Herds coming home.','The southern plains turn green before they fill.']];
  function $(q){return root.querySelector(q);}
  /* the headline is set letter by letter, like type */
  function set(q,t){
    var e=$(q);if(e.dataset.t===t)return;var old=e.dataset.t||'';e.dataset.t=t;e.textContent='';
    t.split(' ').forEach(function(w,i,all){
      var s=document.createElement('span');s.className='gz-w';
      w.split('').forEach(function(c){var b=document.createElement('span');b.textContent=c;s.appendChild(b);});
      e.appendChild(s);if(i<all.length-1)e.appendChild(document.createTextNode(' '));
    });
    if(calm||!old||!e.animate)return;
    [].forEach.call(e.querySelectorAll('.gz-w>span'),function(b,i){if(old.charAt(i)===t.charAt(i)&&i<3)return;b.animate([{opacity:0,transform:'translateY(.32em) rotateX(-70deg)'},{opacity:1,transform:'none'}],{duration:420,delay:i*16,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});});
  }
  var NS='http://www.w3.org/2000/svg',herd=[],bars=[];
  (function(){var s=7,g=$('.gz-herd g'),r=$('.gz-rain svg'),i;function rnd(){return (s=s*16807%2147483647)/2147483647;}
    for(i=0;i<70;i++){var c=document.createElementNS(NS,'circle');c.setAttribute('r',1.25);g.appendChild(c);var a=rnd()*6.28,q=Math.sqrt(rnd());herd.push([c,Math.cos(a)*q,Math.sin(a)*q]);}
    for(i=0;i<12;i++){var b=document.createElementNS(NS,'rect'),h=Math.max(2.4,RAIN[i]/166*48);b.setAttribute('x',3+i*9.7);b.setAttribute('width',6.4);b.setAttribute('y',54-h);b.setAttribute('height',h);r.appendChild(b);bars.push(b);}
  })();
  var WHERE=[[50,46,14],[52,47,12],[48,44,16],[44,36,18],[40,29,18],[26,24,15],[36,17,18],[46,9,14],[47,9,14],[50,12,16],[54,24,20],[52,40,18]];
  function pictures(m,s,mid){
    var x=function(q){return 4+q*112;},a=x((s[0]-240)/960),b=x((s[1]-240)/960);
    $('.gz-sun .arc').setAttribute('d','M'+a.toFixed(1)+' 46C'+(a+(b-a)*.2).toFixed(1)+' -8 '+(b-(b-a)*.2).toFixed(1)+' -8 '+b.toFixed(1)+' 46');
    var c=$('.gz-sun circle');c.setAttribute('cx',a);c.setAttribute('cy',46);
    var age=(((mid-moonNear(mid))/(29.530588861*D))%1+1)%1,w=Math.cos(age*2*Math.PI),l=age<.5;
    $('.gz-moon .lit').setAttribute('d','M30 4A24 24 0 0 '+(l?1:0)+' 30 52A'+(Math.abs(w)*24).toFixed(2)+' 24 0 0 '+(l?(w>0?0:1):(w>0?1:0))+' 30 4Z');
    $('.gz-moon text').textContent=ES?ES.day(dt(mid)):long(dt(mid)).replace(/^\w+ /,'');
    herd.forEach(function(h,i){var q=WHERE[m];h[0].style.transform='translate('+(q[0]+h[1]*q[2]*1.9).toFixed(1)+'px,'+(q[1]+h[2]*q[2]*.62).toFixed(1)+'px)';});
    bars.forEach(function(r,i){r.setAttribute('class',i===m?'on':'');});
  }
  function put(q,t){var e=$(q);if(e&&e.textContent!==t)e.textContent=t;}
  function word(n){return N[n]||String(n);}
  function Cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  function nights(n){return word(n)+(n===1?' night':' nights');}
  function dt(t){return new Date(t+EAT);}
  function long(d){return DAY[d.getUTCDay()]+' '+d.getUTCDate()+' '+MON[d.getUTCMonth()];}
  function full(d){return long(d)+' '+d.getUTCFullYear();}
  function two(n){return ('0'+n).slice(-2);}
  /* new moon number k since January 2000 */
  function newMoon(k){
    var T=k/1236.85,s=function(x){return Math.sin(x*R);},E=1-.002516*T-.0000074*T*T;
    var M=2.5534+29.1053567*k,m=201.5643+385.81693528*k+.0107582*T*T,F=160.7108+390.67050284*k-.0016118*T*T,O=124.7746-1.56375588*k;
    var j=2451550.09766+29.530588861*k+.00015437*T*T-.4072*s(m)+.17241*E*s(M)+.01608*s(2*m)+.01039*s(2*F)+.00739*E*s(m-M)-.00514*E*s(m+M)+.00208*E*E*s(2*M)-.00111*s(m-2*F)-.00057*s(m+2*F)+.00056*E*s(2*m+M)-.00042*s(3*m)-.00017*s(O);
    return (j-2440587.5)*D-69e3;
  }
  function moonNear(t){var k=Math.round((t-Date.UTC(2000,0,6,18,14))/(29.530588861*D)),b=newMoon(k);[k-1,k+1].forEach(function(q){var x=newMoon(q);if(Math.abs(x-t)<Math.abs(b-t))b=x;});return b;}
  /* minutes after midnight, Tanzanian time */
  function sun(t){
    var n=(t+9*36e5)/D-10957.5,g=(357.528+.9856003*n)*R,L=280.46+.9856474*n,l=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=23.439*R;
    var dec=Math.asin(Math.sin(e)*Math.sin(l)),ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l))/R,eq=((L-ra+180)%360+360)%360-180,p=-2.4*R;
    var h=Math.acos((Math.sin(-.833*R)-Math.sin(p)*Math.sin(dec))/(Math.cos(p)*Math.cos(dec)))/R,noon=720+180-4*34.8-4*eq;
    return [noon-4*h,noon+4*h];
  }
  function clock(m){m=Math.round(m);return Math.floor(m/60)+':'+two(m%60);}
  function plan(v){
    var low=v.climb?8:2,sea=v.sea?Math.max(2,Math.min(5,Math.round(v.nights*.24))):0,wild=v.nights-low-sea;
    return {low:low,sea:sea,wild:wild,tight:wild<4};
  }
  /* one line per traveller across Kilimanjaro, the parks and the coast */
  var svg=$('.gz-fig svg'),LN=[],now=[],anim=0;
  var X=[14,120,226,332,438,544,626],INK=['#1c3325','#8d4a2b','#2f6272','#6d5a1e','#5b3a55','#3f4b2a','#9a3f3f','#33405e'];
  for(var i=0;i<8;i++){var p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('fill','none');p.setAttribute('stroke',INK[i]);p.setAttribute('stroke-width','3');p.setAttribute('stroke-linecap','round');svg.insertBefore(p,svg.firstChild);LN.push(p);}
  function shape(v){
    var out=[],up=v.climb?Math.max(1,Math.min(v.people,v.people>2?2:v.people)):0,late=v.late&&v.people>1,early=v.early&&v.people>1;
    for(var i=0;i<8;i++){
      var on=i<v.people,b=108+(i-(v.people-1)/2)*7,y=[b,b,b,b,b,b,b],a=0,z=v.sea?6:4.4;
      if(i<up){y[1]=36+i*8;y[0]=b-6;}else if(v.climb){y[1]=b+28;}
      if(late&&i>=Math.max(up,Math.ceil(v.people/2))){a=1.35;y[1]=b+34;}
      if(early&&i===0){z=3.6;}
      if(v.sea){y[5]=b+22;y[6]=b+22;}
      y[3]=b-8;
      out.push({y:y,a:a,z:z,o:on?1:0});
    }
    return out;
  }
  function yAt(y,x){var i=Math.min(5,Math.floor(x)),k=x-i;k=k*k*(3-2*k);return y[i]+(y[i+1]-y[i])*k;}
  function xAt(x){var i=Math.min(5,Math.floor(x));return X[i]+(X[i+1]-X[i])*(x-i);}
  function draw(s){s.forEach(function(l,i){var d='';for(var q=0;q<=48;q++){var x=l.a+(l.z-l.a)*q/48;d+=(q?'L':'M')+xAt(x).toFixed(1)+' '+yAt(l.y,x).toFixed(1);}LN[i].setAttribute('d',d);LN[i].style.opacity=l.o;});}
  function go(to){
    cancelAnimationFrame(anim);if(calm||!now.length){now=to;draw(to);return;}
    var from=now,t0=0;(function step(t){t0=t0||t||performance.now();var k=Math.min(1,((t||t0)-t0)/620);k=1-Math.pow(1-k,3);
      now=to.map(function(b,i){var a=from[i];return {y:b.y.map(function(y,j){return a.y[j]+(y-a.y[j])*k;}),a:a.a+(b.a-a.a)*k,z:a.z+(b.z-a.z)*k,o:a.o+(b.o-a.o)*k};});
      draw(now);if(k<1)anim=requestAnimationFrame(step);})();
  }
  function read(){
    var f=form.elements,d=f.when.value.split('-').map(Number);
    var t=d.length===3&&d[0]>2000?Date.UTC(d[0],d[1]-1,d[2])-EAT:first;
    return {name:f.name.value.trim().slice(0,28),t:t,nights:+f.nights.value,people:+f.people.value,climb:f.climb.checked,sea:f.sea.checked,late:f.late.checked,early:f.early.checked,cake:f.cake.checked};
  }
  /* every sentence on the page; es.js carries the Spanish edition */
  function write(c){
    var v=c.v,p=c.p,one=v.people===1,W=Cap(word(v.people)),rest=c.rest,up=c.up,r=c.rain,L=[],mon=MON[c.mm];
    L.push((v.name?v.name+(one?' lands':' and company land'):one?'Our reader lands':'The party lands')+' near Kilimanjaro on '+long(c.start)+'. '+(v.climb?'Those who climb go up slowly, seven days on the mountain, because the air is thin and the hurry does not help. '+(rest?(v.late?'The others arrive when it is over, and everyone meets for dinner.':'The others stay low, with coffee farms, waterfalls and warm springs.'):''):'The first '+nights(p.low)+' '+(p.low===1?'is':'are')+' quiet: coffee on the slopes, a warm spring, a mountain that may or may not show itself.'+(v.late&&!one?' Part of the group arrives a little later and is forgiven.':'')));
    L.push(p.wild>0?Cap(nights(p.wild))+' among animals follow'+(p.wild===1?'s':'')+', with the sun up at '+c.up_at+' and gone by '+c.down_at+'. '+(v.cake?'One of those evenings there is a birthday. The cake is a secret, so please do not read this aloud. ':'')+(v.early&&!one?'One traveller has to go home early, and somebody will go along to the airport.':''):'There is no time left for animals, which seems a pity.');
    L.push(v.sea?'The last '+nights(p.sea)+' '+(p.sea===1?'is':'are')+' in Zanzibar: the old town first, then a beach and no plan.':'They fly home from the mainland, with red dust in every pocket.');
    var parts=[];if(v.climb)parts.push('Kilimanjaro');parts.push('the parks');if(v.sea)parts.push('the sea');
    return {
      one_copy:'One copy, for '+(v.name||'you'),date:full(c.start),nights:Cap(nights(v.nights)),
      early:c.days>1?'Printed '+c.days+' days early':'Printed just in time',
      head:one?(v.name?v.name+' leaves for Tanzania.':'One leaves for Tanzania.'):W+' leave for Tanzania.',
      deck:v.climb?(rest?(up===2?'Two':'One')+' will climb Kilimanjaro. The other'+(rest>1?'s are':' is')+' said to be resting.':(one?'The plan includes':'Both plan to climb')+' Kilimanjaro. Knees have been consulted.'):v.sea?'Animals first, then the sea. Shoes optional from the second week.':'No beach, no summit. Just animals, and the people who can read them.',
      cols:L,
      moon:c.inTrip?['No moon on '+long(c.nm)+'.','That is the night for stars. We would try to have you far from any lamp.']:['Moon expected.',(c.gap>0?'It will be shrinking':'It will be growing')+' while you are among the animals. The nearest dark night is '+long(c.nm)+'. Moving the trip a few days would catch it.'],
      sun:['Sun up at '+c.up_at+'.','Down at '+c.down_at+', and dark twenty minutes later. Tea comes to your tent before six. You will not mind. Not much.'],
      herd:HERD[c.mm],
      rain:[r<2?'No rain usual in '+mon+'.':r+' mm of rain usual in '+mon+'.',r<20?'Dust, golden grass, and everyone at the river. Bring a scarf.':r<120?'Showers, then sun. Everything is green, including your shoes.':'It pours, mostly in the afternoon. The country is empty and very beautiful.'],
      fix:p.tight?(p.wild<1?'This does not fit in '+nights(v.nights)+'. ':Cap(nights(p.wild))+' for the parks is too few. ')+(v.climb?'We would add '+word(4-Math.max(0,p.wild))+' or more, or leave the summit for another year.':v.sea?'We would leave out the sea, or stay longer.':'We would stay longer.'):'This is a first edition. Baraka will correct it, and he usually improves it.',
      map:W+(one?' traveller':' travellers')+(v.climb?', '+word(up)+' climbing Kilimanjaro first':'')+(v.late&&!one?', some arriving later':'')+(v.early&&!one?', one leaving early':'')+(v.sea?', ending by the sea':''),
      msg:(one?'One person':W+' people')+', '+nights(v.nights)+' from '+full(c.start)+': '+parts.join(', ')+'.'+(v.late&&!one?' Some of us arrive later.':'')+(v.early&&!one?' One of us has to leave early.':'')+(v.cake?' There is a birthday on the way.':'')+' ',
      said:'Your page has been set again. '
    };
  }
  function print(){
    var v=read(),p=plan(v),mid=v.t+(p.low+Math.max(1,p.wild)/2)*D,mm=dt(mid).getUTCMonth(),s=sun(mid),nm=moonNear(mid),up=v.climb?Math.min(v.people,2):0;
    var w=(ES?ES.write:write)({v:v,p:p,start:dt(v.t),nm:dt(nm),mm:mm,rain:RAIN[mm],up:up,rest:v.people-up,up_at:clock(s[0]),down_at:clock(s[1]),
      days:Math.round((v.t-Date.now())/D),gap:Math.round((nm-mid)/D),inTrip:nm>v.t&&nm<v.t+v.nights*D});
    form.elements.nights.nextElementSibling.textContent=v.nights;form.elements.people.nextElementSibling.textContent=v.people;
    put('.gz-for',w.one_copy);put('.gz-date',w.date);put('.gz-n',w.nights);put('.gz-early',w.early);
    set('.gz-head',w.head);put('.gz-deck',w.deck);
    pictures(mm,s,mid);
    ['.gz-a','.gz-b','.gz-c'].forEach(function(q,i){put(q,w.cols[i]);});
    ['moon','sun','herd','rain'].forEach(function(k){put('.gz-'+k+' h4',w[k][0]);put('.gz-'+k+' p',w[k][1]);});
    put('.gz-fix p',w.fix);svg.setAttribute('aria-label',w.map);
    root.classList.toggle('gz-sea',v.sea);root.classList.toggle('gz-climb',v.climb);
    go(shape(v));
    $('.gz-send').setAttribute('data-talk-topic',w.msg);
    var say=$('.gz-say');clearTimeout(print.t);print.t=setTimeout(function(){say.textContent=w.said+w.head;},900);
  }
  /* the photograph is alive: ink until it is held or pointed at, then colour */
  var film=$('.gz-film video'),fb=$('.gz-film button'),want=!calm&&!(navigator.connection&&navigator.connection.saveData),near=false;
  function roll(){if(want&&near){if(!film.src)film.src=film.dataset.src;var p=film.play();if(p&&p.catch)p.catch(function(){});}else film.pause();fb.setAttribute('aria-pressed',String(!want));}
  fb.addEventListener('click',function(){want=!want;near=true;roll();});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){near=e[0].isIntersecting;roll();},{threshold:.2}).observe(film);
  /* default: the first Saturday of the next July that is at least four months away */
  var y=new Date().getUTCFullYear();while(Date.UTC(y,6,1)-Date.now()<120*D)y++;
  var first=Date.UTC(y,6,1);while(new Date(first).getUTCDay()!==6)first+=D;first-=EAT;
  var iso=function(t){return dt(t).toISOString().slice(0,10);};
  form.elements.when.value=iso(first);form.elements.when.min=iso(Date.now());
  form.addEventListener('input',print);form.addEventListener('submit',function(e){e.preventDefault();});
  $('.gz-print').addEventListener('click',function(){document.documentElement.classList.add('gz-printing');window.print();});
  addEventListener('afterprint',function(){document.documentElement.classList.remove('gz-printing');});
  print();root.classList.add('gz-on');
  window.EnkiamaPaper={newMoon:moonNear,sun:sun,plan:plan};
})();
