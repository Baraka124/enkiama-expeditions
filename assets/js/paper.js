/* Gazeti: a newspaper for one reader, with one page for each day of the journey they choose.
   Sunrise and sunset are computed for each night's bed, new moons with Meeus' series (minutes),
   the herds are where they usually are that month.
   The order of the days comes from paper-plan.js, the words and pictures from paper-pages.js. */
(function(){
  'use strict';
  var root=document.getElementById('paper');if(!root)return;
  var BASE=document.currentScript.src.replace(/js\/paper\.js.*$/,'images/'),ES=window.EnkPaper,P=window.EnkiamaPlan,G=window.EnkiamaPages,cur=0,R=Math.PI/180,D=864e5,EAT=108e5,form=root.querySelector('form'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var MON='January February March April May June July August September October November December'.split(' '),DAY='Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');
  var N='no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twenty-one twenty-two twenty-three twenty-four'.split(' ');
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};
  function $(q){return root.querySelector(q);}
  /* the headline is set letter by letter, like type */
  function set(q,t){
    var e=$(q);if(e.dataset.t===t)return;var old=e.dataset.t||'';e.dataset.t=t;e.textContent='';
    t.split(' ').forEach(function(w,i,all){
      var s=document.createElement('span');s.className='gz-w';
      w.split('').forEach(function(c){var b=document.createElement('span');b.textContent=c;s.appendChild(b);});
      e.appendChild(s);if(i<all.length-1)e.appendChild(document.createTextNode(' '));
    });
    if(calm||set.still||!old||!e.animate)return;
    [].forEach.call(e.querySelectorAll('.gz-w>span'),function(b,i){if(old.charAt(i)===t.charAt(i)&&i<3)return;b.animate([{opacity:0,transform:'translateY(.32em) rotateX(-70deg)'},{opacity:1,transform:'none'}],{duration:420,delay:i*16,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});});
  }
  var NS='http://www.w3.org/2000/svg';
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
  function sun(t,lat,lon){
    lat=lat==null?-2.4:lat;lon=lon==null?34.8:lon;
    var n=(t+9*36e5)/D-10957.5,g=(357.528+.9856003*n)*R,L=280.46+.9856474*n,l=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=23.439*R;
    var dec=Math.asin(Math.sin(e)*Math.sin(l)),ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l))/R,eq=((L-ra+180)%360+360)%360-180,p=lat*R;
    var h=Math.acos((Math.sin(-.833*R)-Math.sin(p)*Math.sin(dec))/(Math.cos(p)*Math.cos(dec)))/R,noon=720+180-4*lon-4*eq;
    return [noon-4*h,noon+4*h];
  }
  function clock(m){m=Math.round(m);return Math.floor(m/60)+':'+two(m%60);}
  /* one line per traveller; heights in metres, the camps are those of the Machame route */
  var BED={moshi:900,arusha:1400,karatu:1500,mto:960,central:1500,south:1650,west:1250,north:1450,natron:610,selela:1000,escarp:1300,town:0,coast:0,last:1400},CAMP=[2835,3750,3976,4035,4673,3100],TOP=5895;
  var map=$('.gz-map'),svg=map.querySelector('svg'),LN=[],now=[],anim=0,Q=120;
  var INK=['#1c3325','#a4522a','#3f6b5c','#8a6f1c','#6b3f63','#4a5a30','#9a3f3f','#4a3d30'];
  for(var i=0;i<8;i++){var pth=document.createElementNS(NS,'path');pth.setAttribute('fill','none');pth.setAttribute('stroke',INK[i]);pth.setAttribute('stroke-width','2.6');pth.setAttribute('vector-effect','non-scaling-stroke');pth.setAttribute('stroke-linecap','round');pth.setAttribute('stroke-linejoin','round');svg.appendChild(pth);LN.push(pth);}
  function way(p,climbs){
    var a=[];
    p.stops.forEach(function(s){
      if(s.who&&(s.who==='up')!==climbs)return;
      for(var n=0;n<s.n;n++){
        if(s.id==='mountain'){if(n===5)a.push([s.at+5,TOP]);a.push([s.at+n+.5,CAMP[n]]);}
        else a.push([s.at+n+.5,BED[s.id]]);
      }
    });
    return a;
  }
  function high(a,x){
    if(x<=a[0][0])return a[0][1];
    for(var i=1;i<a.length;i++)if(x<=a[i][0]){var k=(x-a[i-1][0])/(a[i][0]-a[i-1][0]);k=k*k*(3-2*k);return a[i-1][1]+(a[i][1]-a[i-1][1])*k;}
    return a[a.length-1][1];
  }
  function shape(v,p){
    var out=[],top=p.up?6200:2600,up=way(p,true),low=way(p,false),n=p.total,meet=p.stops.filter(function(s){return s.late;})[0];
    for(var i=0;i<8;i++){
      var climbs=i<p.up,a=climbs?up:low,late=meet&&!climbs&&i>=(p.up||Math.ceil(v.people/2)),x0=late?meet.at/n:0,x1=p.out&&i===(p.up<v.people?v.people-1:0)?(p.out.at+p.out.n)/n:1,y=[];
      if(!a.length)a=up;
      for(var q=0;q<=Q;q++){var x=x0+(x1-x0)*q/Q;y.push(196-high(a,x*n)/top*178+(i-(v.people-1)/2)*9.5);}
      out.push({y:y,a:x0,z:x1,o:i<v.people?1:0});
    }
    return out;
  }
  function draw(s){s.forEach(function(l,i){var d='';for(var q=0;q<=Q;q++)d+=(q?'L':'M')+(6+(l.a+(l.z-l.a)*q/Q)*988).toFixed(1)+' '+l.y[q].toFixed(1);LN[i].setAttribute('d',d);LN[i].style.opacity=l.o;});}
  function go(to){
    cancelAnimationFrame(anim);if(calm||!now.length){now=to;draw(to);return;}
    var from=now,t0=0;(function step(t){t0=t0||t||performance.now();var k=Math.min(1,((t||t0)-t0)/700);k=1-Math.pow(1-k,3);
      now=to.map(function(b,i){var a=from[i];return {y:b.y.map(function(y,j){return a.y[j]+(y-a.y[j])*k;}),a:a.a+(b.a-a.a)*k,z:a.z+(b.z-a.z)*k,o:a.o+(b.o-a.o)*k};});
      draw(now);if(k<1)anim=requestAnimationFrame(step);})();
  }
  /* the names under the line: only those with room */
  function names(p){
    names.p=p;
    [].forEach.call(map.querySelectorAll('span'),function(e){e.remove();});
    function tag(t,from,n,cls){var w=n/p.total;var e=document.createElement('span');e.textContent=t;e.className=cls||'';e.style.left=((from+n/2)/p.total*100).toFixed(2)+'%';map.appendChild(e);if(e.offsetWidth>w*map.clientWidth+(cls?60:4))e.remove();}
    if(p.up){tag(T('Kilimanjaro, 5,895 m'),p.stops[1].at+5-2,4,'top');if(p.rest&&!p.late)tag(T('Moshi and Arusha'),0,p.low);}else tag(T('Moshi and Arusha'),0,p.low);
    var back=p.stops.filter(function(s){return s.id==='natron'||s.id==='selela'||s.id==='escarp';}).reduce(function(n,s){return n+s.n;},0);
    tag(T('The parks'),p.low,p.wild-back);tag(T('The Rift'),p.endAt-back,back);
    if(p.stops[p.stops.length-1].id!=='last')tag(T('The sea'),p.endAt,p.total-p.endAt);
  }
  /* where you sleep: the name of the place, and one line about why */
  var NAME={moshi:T('Moshi'),mountain:T('Kilimanjaro').replace(/^el /,''),arusha:T('Arusha'),karatu:T('Karatu, by the crater'),mto:T('Mto wa Mbu'),central:T('Central Serengeti'),south:T('Southern Serengeti'),west:T('Western Serengeti'),north:T('Northern Serengeti'),natron:T('Lake Natron'),selela:T('The Maasai valley'),escarp:T('Above Lake Manyara'),town:T('Stone Town'),coast:T('The north coast of Zanzibar'),last:T('Arusha again')};
  var OUT={coffee:T('coffee and the waterfall at Materuni'),springs:T('the warm springs at Kikuletwa'),chala:T('Lake Chala, inside its crater'),duluti:T('the forest around Lake Duluti'),giraffes:T('giraffes in Arusha National Park'),city:T('Arusha and its market')};
  function list(a){a=a.map(function(k){return OUT[k];});var z=a.pop();return a.length?a.join(', ')+T(' and ')+z:z||'';}
  function line(s,v){
    var t='';
    if(s.land)t=(v.arr==='am'?T('You land in the morning. A shower, a sleep, and only then the town.'):T('You land in the evening. Dinner and bed. Tanzania starts tomorrow.'))+' ';
    if(s.who==='up')t+=s.id==='moshi'?T('Then boots, bags and guides, checked twice.'):'';
    if(s.trips&&s.trips.length)t+=T('From here: {l}.',{l:list(s.trips.slice())});
    if(s.id==='mountain')t=T('Seven days by the Machame route, slowly. The summit comes at dawn on the sixth.');
    if(s.id==='arusha'&&s.meet)t=T('Boots off. Everyone at the same table.');
    if(s.id==='arusha'&&!t)t=T('The last good road, and the first early night.');
    if(s.late)t+=' '+T('The others land today.');
    if(s.id==='karatu')t=v.parks==='short'?T('Tarangire one day, the crater the next, and the same bed to come back to.'):T('Tarangire first, then the crater at dawn. The same bed both nights.');
    if(s.id==='mto')t=T('Elephants in Tarangire on the way, and a bed under the wall of the Rift.');
    if(s.id==='central')t=s.dawn?T('Down into the crater at first light, and out on the plains by evening.'):T('Big plains, big cats, and nothing planned for the middle of the day.');
    if(s.id==='north')t=T('The Mara river. The herds decide the rest.');
    if(s.id==='west')t=T('The Grumeti river, where the herds stop to think.');
    if(s.id==='south')t=T('The crater at first light, then the short grass where the calves are born.');
    if(s.id==='natron')t=T('Out by Klein’s Gate and down through Loliondo. The lowest bed on the mainland, and the hottest.');
    if(s.id==='selela')t=s.after?T('Past Ol Doinyo Lengai and down the valley. One evening, one fire, nothing staged.'):T('Under the wall of the Rift, among people who live here. One evening, one fire.');
    if(s.id==='escarp')t=T('The lake below, and a light day on purpose.');
    if(s.id==='town')t=T('A small plane over the water. The old town first, so that the beach is not a shock.');
    if(s.id==='coast')t=T('Sand, warm water, and no plan.');
    if(s.id==='last')t=T('A long shower, red dust in the suitcase, and a flight tomorrow.');
    if(s.cake)t+=' '+T('There is a cake. Say nothing.');
    if(s.early)t+=' '+T('One of you goes home from here, with company to the airport.');
    return t.trim();
  }
  /* what is inside: every stop, and the day its page begins */
  function table(v,p,span){
    var ol=$('.gz-plan ol');ol.textContent='';
    p.stops.forEach(function(s){
      var li=document.createElement('li'),b=document.createElement('button'),d=document.createElement('span'),h=document.createElement('b'),t=document.createElement('p');
      b.type='button';d.textContent=span(dt(v.t+s.at*D),dt(v.t+(s.at+s.n)*D));h.textContent=NAME[s.id];
      if(s.who){var w=document.createElement('i');w.textContent=s.who==='up'?(p.up===1?T('who climbs'):T('those who climb')):(p.rest===1?T('who does not'):T('those who do not'));h.appendChild(document.createTextNode(' '));h.appendChild(w);}
      b.appendChild(d);b.appendChild(document.createTextNode(' '));b.appendChild(h);b.addEventListener('click',function(){turn(s.at+1);});
      t.textContent=line(s,v);li.appendChild(b);li.appendChild(t);ol.appendChild(li);
    });
  }
  function read(){
    var f=form.elements,d=f.when.value.split('-').map(Number);
    var t=d.length===3&&d[0]>2000?Date.UTC(d[0],d[1]-1,d[2])-EAT:first;
    return {name:f.name.value.trim().slice(0,28),t:t,arr:f.arr.value,nights:+f.nights.value,people:+f.people.value,trips:[].map.call(form.querySelectorAll('input[name=trip]:checked'),function(e){return e.value;}),climb:f.climb.value,parks:f.parks.value,back:f.back.value,end:f.end.value,late:f.late.checked,early:f.early.checked,cake:f.cake.checked};
  }
  function show(v){
    form.elements.nights.value=v.nights;['climb','parks','back','end'].forEach(function(n){form.elements[n].value=v[n];});
    [].forEach.call(form.querySelectorAll('input[name=trip]'),function(e){e.checked=v.trips.indexOf(e.value)>-1;});
  }
  var LEFT={natron:T('Lake Natron'),villages:T('the Maasai valley'),trips:T('some of the first outings'),beach:T('the beach'),mountain:T('the summit'),serengeti:T('the Serengeti'),town:T('Stone Town')};
  /* keep only what makes sense together, and say what changed */
  function settle(from){
    var v=read(),note='',f=form.elements;
    if(v.people===1&&(v.climb==='1'||v.climb==='2'))v.climb='all';
    if(v.people===2&&v.climb==='2')v.climb='all';
    if(v.trips.length>3){var kept=v.trips.filter(function(x){return x!==settle.old;}).slice(0,2);v.trips=from&&from.name==='trip'&&from.checked?kept.concat(from.value):v.trips.slice(0,3);note=T('Three outings are enough. We took one out.');}
    if(from&&from.name==='trip'&&from.checked)settle.old=from.value;
    var p=P.stops(v);if(v.back==='natron'&&!p.north){v.back='villages';if(from)note=T('Lake Natron is reached from the northern Serengeti, so we left it out.');}
    p=P.stops(v);
    if(p.total>v.nights){
      if(from&&['when','people','arr','nights'].indexOf(from.name)<0){v.nights=p.total;note=T('That makes it {n}.',{n:ES?ES.nights(p.total):nights(p.total)});}
      else{v=P.fit(v);if(v.out.length)note=T('To fit, we left out {l}.',{l:v.out.map(function(k){return LEFT[k];}).join(', ')});}
    }
    show(v);
    /* offer only what is possible from here */
    var solo=v.people===1;p=P.stops(v);
    function opt(n,val,on,txt){var e=form.querySelector('select[name="'+n+'"] option[value="'+val+'"]'),i;if(e){e.hidden=e.disabled=!on;if(txt)e.textContent=txt;}else{i=form.querySelector('input[name="'+n+'"]');i.parentNode.hidden=!on;}}
    opt('climb','0',1,solo?T('I will not climb Kilimanjaro'):T('Nobody climbs Kilimanjaro'));opt('climb','1',!solo);opt('climb','2',v.people>2);opt('climb','all',1,solo?T('I climb Kilimanjaro'):v.people===2?T('We both climb Kilimanjaro'):T('We all climb Kilimanjaro'));
    opt('back','natron',p.north);opt('late','1',!solo&&!(p.up===v.people));opt('early','1',!solo);
    var free=!p.up||(p.rest&&!p.late),row=$('.gz-r-trips');row.classList.toggle('off',!free);[].forEach.call(row.querySelectorAll('input'),function(e){e.disabled=!free;});
    put('#gzHint',!free?(p.rest?T('The mountain has these days. The others land when it is over.'):T('The mountain has these days.')):p.up?T('For whoever stays low. Up to three.'):v.arr==='am'?T('Up to three. You land early, so a short one fits the same day.'):T('Up to three, from the morning after you land.'));
    put('.gz-note',note);
    return v;
  }
  /* every sentence on the page; es.js carries the Spanish edition */
  function span(a,b){return a.getUTCMonth()===b.getUTCMonth()?a.getUTCDate()+'–'+b.getUTCDate()+' '+MON[b.getUTCMonth()]:a.getUTCDate()+' '+MON[a.getUTCMonth()]+' – '+b.getUTCDate()+' '+MON[b.getUTCMonth()];}
  function write(c){
    var v=c.v,p=c.p,one=v.people===1,W=Cap(word(v.people)),rest=p.rest,up=p.up,L=[],mon=MON[c.mm],sea=v.end!=='home',ends=p.total-p.endAt;
    var a=(v.name?v.name+(one?' lands':' and company land'):one?'Our reader lands':'The party lands')+' near Kilimanjaro on '+long(c.start)+(v.arr==='am'?', early enough for breakfast. Nobody is asked to do anything clever before lunch.':', after dark. Dinner has been kept warm, and nobody mentions the plan until morning.');
    if(up)a+=' '+(rest?'Those who climb go':one?'Our climber goes':'Everyone goes')+' up slowly, because the air is thin and hurry does not help.'+(rest?(p.late?' The others arrive when it is over.':' The others stay low and insist that it is just as tiring.'):'');
    L.push(a);
    L.push(Cap(nights(p.wild))+' among animals follow. '+(v.parks==='herds'?'The route goes where the herds usually are in '+mon+'. The herds have not signed anything. ':'')+(v.back==='fly'?'':'The way back goes down through the Rift Valley, because the same road twice is a pity. ')+(sea?'The last '+nights(ends)+' '+(v.end==='sea'?'belong to Zanzibar: the old town first, then a beach and no plan.':'are in Stone Town, where the streets were not designed to be understood.'):'They fly home from the mainland, with red dust in every pocket.'));
    return {
      one_copy:'One copy, for '+(v.name||'you'),date:full(c.start),nights:Cap(nights(v.nights)),land:long(c.start),
      early:c.days>1?'Printed '+c.days+' days early':'Printed just in time',
      head:one?(v.name?v.name+' leaves for Tanzania.':'One leaves for Tanzania.'):W+' leave for Tanzania.',
      deck:up?(rest?Cap(word(up))+' will climb Kilimanjaro. The other'+(rest>1?'s have':' has')+' other plans.':(one?'Kilimanjaro first':up===2?'Both climb Kilimanjaro first':'All of them climb Kilimanjaro first')+', and the animals after it.'):sea?'Animals first, then the sea.':'Animals, and the people who can read them.',
      cols:L,
      fix:'This is a first edition. We correct it together, and it usually improves.',
      map:W+(one?' traveller':' travellers')+(up?', '+word(up)+' climbing Kilimanjaro first':'')+(p.late?', some arriving later':'')+(p.early?', one leaving early':'')+(sea?', ending by the sea':''),
      msg:(one?'One person':W+' people')+', '+nights(v.nights)+' from '+full(c.start)+', landing in the '+(v.arr==='am'?'morning':'evening')+'. '+(up?(up===v.people?(one?'I climb':'We all climb'):Cap(word(up))+' of us climb'+(up===1?'s':''))+' Kilimanjaro. ':'')+'The route: '+c.route+'.'+(p.late?' Some of us arrive later.':'')+(p.early?' One of us has to leave early.':'')+(v.cake?' There is a birthday on the way.':'')+' ',
      said:'Your page has been set again. '
    };
  }
  var LL={moshi:[-3.35,37.34],mountain:[-3.08,37.35],arusha:[-3.39,36.68],last:[-3.39,36.68],karatu:[-3.34,35.67],mto:[-3.37,35.86],central:[-2.4,34.8],south:[-2.99,35],west:[-2.2,34],north:[-1.65,34.9],natron:[-2.45,36.05],selela:[-3.2,35.95],escarp:[-3.4,35.8],town:[-6.16,39.19],coast:[-5.73,39.3]};
  var CAMPS=[T('Machame Camp'),T('Shira'),T('Barranco'),T('Karanga'),T('Barafu'),T('Mweka')];
  var HERDS={south:T('The herds are usually in the south, with their calves.'),central:T('The herds are usually moving through the centre. The roads are wet.'),west:T('The herds are usually in the west, looking at the river.'),north:T('The herds are usually in the north, and some days they cross the river.'),back:T('The herds are usually on their way back south, after the rain.')};
  var WHEN=['south','south','south','central','central','west','north','north','north','north','back','south'];
  var page=$('.gz-page'),stack=$('.gz-stack'),state=null,cover=false;
  function metres(h){return ES?String(h).replace(/(\d)(\d{3})$/,'$1.$2'):h.toLocaleString('en');}
  /* a photograph arrives in ink and turns to colour, as if it were drying */
  function picture(fig,id,small){
    var i=fig.querySelector('img'),c=G.PIC[id],k=fig.querySelector('figcaption');if(fig.dataset.id===id)return;fig.dataset.id=id;fig.classList.remove('dry');
    i.alt=c[2];if(k)k.textContent=c[2];i.style.objectPosition=c[3];if(cover)i.loading='eager';i.removeAttribute('srcset');i.src=BASE+c[small||innerWidth<700?1:0];
    clearTimeout(fig.t);fig.t=setTimeout(function(){fig.classList.add('dry');},calm?0:650);
  }
  /* tonight: the bed, the sun and the moon of that date, at that place */
  function tonight(s,v){
    var q=s.s,camp=q.id==='mountain',h=camp?CAMP[s.k]:BED[q.id],t=v.t+(q.at+s.k)*D,l=LL[q.id],u=sun(t,l[0],l[1]),x=function(m){return 4+(m-240)/960*112;},a=x(u[0]),b=x(u[1]);
    put('.gz-bed h4',camp?CAMPS[s.k]:NAME[q.id]);put('.gz-bed p',h?T('Tonight you sleep at {h} metres.',{h:metres(h)}):T('Tonight you sleep by the sea.'));
    var y=46-h/TOP*38,o=$('.gz-bed circle');o.setAttribute('cy',y.toFixed(1));o.setAttribute('cx',(4+h/TOP*26).toFixed(1));
    put('.gz-sun h4',T('Sun up at {a}.',{a:clock(u[0])}));put('.gz-sun p',T('Down at {b}, and dark twenty minutes later.',{b:clock(u[1])}));
    $('.gz-sun .arc').setAttribute('d','M'+a.toFixed(1)+' 46C'+(a+(b-a)*.2).toFixed(1)+' -8 '+(b-(b-a)*.2).toFixed(1)+' -8 '+b.toFixed(1)+' 46');$('.gz-sun circle').setAttribute('cx',a);$('.gz-sun circle').setAttribute('cy',46);
    var night=t+21*36e5,age=(((night-moonNear(night))/(29.530588861*D))%1+1)%1,w=Math.cos(age*2*Math.PI),g=age<.5,pc=Math.round((1-w)*50);
    $('.gz-moon .lit').setAttribute('d','M28 4A24 24 0 0 '+(g?1:0)+' 28 52A'+(Math.abs(w)*24).toFixed(2)+' 24 0 0 '+(g?(w>0?0:1):(w>0?1:0))+' 28 4Z');
    put('.gz-moon h4',pc<3?T('No moon tonight.'):pc>97?T('Full moon.'):T('The moon is {p}% full.',{p:pc}));
    put('.gz-moon p',pc<3?T('This is the night for stars.'):pc>97?T('Bright enough to see your own shadow.'):g?T('It is up when the sun goes, and sets in the night.'):T('It rises late. The evening belongs to the stars.'));
    var more=camp?[T('{p}% of the air.',{p:Math.round(Math.exp(6.63268-.1112*h/1000-.00149*h*h/1e6)/760*100)}),T('Compared with the sea. It is why you walk slowly.')]:/^(central|south|west|north)$/.test(q.id)?[T('The herds.'),HERDS[WHEN[dt(t).getUTCMonth()]]]:null;
    $('.gz-extra').hidden=!more;if(more){put('.gz-extra h4',more[0]);put('.gz-extra p',more[1]);var full_=camp?parseInt(more[0].replace(/\D/g,''),10)/5:20;[].forEach.call($('.gz-extra svg').children,function(e,i){e.setAttribute('class',i<full_?'':'no');if(camp){e.setAttribute('cx',5+i%5*10);e.setAttribute('cy',11+Math.floor(i/5)*10);e.setAttribute('r',3);}else{e.setAttribute('cx',4+(i*37%71)*1.3);e.setAttribute('cy',14+(i*29%31));e.setAttribute('r',1.7);}});}
  }
  /* set one page: 0 is the front page, then one for each day, and the day of the flight home */
  function show_(n){
    var v=state.v,p=state.p,w=state.w,all=p.total+1;cur=Math.max(0,Math.min(all,n));
    var c=!cur,s=c?null:G.page(v,p,cur-1),home=s&&s.home;
    page.classList.toggle('gz-cover',c);
    put('.gz-date',c?w.date:Cap(ES?ES.full(dt(v.t+(cur-1)*D)):full(dt(v.t+(cur-1)*D))));put('.gz-n',c?w.nights:T('Day {n} of {m}',{n:cur,m:all}));
    set('.gz-head',c?w.head:s.head);put('.gz-deck',c?w.deck:s.deck);
    picture($('.gz-pic'),c?'road':s.pic);
    put('.gz-a',c?w.cols[0]:home?w.fix:[s.text].concat(s.more).join(' '));put('.gz-b',c?w.cols[1]:'');
    $('.gz-plan').hidden=!c;$('.gz-last').hidden=!home;$('.gz-tonight').hidden=c||home;if(!c&&!home)tonight(s,v);
    var o=s&&s.other;$('.gz-else').hidden=!o;if(o){picture($('.gz-else figure'),o.pic,1);put('.gz-else h4',o.head);put('.gz-m',o.deck+' '+[o.text].concat(o.more).join(' '));}
    put('.gz-where',c?T('The front page. {n} more inside, one for each day.',{n:all}):'');
    put('.gz-next span',c?T('Open the paper'):cur===all?T('Back to the front page'):T('Turn the page'));$('.gz-prev').disabled=c;
    var k=$('.gz-walk');k.max=all;k.value=cur;step();
    /* the next picture is fetched before it is asked for */
    if(cover&&cur<all){var f=G.page(v,p,cur),im=new Image();im.src=BASE+G.PIC[f.pic][innerWidth<700?1:0];}
  }
  /* the sheet is lifted by its edge and laid over */
  var busy=0;
  function copy(){var c=page.cloneNode(true);c.classList.add('gz-leaf');c.setAttribute('aria-hidden','true');c.inert=true;c.style.height=page.offsetHeight+'px';return c;}
  function clear(){[].forEach.call(stack.querySelectorAll('.gz-leaf'),function(e){e.remove();});}
  function turn(n){
    var all=state.p.total+1;if(n>all)n=0;n=Math.max(0,n);if(n===cur)return;
    var on=n>cur,from=calm||!page.animate?null:copy(),id=++busy;clear();
    set.still=!!from;show_(n);set.still=false;
    var y=$('.gz-fig').getBoundingClientRect().top-90,below=$('.gz-pic').getBoundingClientRect().bottom>innerHeight-60;if(y<-20||(y>0&&below))window.scrollBy({top:y,behavior:calm||Math.abs(y)>600?'instant':'smooth'});
    root.classList.add('gz-read');
    if(!from)return;
    var leaf=on?from:copy(),ends=[{transform:'rotateY(0deg)',filter:'brightness(1)'},{transform:'rotateY(-62deg)',filter:'brightness(.9)',offset:.6},{transform:'rotateY(-91deg)',filter:'brightness(.72)'}];
    if(!on){from.style.zIndex=2;stack.appendChild(from);}
    leaf.style.zIndex=3;stack.appendChild(leaf);
    leaf.animate(on?ends:[ends[2],{transform:'rotateY(-62deg)',filter:'brightness(.9)',offset:.4},ends[0]],{duration:on?760:680,easing:'cubic-bezier(.45,.05,.35,1)',fill:'both'}).onfinish=function(){if(id===busy)clear();};
  }
  function print(e){
    var v=settle(e&&e.target),p=P.plan(v),mid=v.t+(p.low+Math.max(1,p.wild)/2)*D,route=[];
    p.stops.forEach(function(q){if(q.who!=='low'&&route[route.length-1]!==NAME[q.id])route.push(NAME[q.id]);});
    var w=(ES?ES.write:write)({v:v,p:p,start:dt(v.t),mm:dt(mid).getUTCMonth(),route:route.join(', '),days:Math.round((v.t-Date.now())/D)});
    [].forEach.call(form.querySelectorAll('.gz-pick select'),function(q){q.previousElementSibling.textContent=q.options[q.selectedIndex].text;});
    put('.gz-day span',w.land);put('.gz-for',w.one_copy);put('.gz-early',w.early);svg.setAttribute('aria-label',w.map);
    state={v:v,p:p,w:w};names(p);table(v,p,ES?ES.span:span);go(shape(v,p));
    /* a changed journey is announced on its front page */
    show_(e&&e.target&&e.target.name!=='name'?0:cur);
    [].forEach.call(document.querySelectorAll('#paper .gz-send'),function(a){a.setAttribute('data-talk-topic',w.msg);});
    var say=$('.gz-say');clearTimeout(print.t);print.t=setTimeout(function(){say.textContent=e?w.said+w.head:'';},900);
  }
  /* default: the first Saturday of the next July that is at least four months away */
  var y=new Date().getUTCFullYear();while(Date.UTC(y,6,1)-Date.now()<120*D)y++;
  var first=Date.UTC(y,6,1);while(new Date(first).getUTCDay()!==6)first+=D;first-=EAT;
  var iso=function(t){return dt(t).toISOString().slice(0,10);};
  form.elements.when.value=iso(first);form.elements.when.min=iso(Date.now());
  form.elements.when.addEventListener('click',function(){try{this.showPicker();}catch(e){}});
  /* an example until somebody touches it */
  form.addEventListener('input',function(){if(window.Enkiama&&window.Enkiama.step)window.Enkiama.step('paper');if(root.classList.contains('gz-own'))return;root.classList.add('gz-own');put('.gz-ex',T('This edition is yours.'));put('.gz-kind',T('Tomorrow\u2019s news, today'));});
  /* the lines are also the way in: touch a day and its page opens */
  var walk=$('.gz-walk'),at=$('.gz-at'),tell=$('.gz-night'),first_=tell.textContent;
  function step(){
    var p=names.p,v=state.v,n=cur-1,seen=[];
    map.classList.toggle('on',cur>0);
    at.style.left=(6+Math.min(p.total,n+.5)/p.total*988)/10+'%';
    if(cur<1||n>=p.total){tell.textContent=cur<1?first_:T('The last page');walk.setAttribute('aria-valuetext',cur<1?w_():T('The last page'));return;}
    [[true,p.up],[false,p.rest]].forEach(function(g){
      if(!g[1])return;
      var s=p.stops.filter(function(q){return (!q.who||(q.who==='up')===g[0])&&n>=q.at&&n<q.at+q.n;})[0];
      if(!s||(!g[0]&&p.late&&p.up&&n<p.stops.filter(function(q){return q.late;})[0].at))return;
      var h=s.id==='mountain'?CAMP[n-s.at]:BED[s.id],same=seen.filter(function(q){return q.id===s.id;})[0];
      if(same)same.c+=g[1];else seen.push({id:s.id,c:g[1],h:h});
    });
    var one=v.people===1;
    tell.textContent=T('Night {n}, {d}.',{n:n+1,d:(ES?ES.day(dt(v.t+n*D)):long(dt(v.t+n*D)))})+' '+seen.map(function(q){
      var o={n:q.c,p:NAME[q.id],h:metres(q.h)};
      return one?T('You: {p}, {h} m.',o):q.c===v.people?T('All of you: {p}, {h} m.',o):T('{n} of you: {p}, {h} m.',o);
    }).join(' ');
    walk.setAttribute('aria-valuetext',tell.textContent);
  }
  function w_(){return T('Back to the front page');}
  walk.addEventListener('input',function(e){e.stopPropagation();busy++;clear();set.still=true;show_(+walk.value);set.still=false;});
  $('.gz-next').addEventListener('click',function(){turn(cur+1);});
  $('.gz-prev').addEventListener('click',function(){turn(cur-1);});
  /* a finger can turn it too */
  var sx=0,sy=0,sheet=$('.gz-sheet');
  sheet.addEventListener('touchstart',function(e){sx=e.touches.length===1?e.touches[0].clientX:0;sy=e.touches[0].clientY;},{passive:true});
  sheet.addEventListener('touchend',function(e){var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(!sx||Math.abs(dx)<64||Math.abs(dy)>Math.abs(dx)*.6)return;if(dx<0&&cur<=state.p.total)turn(cur+1);else if(dx>0&&cur)turn(cur-1);},{passive:true});
  form.addEventListener('input',print);form.addEventListener('submit',function(e){e.preventDefault();});
  $('.gz-print').addEventListener('click',function(){show_(0);document.documentElement.classList.add('gz-printing');window.print();});
  addEventListener('afterprint',function(){document.documentElement.classList.remove('gz-printing');});
  /* until somebody touches the paper, it prints the journey begun at the top of the page */
  addEventListener('enkiama:trip',function(e){
    if(root.classList.contains('gz-own'))return;
    var d=e.detail,f=form.elements,y=new Date().getUTCFullYear(),t;
    f.nights.value={0:6,1:9,2:13}[d.time];f.end.value=d.time==='0'?'home':'sea';f.back.value=d.pull==='2'&&d.time==='2'?'villages':'fly';f.parks.value=d.pull==='1'?'herds':'serengeti';
    [].forEach.call(form.querySelectorAll('input[name=trip]'),function(b){b.checked=d.time==='2'?/coffee|springs|city/.test(b.value):b.value==='coffee';});
    if(d.month){do{t=Date.UTC(y++,d.month-1,1);while(new Date(t).getUTCDay()!==6)t+=D;}while(t-Date.now()<45*D);f.when.value=iso(t-EAT);}
    cur=0;print();
  });
  print();cover=true;root.classList.add('gz-on');
  if('ResizeObserver' in window)new ResizeObserver(function(){root.style.setProperty('--side',$('.gz-side').offsetHeight+'px');names(names.p);}).observe($('.gz-side'));
  window.EnkiamaPaper={newMoon:moonNear,sun:sun};
})();
