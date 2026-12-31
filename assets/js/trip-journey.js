/* Your journey: one link, one letter, one trip. Everything on the page is built from the code after the #. */
(function(){
  'use strict';
  /* words in the language of the page: Spanish comes from assets/js/es-trip.js */
  function tr(s,v){return window.EnkT?window.EnkT(s,v):v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;}
  var T=window.EnkiamaTrip,M=window.EnkiamaTripMap,$=function(id){return document.getElementById(id);};
  var calm=M.calm,answers=T.decode(location.hash),ocean=true,trip,map,ridge,active=-1;
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function days(s){return s.dayFrom===s.dayTo?tr('Day {n}',{n:s.dayFrom}):tr('Days {a} to {b}',{a:s.dayFrom,b:s.dayTo});}
  function nights(n){return n===1?tr('one night'):tr('{n} nights',{n:tr(['','','two','three','four','five','six'][n])});}
  function cap(t){return t.charAt(0).toUpperCase()+t.slice(1);}

  if(!answers){$('yjEmpty').hidden=false;window.addEventListener('hashchange',function(){location.reload();});return;}
  $('main').hidden=false;

  /* ── cover ── */
  function cover(play){
    $('yjNames').textContent=trip.title;
    $('yjNames').classList.toggle('long',trip.title.length>18);
    $('yjSub').textContent=trip.subtitle;
    document.title=trip.title+', '+trip.subtitle.toLowerCase().replace(/(january|february|march|april|may|june|july|august|september|october|november|december|tanzania)$/,cap)+' — Enkiama';
    var line=$('yjLine');line.textContent='';
    trip.stops.forEach(function(s,i){
      var li=el('li'),b=el('button',null,s.name);b.type='button';
      b.addEventListener('click',function(){map.go.to(i);$('yjAgain').hidden=false;});
      li.appendChild(b);line.appendChild(li);
    });
    var wide=innerWidth>860,items=line.children;
    function on(i){[].forEach.call(items,function(l,n){l.classList.toggle('on',n===i);if(n<=i)l.classList.add('seen');});}
    map.draw(trip,{still:!play,follow:true,rest:5200,room:wide?[.12,.12,.62,.62]:[.14,.24,.86,.86],end_room:wide?[.14,.13,.9,.56]:[.1,.24,.9,.88],
      onStop:function(i){on(i);plate(i);},onLeave:function(i){way(i);},onEnd:function(){[].forEach.call(items,function(l){l.classList.add('seen');});}});
  }
  /* the card that turns over at every stop */
  function expect(s,most){var u=el('ul','yj-see');s.see.slice(0,most||9).forEach(function(t){u.appendChild(el('li',null,t));});return u;}
  function plate(i){
    var s=trip.stops[i],c=$('yjPlate'),im=new Image();c.textContent='';c.classList.remove('turn');void c.offsetWidth;c.classList.add('turn');c.hidden=false;
    im.alt='';im.src=M.src(s.image);im.className='p-'+s.key;c.appendChild(im);
    var d=el('div');d.appendChild(el('p','yj-card-when',days(s)+', '+nights(s.nights)));d.appendChild(el('h2',null,s.name));d.appendChild(expect(s,3));c.appendChild(d);
  }
  function way(i){var h=$('yjPlate').querySelector('.yj-card-when'),s=trip.stops[i];if(h)h.textContent=s.move.mode==='air'?tr('In the air, on the way to {p}',{p:s.name}):s.move.hours?tr('On the road to {p}, about {n} hours',{p:s.name,n:s.move.hours.toString().replace('.5','½')}):tr('On the road to {p}',{p:s.name});}

  /* ── days: width is time, height is altitude ── */
  var TOP=2500,W=1000,H=400,SEA=336;
  function Y(m){return SEA-m/TOP*286;}
  function X(day){return (day-1)/trip.days*W;}                    /* day 1 starts at 0, the last day ends at W */
  function profile(){
    var D=W/trip.days,knots=[],seed=11;
    function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647-.5;}
    trip.stops.forEach(function(s,i){
      var p=trip.stops[i-1],last=i===trip.stops.length-1,a=X(s.dayFrom),b=last?W:X(s.dayTo+1),coast=s.alt<50;
      if(p&&!coast&&s.move.mode!=='air'){                          /* the high ground the road crosses between two nights */
        var crater=s.key==='ngorongoro'||p.key==='ngorongoro',rift=s.key==='great-rift'||p.key==='great-rift';
        if(!crater) knots.push([a,rift?1750:Math.max(s.alt,p.alt)+130]);
      }
      if(coast){ if(p&&p.alt>50) knots.push([a+D*.62,0]); knots.push([b,0]); return; }
      if(s.key==='ngorongoro'){                                    /* up to the rim, down to the floor, up again */
        var m=(a+b)/2,w=(b-a)/2;
        knots.push([a+w*.34,2360],[m-w*.2,1720],[m+w*.2,1700],[b-w*.34,2330]);
        return;
      }
      knots.push([a+D*.45,s.alt+rnd()*60]);
      for(var x=a+D*.95;x<b-D*.4;x+=D*.5) knots.push([x,s.alt+rnd()*(s.alt>1200?190:120)]);
      if(last) knots.push([b,s.alt]);
    });
    if(knots[0][0]>0) knots.unshift([0,trip.stops[0].alt-60]);
    if(knots[knots.length-1][0]<W) knots.push([W,knots[knots.length-1][1]*.86]);
    var out=[];
    for(var i=0;i<knots.length-1;i++){
      var p0=knots[i],p1=knots[i+1],n=Math.max(2,Math.round((p1[0]-p0[0])/3.2)),steep=Math.min(1,Math.abs(p1[1]-p0[1])/700);
      for(var j=0;j<n;j++){
        var t=j/n,e=t*t*(3-2*t),h=p0[1]+(p1[1]-p0[1])*(e*.55+t*.45);
        out.push([p0[0]+(p1[0]-p0[0])*t,h<30?Math.max(0,h):h+rnd()*(34+46*steep)]);
      }
    }
    out.push(knots[knots.length-1]);
    return out;
  }
  function heightAt(x){
    for(var i=1;i<ridge.length;i++) if(ridge[i][0]>=x){var a=ridge[i-1],b=ridge[i],t=(x-a[0])/((b[0]-a[0])||1);return a[1]+(b[1]-a[1])*t;}
    return ridge[ridge.length-1][1];
  }
  function stage(){
    ridge=profile();
    var d='M'+ridge.map(function(p){return p[0].toFixed(1)+','+Y(p[1]).toFixed(1);}).join('L');
    var shore=trip.ocean?trip.stops.filter(function(s){return s.alt<50;})[0].dayFrom:null,sea=shore?X(shore)+W/trip.days*.5:null;
    var box=$('yjRidge');box.textContent='';
    var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('preserveAspectRatio','none');
    function add(n,a){var e=document.createElementNS('http://www.w3.org/2000/svg',n);for(var k in a)e.setAttribute(k,a[k]);svg.appendChild(e);}
    add('path',{d:d+'L'+W+','+H+'L0,'+H+'Z',class:'land'});
    if(sea!==null) add('rect',{x:sea,y:SEA,width:W-sea,height:H-SEA,class:'sea'});
    add('path',{d:d,class:'edge'});
    box.appendChild(svg);
    var pin=el('span','yj-pin');box.appendChild(pin);
    var alt=el('span','yj-alt');box.appendChild(alt);

    var photos=$('yjPhotos'),stops=$('yjStops'),ticks=$('yjTicks');
    photos.textContent=stops.textContent=ticks.textContent='';
    trip.stops.forEach(function(s,i){
      var im=new Image();im.alt='';im.decoding='async';im.loading=i<2?'eager':'lazy';im.src=M.src(s.image);im.className='p-'+s.key;photos.appendChild(im);
      var a=el('article','yj-stop');
      a.appendChild(el('p','yj-when',days(s)+', '+nights(s.nights)));
      a.appendChild(el('h2',null,s.name));
      if(s.where) a.appendChild(el('p','yj-where',cap(s.where)));
      a.appendChild(el('p','yj-why',s.why));
      var card=el('aside','yj-expect');card.appendChild(el('h3',null,s.alt<50?tr('What you could do'):tr('What you could expect to see')));card.appendChild(expect(s));a.appendChild(card);
      if(s.season) a.appendChild(el('p','yj-season',s.season));
      if(s.move) a.appendChild(el('p','yj-move',tr('Getting here: {t}',{t:s.move.text.charAt(0).toLowerCase()+s.move.text.slice(1)})));
      stops.appendChild(a);
    });
    for(var n=1;n<=trip.days;n++)(function(n){
      var b=el('button',shore&&n>shore?'wet':null,n);b.type='button';b.setAttribute('aria-label',tr('Day {n}',{n:n}));
      b.addEventListener('click',function(){scrollTo({top:place(n-.5),behavior:calm?'auto':'smooth'});});
      ticks.appendChild(b);
    })(n);
    $('days').style.height=(100+trip.stops.length*56)+'svh';
    active=-1;scrub();
  }
  /* each place gets the same amount of scrolling, however many nights it has */
  function span(){var s=$('days');return [s.getBoundingClientRect().top+scrollY,s.offsetHeight-innerHeight];}
  function place(day){                                             /* day (float, from 0) to scroll position */
    var r=span(),n=trip.stops.length,i=trip.stops.findIndex(function(s){return day<s.dayTo;});if(i<0)i=n-1;
    var s=trip.stops[i],end=i===n-1?trip.days:s.dayTo,t=(day-(s.dayFrom-1))/(end-(s.dayFrom-1));
    return r[0]+r[1]*(i+Math.min(.98,Math.max(.02,t)))/n;
  }
  function jump(i){scrollTo({top:place(trip.stops[i].dayFrom-1+.5),behavior:calm?'auto':'smooth'});}
  function scrub(){
    if(!trip) return;
    var r=span(),p=Math.max(0,Math.min(.9999,(scrollY-r[0])/(r[1]||1))),n=trip.stops.length,i=Math.floor(p*n),t=p*n-i,s=trip.stops[i];
    var from=s.dayFrom-1,to=i===n-1?trip.days:s.dayTo,day=from+(to-from)*t,x=day/trip.days*W;
    var m=heightAt(x),pin=document.querySelector('.yj-pin'),alt=document.querySelector('.yj-alt');
    if(!pin) return;
    pin.style.left=alt.style.left=x/W*100+'%';pin.style.top=alt.style.top=Y(m)/H*100+'%';
    alt.textContent=m<20?tr('Sea level'):tr('{n} m',{n:String(Math.round(m/50)*50).replace(/(\d)(\d{3})$/,'$1'+(document.documentElement.lang==='es'?'.':',')+'$2')});
    alt.classList.toggle('flip',x>W*.88);alt.classList.toggle('start',x<W*.12);
    var today=Math.min(trip.days,Math.floor(day)+1);
    [].forEach.call($('yjTicks').children,function(b,k){b.classList.toggle('on',k+1===today);if(k+1===today)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
    if(i!==active){
      active=i;
      [].forEach.call($('yjPhotos').children,function(e,k){e.classList.toggle('on',k===i);if(Math.abs(k-i)<2)e.loading='eager';});
      [].forEach.call($('yjStops').children,function(e,k){e.classList.toggle('on',k===i);});
    }
  }

  /* ── the letter, with every answer still open ── */
  var CHOICES={
    pull:[['spectacle','the wildlife'],['stillness','space and quiet'],['people','people'],['all','a bit of everything']],
    time:[['short','a week'],['mid','ten days'],['long','two weeks']],
    month:[[0,'no month yet']].concat(T.MONTHS.map(function(m,i){return [i+1,m];})),
    pace:[['slow','slowly'],['balanced','an easy pace'],['full','full days']],
    coast:[['yes','at the ocean'],['no','on the mainland'],['maybe','might end at the ocean']],
    who:[['couple','two of us'],['family','a family'],['friends','a group of friends'],['solo','travelling alone']]
  },NAME={pull:'What draws you',time:'How long',month:'Which month',pace:'Pace',coast:'Ocean or mainland',who:'Who is coming'};
  function letter(focus){
    var box=$('yjText'),l=T.letter(trip.answers);box.textContent='';
    ['pull','time','month','pace','coast','who'].forEach(function(k){
      var w=el('span','yj-pick'),s=el('select');s.setAttribute('aria-label',tr(NAME[k]));s.dataset.k=k;
      CHOICES[k].forEach(function(c){var o=el('option',null,tr(c[1]));o.value=c[0];if(String(c[0])===String(trip.answers[k]))o.selected=true;s.appendChild(o);});
      w.appendChild(el('span',null,l[k][1]));w.appendChild(s);
      s.addEventListener('change',function(){answers[k]=k==='month'?+s.value:s.value;ocean=true;render(true,k);});
      box.appendChild(document.createTextNode(l[k][0]));box.appendChild(w);box.appendChild(document.createTextNode(l[k][2]+(k==='time'?'':' ')));
    });
    if(trip.answers.names) box.appendChild(el('span','yj-signed',trip.answers.names));
    $('yjBoth').hidden=!trip.oceanOpen;
    [].forEach.call($('yjBoth').querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String((b.dataset.ocean==='1')===trip.ocean));});
    if(focus){var f=box.querySelector('[data-k="'+focus+'"]');if(f)f.focus({preventScroll:true});}
  }
  [].forEach.call($('yjBoth').querySelectorAll('button'),function(b){b.addEventListener('click',function(){ocean=b.dataset.ocean==='1';render(true);});});

  /* ── can it be done: beds, roads and flights, and what happens if they want one place more ── */
  var MORE=['kilimanjaro','tarangire','manyara','ngorongoro','great-rift','serengeti','stonetown','zanzibar','ruaha','nyerere','mahale'],asked=[],
    LABEL={kilimanjaro:'Kilimanjaro',tarangire:'Tarangire',manyara:'Lake Manyara',ngorongoro:'Ngorongoro','great-rift':'Lake Natron',serengeti:'Serengeti',stonetown:'Stone Town',zanzibar:'Zanzibar',ruaha:'Ruaha',nyerere:'Nyerere',mahale:'Mahale'},
    REAL=[['july-five-travellers-2026',['kilimanjaro','tarangire','ngorongoro','serengeti','great-rift'],'Five travellers did something very close to this in July 2026.'],
      ['couple-northern-tanzania-zanzibar',['kilimanjaro','tarangire','ngorongoro','serengeti','stonetown','zanzibar'],'Two travellers did something very close to this in October 2025.'],
      ['hakuna-matata-three-travellers',['kilimanjaro','arusha','tarangire','serengeti','manyara'],'Three travellers did something very close to this, in October.']];
  function fit(){
    var A=T.asks(trip),dl=$('yjAsks'),keys=trip.stops.map(function(s){return s.key;}),more=$('yjMore');dl.textContent='';more.textContent='';asked=asked.filter(function(k){return keys.indexOf(k)<0;});
    $('yjCan').textContent=tr(trip.ocean?'Yes. It stays in the north, and ends with one flight to the sea.':'Yes. It stays in the north, so the days go to the places and not to the driving.');
    [['Beds',tr('{b} in {n} nights',{b:A.beds,n:A.nights})],['Longest day on the road',A.longest||tr('None. You fly.')],['Flights inside Tanzania',String(A.flights)]].forEach(function(r){var d=el('div');d.appendChild(el('dt',null,tr(r[0])));d.appendChild(el('dd',null,r[1]));dl.appendChild(d);});
    MORE.filter(function(k){return keys.indexOf(k)<0;}).forEach(function(k){
      var b=el('button',null,tr(LABEL[k]));b.type='button';b.setAttribute('aria-pressed',String(asked.indexOf(k)>-1));
      b.addEventListener('click',function(){
        var on=asked.indexOf(k)<0;asked=on?asked.concat(k):asked.filter(function(x){return x!==k;});b.setAttribute('aria-pressed',String(on));
        var w=on&&T.weigh(trip,k);$('yjWeigh').textContent=w?w.text+' '+tr('We will talk about it: it is in your letter now.'):tr('Touch a place and we tell you whether it fits.');$('yjWeigh').dataset.fits=w?w.fits:'';
        if(on)step('asked',k+':'+w.fits);
      });
      more.appendChild(b);
    });
    $('yjWeigh').textContent=tr('Touch a place and we tell you whether it fits.');$('yjWeigh').dataset.fits='';
    var best=REAL.map(function(r){var both=r[1].filter(function(k){return keys.indexOf(k)>-1;}).length;return {r:r,n:both,s:both/(r[1].length+keys.filter(function(k){return k!=='arusha';}).length-both)};}).sort(function(x,y){return y.s-x.s;})[0],near=$('yjNear');
    near.textContent='';near.hidden=!(best.n>2&&best.s>=.6);
    if(!near.hidden){near.appendChild(document.createTextNode(tr(best.r[2])+' '));var a=el('a',null,tr('Read their journey'));a.href='trip.html?slug='+best.r[0];near.appendChild(a);}
  }
  /* what is counted: a step and the answers, never a name or an address */
  function step(n,d){if(window.Enkiama&&window.Enkiama.step)window.Enkiama.step(n,d);}
  function code(){return T.encode(answers).split('~')[0];}

  /* ── the sky: near the equator the crescent lies on its back, so the light rises from below ── */
  function moon(age,r){
    var lit=(1-Math.cos(2*Math.PI*age))/2,k=1-2*lit,c=r+1,b=Math.abs(k)*r;
    return '<circle cx="'+c+'" cy="'+c+'" r="'+r+'" class="m0"/><path class="m1" d="M1,'+c+'A'+r+','+r+' 0 0 0 '+(2*r+1)+','+c+'A'+r+','+b+' 0 0 '+(k>0?1:0)+' 1,'+c+'Z"/>';
  }
  function local(d){return new Date(+d+3*36e5).getUTCDate();}
  function sky(){
    var m=trip.answers.month,list=$('yjMoons'),title=$('yjSkyTitle'),text=$('yjSkyText');list.textContent='';
    if(!m){
      title.textContent=tr('Tell us the month and we will show you its moon.');
      text.textContent=tr('The darkest nights are the ones when the Milky Way comes out. Choose a month in your letter above and they appear here.');
      return;
    }
    var y=T.nextYear(m),sk=T.moons(y,m),name=tr(T.MONTHS[m-1]),date=function(d){return tr('{d} {m}',{d:d,m:name});},and=tr(' and '),n=new Date(Date.UTC(y,m,0)).getUTCDate();
    var best=trip.stops.filter(function(s){return s.sky;}).sort(function(a,b){return b.nights-a.nights;})[0];
    var dark=sk.dark.map(local),full=sk.full.map(local);
    title.textContent=tr('Your moon, {m} {y}.',{m:name,y:y});
    var t=dark.length?best?tr(best.key==='serengeti'?'The darkest nights fall around {d}. That is when the Milky Way is strongest over the {p}, if the sky is clear.':'The darkest nights fall around {d}. That is when the Milky Way is strongest over {p}, if the sky is clear.',{d:dark.map(date).join(and),p:best.name}):tr('The darkest nights fall around {d}. That is when the Milky Way is strongest, if the sky is clear.',{d:dark.map(date).join(and)}):tr('There is no new moon this month, so moonlight never fully leaves the sky.');
    if(full.length) t+=' '+tr('On {d} the moon is full, and the bush is bright enough to see by.',{d:full.map(date).join(and)});
    text.textContent=t+' '+tr('In Tanzania the crescent lies on its back, like a boat.');
    for(var d=1;d<=n;d++){
      var age=sk.at(d),li=el('li',dark.indexOf(d)>-1?'dark':full.indexOf(d)>-1?'full':'');
      var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 34 34');s.setAttribute('aria-hidden','true');s.innerHTML=moon(age,16);
      li.appendChild(s);li.appendChild(el('span',null,d));list.appendChild(li);
    }
  }

  /* ── the poster ── */
  var made=0;
  function poster(){
    var my=++made,c=$('yjPoster'),g=c.getContext('2d'),W0=1080,H0=1350,now=trip;
    var hero=now.stops.filter(function(s){return s.key==='serengeti';})[0]||now.stops[0],im=new Image(),logo=null;
    c.setAttribute('aria-label',tr('Poster')+': '+now.title+', '+now.subtitle+'. '+now.stops.map(function(s){return s.name;}).join(', ')+'.');
    Promise.all([new Promise(function(ok){im.onload=im.onerror=ok;im.src=M.src(hero.image);}),
      document.fonts.load('400 90px Fraunces'),document.fonts.load('italic 400 40px Fraunces'),document.fonts.load('400 30px "Instrument Sans"')]).then(function(){
      if(my!==made) return;
      g.setTransform(1,0,0,1,0,0);g.fillStyle='#1c3325';g.fillRect(0,0,W0,H0);
      /* names */
      var size=132;g.textBaseline='alphabetic';g.fillStyle='#f4eddf';
      do{size-=4;g.font='400 '+size+'px Fraunces';}while(g.measureText(now.title).width>W0-160&&size>40);
      g.fillText(now.title,76,96+size*.72);
      var y=96+size*.72+62;g.font='400 36px "Instrument Sans"';g.fillStyle='rgba(244,237,223,.82)';g.fillText(now.subtitle,80,y);
      /* country */
      var k=.86,ox=130,oy=y+22,path=new Path2D(document.getElementById('mnBorder').getAttribute('d'));
      g.save();g.translate(ox,oy);g.scale(k,k);g.save();g.clip(path);
      g.fillStyle='#2f4d39';g.fillRect(0,0,1000,968);
      if(im.naturalWidth){var s=Math.max(1000/im.naturalWidth,968/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;g.drawImage(im,(1000-w)/2,(968-h)/2,w,h);}
      g.restore();
      var pts=now.stops.map(M.xy);g.lineCap='round';g.lineJoin='round';
      [['rgba(15,23,18,.75)',13],['#fffaf0',5.5]].forEach(function(st){
        g.strokeStyle=st[0];g.lineWidth=st[1];
        for(var i=1;i<pts.length;i++){var air=now.stops[i].move.mode==='air';g.setLineDash(air&&st[1]<9?[2,13]:[]);g.stroke(new Path2D(M.leg(pts[i-1],pts[i],air)));}
      });
      g.setLineDash([]);
      pts.forEach(function(p){g.beginPath();g.arc(p[0],p[1],10.5,0,7);g.fillStyle='#be9e68';g.fill();g.lineWidth=4;g.strokeStyle='#0f1712';g.stroke();});
      g.restore();
      /* their altitude, as the ground of the poster */
      var base=H0-150-SEA/H*330,hh=330;g.fillStyle='#faf8f2';g.beginPath();g.moveTo(0,H0);
      ridge.forEach(function(p){g.lineTo(p[0]/W*W0,base+(Y(p[1])/H)*hh);});g.lineTo(W0,H0);g.closePath();g.fill();
      /* the stops */
      g.fillStyle='#0f1712';g.font='400 34px Fraunces';
      var words=now.stops.map(function(s){return s.name;}),line='',lines=[];
      words.forEach(function(w,i){var t=w+(i<words.length-1?', ':'');if(g.measureText(line+t).width>W0-160){lines.push(line);line='';}line+=t;});lines.push(line);
      lines.slice(0,2).forEach(function(t,i){g.fillText(t.trim(),80,H0-(lines.length>1?88:66)+i*46);});
      g.font='400 26px "Instrument Sans"';g.textAlign='right';g.fillStyle='rgba(15,23,18,.7)';if(lines.length<2&&g.measureText(lines[0]).width<560)g.fillText('enkiama.com',W0-80,H0-66);g.textAlign='left';
      if(!(lines.length<2&&g.measureText(lines[0]).width<560)){g.fillStyle='rgba(244,237,223,.75)';g.textAlign='right';g.fillText('enkiama.com',W0-80,y);g.textAlign='left';}
    });
  }
  function blob(){return new Promise(function(ok){$('yjPoster').toBlob(ok,'image/png');});}
  var first=true;
  function status(t){$('yjStatus').textContent=t;}
  function link(){return location.origin+location.pathname+'#'+T.encode(answers);}
  function actions(){
    status('');
    $('yjShare').textContent=answers.who==='solo'?tr('Share it with someone'):tr('Share it with who is coming');
    if(window.EnkiamaJourneyDraft) window.EnkiamaJourneyDraft.write({source:'compose',preferences:{pull:answers.pull,time:answers.time,season:answers.month?String(answers.month):'unsure',pace:answers.pace,coast:answers.coast,who:answers.who},
      labels:{pull:T.WORDS.pull[answers.pull],time:T.WORDS.time[answers.time],season:answers.month?T.MONTHS[answers.month-1]:'Timing open',pace:T.WORDS.pace[answers.pace],coast:T.WORDS.coast[answers.coast],who:T.WORDS.who[answers.who]},
      route:trip.stops.map(function(s){return s.name;}),message:trip.sentence+' '+link()});
    step(first?'drew':'changed',code());first=false;
  }
  $('yjShare').addEventListener('click',function(){
    var d={title:trip.title,text:trip.title+', '+trip.subtitle+'. '+tr('This is our journey.'),url:link()};step('shared',code());
    if(navigator.share){navigator.share(d).catch(function(){});return;}
    (navigator.clipboard?navigator.clipboard.writeText(link()):Promise.reject()).then(function(){status(tr('Link copied. Paste it to whoever is coming.'));},function(){status(tr('Copy this link: {l}',{l:link()}));});
  });
  $('yjSave').addEventListener('click',function(){
    step('saved',code());blob().then(function(b){
      var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='our-tanzania.png';document.body.appendChild(a);a.click();a.remove();
      setTimeout(function(){URL.revokeObjectURL(a.href);},4000);status(tr('Poster saved.'));
    });
  });

  /* ── keep it: in this browser, only when they ask, until they forget it ── */
  var KEPT='enkiama.kept';
  function same(){try{var k=JSON.parse(localStorage.getItem(KEPT)||'null');return !!k&&k.code===T.encode(answers);}catch(e){return false;}}
  function kept(){var y=same();$('yjKeep').textContent=y?tr('Kept here'):tr('Keep it here');$('yjBarKeep').textContent=y?tr('Kept'):tr('Keep it');[$('yjKeep'),$('yjBarKeep')].forEach(function(b){b.setAttribute('aria-pressed',String(y));});}
  function keep(){
    if(same()){try{localStorage.removeItem(KEPT);}catch(e){}kept();status(tr('Forgotten.'));say(tr('Forgotten.'));return;}
    try{localStorage.setItem(KEPT,JSON.stringify({code:T.encode(answers),time:answers.time,month:answers.month}));}catch(e){}
    step('kept',code());var ok=same(),t=ok?tr('Kept. You will find it on the home page.'):tr('This browser does not let us keep it. Copy the link instead.');kept();status(t);say(t);
  }
  $('yjKeep').addEventListener('click',keep);$('yjBarKeep').addEventListener('click',keep);

  /* ── the bar: the way on is there from the first screen, and steps aside when the letter is ── */
  var bar=$('yjBar'),back=0;document.body.classList.add('yj-barred');
  function say(t){$('yjBarSay').textContent=t;clearTimeout(back);back=setTimeout(function(){$('yjBarSay').textContent=trip.subtitle;},3200);}
  function aside(){var l=$('send').getBoundingClientRect(),k=$('keep').getBoundingClientRect(),h=innerHeight;bar.classList.toggle('off',l.top<h*.72&&k.bottom>h*.3||k.bottom<=h*.3&&$('sky').getBoundingClientRect().bottom<h*1.02);}
  $('yjBarSend').addEventListener('click',function(e){e.preventDefault();$('send').scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});});   /* the address holds the journey, so # stays as it is */

  /* ── the letter goes: an address, a name, once more to read, and then it is sent ── */
  function letters(){
    var L=window.EnkiamaLetter,form=$('yjForm'),mail=$('yjMail'),who=$('yjWho');if(!L||!window.Enkiama)return;
    var check=L.mail(mail);if(answers.names&&!who.value)who.value=answers.names;if(window.Enkiama.honeypot)window.Enkiama.honeypot(form);
    function done(){form.hidden=true;$('yjText').hidden=$('yjBoth').hidden=true;var d=$('yjDone'),n=who.value.trim();d.hidden=false;
      d.querySelector('h3').textContent=tr('One last step{n}: open your email.',{n:n?', '+n:''});
      d.querySelector('p').textContent=tr('We have sent an email to {to}. Open it and confirm that the letter is yours. Then we read it and answer, usually within a day.',{to:mail.value.trim()})+' '+tr('Not there after a few minutes? Look in the spam folder, or check the address and write again.');
      d.querySelector('h3').focus();document.body.classList.remove('yj-barred');bar.hidden=true;}
    form.addEventListener('input',function(){$('yjErr').textContent='';});
    form.addEventListener('submit',function(e){
      e.preventDefault();var bad=check();if(bad)return L.tell($('yjErr'),bad);
      if(window.Enkiama.isBot&&window.Enkiama.isBot(form))return done();
      var name=who.value.trim(),route=trip.stops.map(function(s){return s.name;}),out=[$('yjText'),$('yjBoth')],was=out.map(function(x){return x.hidden;});
      var row={name:name||null,contact:mail.value.trim(),phone:null,answer_by:'email',room:null,message:trip.sentence+'\n\nAnswer by: email',composed_journey:('Journey they drew: '+route.join(', ')+'\n'+link()+(asked.length?'\nThey also asked about: '+asked.map(function(k){return LABEL[k];}).join(', '):'')+'\n\nWritten from: Your journey').slice(0,2000),source_page:'begin'};
      out.forEach(function(x){x.hidden=true;});
      step('checked',code());L.review(form,{letter:trip.sentence,rows:[[tr('With it'),tr('The journey you drew')+': '+route.join(', ')]].concat(asked.length?[[tr('And'),tr('You also asked about {p}',{p:asked.map(function(k){return tr(LABEL[k]);}).join(', ')})]]:[],[[tr('From'),[name,row.contact].filter(Boolean).join(', ')],[tr('We answer'),tr('By email, to {to}',{to:row.contact})]]),
        send:function(){return window.Enkiama.insert('enquiries',row).then(function(r){if(r&&r.ok)step('sent',code());return r;});},back:function(){out.forEach(function(x,i){x.hidden=was[i];});},done:done});
    });
  }
  if(document.readyState==='complete')letters();else addEventListener('load',letters);

  function render(changed,focus){
    trip=T.build(answers,{ocean:ocean});answers=trip.answers;
    if(changed) history.replaceState(null,'','#'+T.encode(answers));
    cover(!changed);stage();fit();letter(focus);sky();poster();actions();kept();$('yjBarSay').textContent=trip.subtitle;aside();
  }
  map=M($('yjMap'));
  var going=false;
  addEventListener('scroll',function(){if(going)return;going=true;requestAnimationFrame(function(){going=false;scrub();aside();['fit','send'].forEach(function(i){if($(i).getBoundingClientRect().top<innerHeight*.5)step(i==='fit'?'walked':'letter');});});},{passive:true});
  addEventListener('resize',scrub);
  addEventListener('hashchange',function(){var a=T.decode(location.hash);if(a){answers=a;ocean=true;render(false);scrollTo(0,0);}});
  $('yjAgain').addEventListener('click',function(){cover(true);});
  document.querySelector('.yj-go a').addEventListener('click',function(e){e.preventDefault();jump(0);});   /* keep the journey in the address */
  render(false);
})();
