/* Gazeti: a front page for one reader. Everything on it follows from what they choose.
   Sunrise and sunset are computed for the central Serengeti, new moons with Meeus' series (minutes),
   rain is the usual monthly amount in Tarangire, the herds are where they usually are.
   The order of the days comes from paper-plan.js. */
(function(){
  'use strict';
  var root=document.getElementById('paper');if(!root)return;
  var ES=window.EnkPaper,P=window.EnkiamaPlan,R=Math.PI/180,D=864e5,EAT=108e5,form=root.querySelector('form'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var MON='January February March April May June July August September October November December'.split(' '),DAY='Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');
  var N='no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twenty-one twenty-two twenty-three twenty-four'.split(' ');
  var RAIN=[85,97,130,166,46,5,0,0,1,14,71,99];
  var HERD=[['Herds still in the south.','Short grass, new grass, and most of the wildebeest in one place.'],['Half a million births expected.','The calves come in the south within a few weeks of each other. The lions have been informed.'],['Herds spread across the south.','Few visitors come this month. Their loss.'],['Herds on the move, roads permitting.','The long rains. Some camps close, and we will tell you which.'],['Long columns reported in the centre.','Nobody can say which day they pass. Anyone who does is guessing.'],['First river ahead.','The herds are usually in the west, looking at the Grumeti and thinking about it.'],['Front of the herd nears the north.','The rest is late. It is always late.'],['Half the herd may be in Kenya.','The other half is on our side of the river, considering its options.'],['Crossings possible in the north.','Before breakfast, or not at all. The river does not take bookings.'],['Herds turn for home.','The north empties of people faster than it empties of animals.'],['Rain in the south, and they can smell it.','The month nobody advertises.'],['Herds coming home.','The southern plains turn green before they fill.']];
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
    var when=(ES?ES.day(dt(mid)):long(dt(mid)).replace(/^\w+ /,'')).match(/^(\S+) (.*)$/),mt=$('.gz-moon text');mt.textContent='';[when[1],when[2]].forEach(function(t,i){var u=document.createElementNS(NS,'tspan');u.setAttribute('x',62);u.setAttribute('dy',i?17:-7);u.textContent=t;mt.appendChild(u);});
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
  /* one line per traveller; heights in metres, the camps are those of the Machame route */
  var BED={moshi:900,arusha:1400,karatu:1500,mto:960,central:1500,south:1650,west:1250,north:1450,natron:610,selela:1000,escarp:1300,town:0,coast:0,last:1400},CAMP=[2835,3750,3976,4035,4673,3100],TOP=5895;
  var map=$('.gz-map'),svg=map.querySelector('svg'),LN=[],now=[],anim=0,Q=120;
  var INK=['#1c3325','#a4522a','#2f6272','#8a6f1c','#6b3f63','#4a5a30','#9a3f3f','#33405e'];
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
      for(var q=0;q<=Q;q++){var x=x0+(x1-x0)*q/Q;y.push(196-high(a,x*n)/top*178+(i-(v.people-1)/2)*6.4);}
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
  function table(v,p,span){
    var ol=$('.gz-plan ol'),i=0;ol.textContent='';
    p.stops.forEach(function(s){
      var li=document.createElement('li'),d=document.createElement('p'),h=document.createElement('h5'),t=document.createElement('p');
      d.className='gz-when';d.textContent=span(dt(v.t+s.at*D),dt(v.t+(s.at+s.n)*D));h.textContent=NAME[s.id];
      if(s.who){var w=document.createElement('i');w.textContent=s.who==='up'?(p.up===1?T('who climbs'):T('those who climb')):(p.rest===1?T('who does not'):T('those who do not'));h.appendChild(document.createTextNode(' '));h.appendChild(w);}
      t.textContent=line(s,v);li.appendChild(d);li.appendChild(h);li.appendChild(t);ol.appendChild(li);i++;
    });
  }
  function radio(n){var e=form.querySelector('input[name="'+n+'"]:checked');return e?e.value:'';}
  function read(){
    var f=form.elements,d=f.when.value.split('-').map(Number);
    var t=d.length===3&&d[0]>2000?Date.UTC(d[0],d[1]-1,d[2])-EAT:first;
    return {name:f.name.value.trim().slice(0,28),t:t,arr:f.arr.value,nights:+f.nights.value,people:+f.people.value,trips:[].map.call(form.querySelectorAll('input[name=trip]:checked'),function(e){return e.value;}),climb:radio('climb'),parks:radio('parks'),back:radio('back'),end:radio('end'),late:f.late.checked,early:f.early.checked,cake:f.cake.checked};
  }
  function tick(n,val){var e=form.querySelector('input[name="'+n+'"][value="'+val+'"]');if(e)e.checked=true;}
  function show(v){
    form.elements.nights.value=v.nights;['climb','parks','back','end'].forEach(function(n){tick(n,v[n]);});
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
    function opt(n,val,on,txt){var e=form.querySelector('input[name="'+n+'"][value="'+val+'"]');e.parentNode.hidden=!on;if(txt)e.nextElementSibling.firstChild.textContent=txt;}
    opt('climb','0',1,solo?T('Not this time'):T('Nobody'));opt('climb','1',!solo);opt('climb','2',v.people>2);opt('climb','all',1,solo?T('I do'):v.people===2?T('Both of us'):T('All of us'));
    opt('back','natron',p.north);opt('late','1',!solo&&!(p.up===v.people));opt('early','1',!solo);
    var free=!p.up||(p.rest&&!p.late),row=$('.gz-r-trips');row.classList.toggle('off',!free);[].forEach.call(row.querySelectorAll('input'),function(e){e.disabled=!free;});
    put('#gzHint',!free?(p.rest?T('The mountain has these days. The others land when it is over.'):T('The mountain has these days.')):p.up?T('For whoever stays low. Up to three.'):v.arr==='am'?T('Up to three. You land early, so a short one fits the same day.'):T('Up to three, from the morning after you land.'));
    put('.gz-note',note);
    return v;
  }
  /* every sentence on the page; es.js carries the Spanish edition */
  function span(a,b){return a.getUTCMonth()===b.getUTCMonth()?a.getUTCDate()+'–'+b.getUTCDate()+' '+MON[b.getUTCMonth()]:a.getUTCDate()+' '+MON[a.getUTCMonth()]+' – '+b.getUTCDate()+' '+MON[b.getUTCMonth()];}
  function write(c){
    var v=c.v,p=c.p,one=v.people===1,W=Cap(word(v.people)),rest=p.rest,up=p.up,r=c.rain,L=[],mon=MON[c.mm],sea=v.end!=='home',ends=p.total-p.endAt;
    var a=(v.name?v.name+(one?' lands':' and company land'):one?'Our reader lands':'The party lands')+' near Kilimanjaro on '+long(c.start)+(v.arr==='am'?', early enough for breakfast. Nobody is asked to do anything clever before lunch.':', after dark. Dinner has been kept warm, and nobody mentions the plan until morning.');
    if(up)a+=' '+(rest?'Those who climb go':one?'Our climber goes':'Everyone goes')+' up slowly, because the air is thin and hurry does not help.'+(rest?(p.late?' The others arrive when it is over.':' The others stay low and insist that it is just as tiring.'):'');
    L.push(a);
    L.push(Cap(nights(p.wild))+' among animals follow, with the sun up at '+c.up_at+' and gone by '+c.down_at+'. '+(v.parks==='short'?'It is a short visit, so it keeps to two places and does them properly. ':v.parks==='herds'?'The route goes where the herds usually are in '+mon+'. The herds have not signed anything. ':'')+(v.back==='fly'?'':'The way back goes down through the Rift Valley, because the same road twice is a pity.'));
    L.push(sea?'The last '+nights(ends)+' '+(v.end==='sea'?'belong to Zanzibar: the old town first, then a beach and no plan.':'are in Stone Town, where the streets were not designed to be understood.'):'They fly home from the mainland, with red dust in every pocket.');
    return {
      one_copy:'One copy, for '+(v.name||'you'),date:full(c.start),nights:Cap(nights(v.nights)),land:long(c.start),
      early:c.days>1?'Printed '+c.days+' days early':'Printed just in time',
      head:one?(v.name?v.name+' leaves for Tanzania.':'One leaves for Tanzania.'):W+' leave for Tanzania.',
      deck:up?(rest?Cap(word(up))+' will climb Kilimanjaro. The other'+(rest>1?'s are':' is')+' said to be resting.':(one?'The plan includes':up===2?'Both plan to climb':'All of them plan to climb')+' Kilimanjaro. Knees have been consulted.'):sea?'Animals first, then the sea. Shoes optional towards the end.':'No beach, no summit. Just animals, and the people who can read them.',
      cols:L,
      moon:c.inTrip?['No moon on '+long(c.nm)+'.','That is the night for stars. We would try to have you far from any lamp.']:['Moon expected.',(c.gap>0?'It will be shrinking':'It will be growing')+' while you are among the animals. The nearest dark night is '+long(c.nm)+'. Moving the trip a few days would catch it.'],
      sun:['Sun up at '+c.up_at+'.','Down at '+c.down_at+', and dark twenty minutes later. Tea comes to your tent before six. You will not mind. Not much.'],
      herd:HERD[c.mm],
      rain:[r<2?'No rain usual in '+mon+'.':r+' mm of rain usual in '+mon+'.',r<20?'Dust, golden grass, and everyone at the river. Bring a scarf.':r<120?'Showers, then sun. Everything is green, including your shoes.':'It pours, mostly in the afternoon. The country is empty and very beautiful.'],
      fix:'This is a first edition. Baraka will correct it, and he usually improves it.',
      map:W+(one?' traveller':' travellers')+(up?', '+word(up)+' climbing Kilimanjaro first':'')+(p.late?', some arriving later':'')+(p.early?', one leaving early':'')+(sea?', ending by the sea':''),
      msg:(one?'One person':W+' people')+', '+nights(v.nights)+' from '+full(c.start)+', landing in the '+(v.arr==='am'?'morning':'evening')+'. '+(up?(up===v.people?(one?'I climb':'We all climb'):Cap(word(up))+' of us climb'+(up===1?'s':''))+' Kilimanjaro. ':'')+'The route: '+c.route+'.'+(p.late?' Some of us arrive later.':'')+(p.early?' One of us has to leave early.':'')+(v.cake?' There is a birthday on the way.':'')+' ',
      said:'Your page has been set again. '
    };
  }
  function print(e){
    var v=settle(e&&e.target),p=P.plan(v),mid=v.t+(p.low+Math.max(1,p.wild)/2)*D,mm=dt(mid).getUTCMonth(),s=sun(mid),nm=moonNear(mid),route=[];
    p.stops.forEach(function(q){if(q.who!=='low'&&route[route.length-1]!==NAME[q.id])route.push(NAME[q.id]);});
    var w=(ES?ES.write:write)({v:v,p:p,start:dt(v.t),nm:dt(nm),mm:mm,rain:RAIN[mm],up_at:clock(s[0]),down_at:clock(s[1]),route:route.join(', '),
      days:Math.round((v.t-Date.now())/D),gap:Math.round((nm-mid)/D),inTrip:nm>v.t&&nm<v.t+v.nights*D});
    [].forEach.call(form.querySelectorAll('.gz-pick select'),function(q){q.previousElementSibling.textContent=q.options[q.selectedIndex].text;});
    put('.gz-day span',w.land);
    put('.gz-for',w.one_copy);put('.gz-date',w.date);put('.gz-n',w.nights);put('.gz-early',w.early);
    set('.gz-head',w.head);put('.gz-deck',w.deck);
    pictures(mm,s,mid);
    ['.gz-a','.gz-b','.gz-c'].forEach(function(q,i){put(q,w.cols[i]);});
    ['moon','sun','herd','rain'].forEach(function(k){put('.gz-'+k+' h4',w[k][0]);put('.gz-'+k+' p',w[k][1]);});
    put('.gz-fix p',w.fix);svg.setAttribute('aria-label',w.map);
    names(p);var wk=$('.gz-walk');wk.max=p.total;if(map.classList.contains('on'))wk.dispatchEvent(new Event('input'));table(v,p,ES?ES.span:span);go(shape(v,p));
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
  form.elements.when.addEventListener('click',function(){try{this.showPicker();}catch(e){}});
  /* an example until somebody touches it */
  form.addEventListener('input',function(){if(root.classList.contains('gz-own'))return;root.classList.add('gz-own');put('.gz-ex',T('This edition is yours. Nobody else has it.'));put('.gz-kind',T('Tomorrow\u2019s news, today'));});
  /* walk along the lines: which night, who sleeps where, and how high */
  var walk=$('.gz-walk'),at=$('.gz-at'),tell=$('.gz-night');
  function step(){
    var p=names.p,v=read(),n=+walk.value-1,seen=[],x=(6+(n+.5)/p.total*988)/10;
    at.style.left=x+'%';map.classList.add('on');
    [[true,p.up],[false,p.rest]].forEach(function(g){
      if(!g[1])return;
      var s=p.stops.filter(function(q){return (!q.who||(q.who==='up')===g[0])&&n>=q.at&&n<q.at+q.n;})[0];
      if(!s||(!g[0]&&p.late&&p.up&&n<p.stops.filter(function(q){return q.late;})[0].at))return;
      var h=s.id==='mountain'?CAMP[n-s.at]:BED[s.id],same=seen.filter(function(q){return q.id===s.id;})[0];
      if(same)same.c+=g[1];else seen.push({id:s.id,c:g[1],h:h});
    });
    var one=v.people===1;
    tell.textContent=T('Night {n}, {d}.',{n:n+1,d:(ES?ES.day(dt(v.t+n*D)):long(dt(v.t+n*D)))})+' '+seen.map(function(q){
      var o={n:q.c,p:NAME[q.id],h:ES?String(q.h).replace(/(\d)(\d{3})$/,'$1.$2'):q.h.toLocaleString('en')};
      return one?T('You: {p}, {h} m.',o):q.c===v.people?T('All of you: {p}, {h} m.',o):T('{n} of you: {p}, {h} m.',o);
    }).join(' ');
    walk.setAttribute('aria-valuetext',tell.textContent);
  }
  walk.addEventListener('input',function(e){e.stopPropagation();step();});
  map.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;var r=walk.getBoundingClientRect(),n=Math.max(1,Math.min(+walk.max,Math.ceil((e.clientX-r.left)/r.width*walk.max)));if(+walk.value!==n||!map.classList.contains('on')){walk.value=n;step();}});
  form.addEventListener('input',print);form.addEventListener('submit',function(e){e.preventDefault();});
  $('.gz-print').addEventListener('click',function(){document.documentElement.classList.add('gz-printing');window.print();});
  addEventListener('afterprint',function(){document.documentElement.classList.remove('gz-printing');});
  print();root.classList.add('gz-on');
  if('ResizeObserver' in window)new ResizeObserver(function(){root.style.setProperty('--side',$('.gz-side').offsetHeight+'px');names(names.p);}).observe($('.gz-side'));
  window.EnkiamaPaper={newMoon:moonNear,sun:sun};
})();
