/* Trip engine: five answers and a month in, one coherent first route out.
   Pure functions, no DOM, so the same answers always give the same trip.
   That is what lets a private link carry a whole journey without a database. */
(function(root){
  'use strict';
  /* words in the language of the page: Spanish comes from assets/js/es-trip.js */
  function tr(s,v){return root.EnkT?root.EnkT(s,v):v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;}

  var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];

  /* lon/lat are real; alt is where you sleep, in metres; sky: dark enough for the Milky Way */
  var PLACES={
    kilimanjaro:{name:'Kilimanjaro foothills',short:'Kilimanjaro',lon:37.355,lat:-3.25,alt:1400,min:1,weight:2,cap:3,image:'kilimanjaro',page:'kilimanjaro.html'},
    arusha:{name:'Arusha',lon:36.683,lat:-3.387,alt:1400,min:1,weight:1,cap:1,image:'arusha',page:'arusha.html'},
    tarangire:{name:'Tarangire',lon:36,lat:-3.95,alt:1100,min:1,weight:2,cap:3,image:'tarangire',page:'tarangire.html',sky:true},
    manyara:{name:'Lake Manyara',lon:35.83,lat:-3.6,alt:960,min:1,weight:1,cap:2,image:'manyara',page:'manyara.html'},
    ngorongoro:{name:'Ngorongoro',lon:35.58,lat:-3.2,alt:2300,min:1,weight:1,cap:2,image:'ngorongoro',page:'ngorongoro.html'},
    'great-rift':{name:'Lake Natron',lon:36,lat:-2.42,alt:610,min:2,weight:1.5,cap:2,image:'great-rift',page:'great-rift.html',sky:true},
    serengeti:{name:'Serengeti',lon:34.83,lat:-2.33,alt:1500,min:2,weight:3.2,cap:5,image:'../hero-serengeti',page:'serengeti.html',sky:true},
    ruaha:{name:'Ruaha',lon:34.9,lat:-7.7,alt:900,min:3,weight:2.4,cap:4,image:'ruaha',page:'ruaha.html',sky:true},
    stonetown:{name:'Stone Town',lon:39.19,lat:-6.17,alt:5,min:1,weight:1,cap:1,image:'stonetown',page:'stonetown.html'},
    zanzibar:{name:'Zanzibar',lon:39.33,lat:-5.95,alt:3,min:2,weight:3,cap:4,image:'zanzibar',page:'zanzibar.html'}
  };

  /* Circuits: places that belong to one road. A journey takes one circuit, and the sea after it if they want it.
     North and south are two journeys, not one long one, so nothing is drawn across them.
     We draw only where we have taken people: the north and the coast. The rest is answered in weigh(). */
  var CIRCUIT={kilimanjaro:'north',arusha:'north',tarangire:'north',manyara:'north',ngorongoro:'north','great-rift':'north',serengeti:'north',
    stonetown:'coast',zanzibar:'coast',ruaha:'south',nyerere:'south',mahale:'west'};
  var FAR={ruaha:{name:'Ruaha',nights:3},nyerere:{name:'Nyerere',nights:3},mahale:{name:'Mahale',nights:4}};
  /* the fewest nights a place deserves, in a journey this long */
  function least(k,time){return k==='serengeti'&&time!=='short'?3:PLACES[k].min;}

  /* what each kind of traveller should reach first; later entries need more time */
  var PRIORITY={
    spectacle:['serengeti','ngorongoro','tarangire','great-rift','manyara'],
    stillness:['serengeti','tarangire','great-rift','ngorongoro','manyara'],
    people:['kilimanjaro','ngorongoro','serengeti','great-rift','tarangire','manyara'],
    all:['serengeti','ngorongoro','kilimanjaro','tarangire','great-rift','manyara']
  };
  var DAYS={short:7,mid:10,long:14};
  var NIGHTS_PER_STOP={slow:3.2,balanced:2.7,full:2};

  var WORDS={
    pull:{stillness:'space and quiet',spectacle:'wildlife',people:'people and culture',all:'a bit of everything'},
    time:{short:'a week',mid:'ten days',long:'two weeks'},
    pace:{slow:'slowly',balanced:'at an easy pace',full:'with full days'},
    coast:{yes:'ending at the ocean',no:'staying on the mainland',maybe:'perhaps ending at the ocean'},
    who:{couple:'two of us',family:'a family',friends:'a group of friends',solo:'one traveller'}
  };

  /* About how long by road, in hours. Anything not listed is flown. */
  var ROADS={
    'kilimanjaro>arusha':2,'kilimanjaro>tarangire':4,'kilimanjaro>ngorongoro':5.5,
    'arusha>tarangire':2,'arusha>ngorongoro':3.5,'arusha>great-rift':6,
    'arusha>manyara':2,'kilimanjaro>manyara':4.5,'tarangire>manyara':1.5,'manyara>ngorongoro':1,'manyara>great-rift':4,'manyara>serengeti':5.5,'tarangire>serengeti':6,
    'tarangire>ngorongoro':2.5,'tarangire>great-rift':5,
    'ngorongoro>serengeti':3.5,'serengeti>ngorongoro':3.5,'great-rift>serengeti':7,'great-rift>ngorongoro':6,
    'stonetown>zanzibar':1.5
  };

  function wet(m){return m===4||m===5;}

  function clean(a){
    a=a||{};
    function one(k,set,d){return Object.prototype.hasOwnProperty.call(set,a[k])?a[k]:d;}
    var month=parseInt(a.month,10);
    return {
      pull:one('pull',WORDS.pull,'all'),time:one('time',WORDS.time,'mid'),
      month:month>=1&&month<=12?month:0,
      pace:one('pace',WORDS.pace,'balanced'),coast:one('coast',WORDS.coast,'maybe'),
      who:one('who',WORDS.who,'couple'),names:cleanNames(a.names)
    };
  }
  /* names are shown on a page anyone with the link can open: letters and a few joiners only */
  function cleanNames(v){
    return String(v||'').normalize('NFC').replace(/<[^>]*>/g,'').replace(/\S+(:\/\/|www\.)\S*|\S+\.\w{2,}\/\S*/g,'').replace(/[^\p{L}\p{M}\s&,'’.\-]/gu,'').replace(/\.(?=\S)/g,'').replace(/\s+/g,' ').trim().slice(0,40).trim();
  }

  function share(keys,total,slow,time){
    var n={},left=total,w=0;
    keys.forEach(function(k){n[k]=least(k,time);left-=n[k];});
    while(left>0){
      var best=null,score=-1;
      keys.forEach(function(k){
        var p=PLACES[k],cap=p.cap;
        if(k==='ngorongoro'&&!slow) cap=1;
        if(n[k]>=cap) return;
        var s=p.weight/(n[k]+.5);
        if(s>score){score=s;best=k;}
      });
      if(!best&&n.ngorongoro===1) best='ngorongoro';
      if(!best) best=keys.indexOf('serengeti')>-1?'serengeti':keys[keys.length-1];
      n[best]++;left--;w++;
      if(w>40) break;
    }
    return n;
  }

  function build(input,options){
    var a=clean(input),o=options||{},days=DAYS[a.time],nights=days-1;
    var coastOn=a.coast==='yes'||(a.coast==='maybe'&&o.ocean!==false);
    var coast=[];
    if(coastOn) coast=a.time==='short'?[['zanzibar',2]]:a.time==='mid'?[['stonetown',1],['zanzibar',2]]:[['stonetown',1],['zanzibar',3]];
    var main=nights-coast.reduce(function(s,c){return s+c[1];},0);

    var want=PRIORITY[a.pull].filter(function(k){
      if(k==='great-rift') return !wet(a.month)&&a.time!=='short';
      return true;
    });
    var open=main-(want.indexOf('kilimanjaro')===0?0:1);          /* first night near the airport */
    var count=Math.round(open/NIGHTS_PER_STOP[a.pace]);
    if(a.who==='family'&&a.pace!=='full'&&count>2) count--;        /* children: one move fewer */
    count=Math.max(1,Math.min(count,want.length));
    var picked=want.slice(0,count);
    function need(){
      var first=picked.indexOf('kilimanjaro')>-1?0:1;
      return first+picked.reduce(function(s,k){return s+least(k,a.time);},0);
    }
    while(picked.length>1&&need()>main) picked.pop();
    /* never fill time by overstaying: if the places are full, the route earns another one */
    function room(){
      return (picked.indexOf('kilimanjaro')>-1?0:1)+picked.reduce(function(s,k){return s+(k==='ngorongoro'&&a.pace!=='slow'?1:PLACES[k].cap);},0);
    }
    want.forEach(function(k){
      if(room()>=main||picked.indexOf(k)>-1) return;
      picked.push(k);
      if(need()>main) picked.pop();
    });

    var order=picked.indexOf('great-rift')>-1
      ?['kilimanjaro','arusha','tarangire','manyara','great-rift','serengeti','ngorongoro']
      :['kilimanjaro','arusha','tarangire','manyara','ngorongoro','serengeti'];
    /* from the mountain to Lake Natron is too far for one day: a night under the wall of the Rift, or not at all */
    if(picked.indexOf('great-rift')>-1&&picked.indexOf('kilimanjaro')>-1&&picked.indexOf('tarangire')<0&&picked.indexOf('manyara')<0){
      if(need()+1<=main) picked.push('manyara');
      else picked=picked.filter(function(k){return k!=='great-rift';}).concat(need()-PLACES['great-rift'].min+1<=main?['tarangire']:[]);
    }
    if(picked.indexOf('kilimanjaro')<0) picked.push('arusha');
    var keys=order.filter(function(k){return picked.indexOf(k)>-1;});
    var n=share(keys,main,a.pace==='slow',a.time);

    var night=0,stops=keys.map(function(k){return [k,n[k]];}).concat(coast).map(function(s,i,all){
      var p=PLACES[s[0]],from=night+1;night+=s[1];
      var stop={key:s[0],name:tr(p.name),short:tr(p.short||p.name),lon:p.lon,lat:p.lat,alt:p.alt,image:p.image,page:p.page,sky:!!p.sky,nights:s[1],dayFrom:from,dayTo:night};
      stop.move=i?move(all[i-1][0],s[0],a.month):null;
      stop.why=why(s[0],a);
      stop.season=season(s[0],a.month);
      stop.see=see(s[0],a.month);
      stop.where=s[0]==='serengeti'?tr(serengetiArea(a.month)):'';
      return stop;
    });
    return {answers:a,days:days,nights:nights,ocean:coastOn,oceanOpen:a.coast==='maybe',stops:stops,
      sentence:sentence(a),title:a.names||tr('Your Tanzania'),subtitle:subtitle(a)};
  }

  function move(from,to,m){
    var h=ROADS[from+'>'+to];
    if((from==='serengeti'||to==='serengeti')&&h&&m>=6&&m<=10&&from!=='great-rift')
      return {mode:'long',text:tr('A full day by road, or a short flight, because the herds are usually far from the crater now.')};
    if(h) return {mode:'road',hours:h,text:h>=5.5?tr('About {h} by road, some of it rough. We make a day of it.',{h:say(h)}):tr('About {h} by road.',{h:say(h)})};
    if(CIRCUIT[to]==='coast'&&from!=='serengeti'&&from!=='arusha') return {mode:'air',text:tr('By road to an airstrip in the morning, and then by light aircraft.')};
    return {mode:'air',text:tr('By light aircraft.')};
  }
  function say(h){return tr(h===1?'{n} hour':'{n} hours',{n:h%1?Math.floor(h)+'½':h});}

  function serengetiArea(m){
    if(!m) return '';
    if(m<=3) return 'southern plains';
    if(m<=5) return 'central Serengeti';
    if(m===6) return 'western corridor';
    if(m<=10) return 'northern Serengeti';
    return 'central Serengeti';
  }

  function why(k,a){
    var t={
      kilimanjaro:{
        people:'Your journey opens at a family table in coffee country, before any animal. Everything after it makes more sense.',
        _:'Cool air, coffee country and a gentle first day under the mountain. No summit required.'},
      arusha:{_:'You land, you sleep, you meet the people who will be with you. The road west starts in the morning.'},
      tarangire:{
        stillness:'Baobabs, elephants and long silences. The right place to let the noise of home go.',
        _:'Elephants among baobabs. The first full day in the wild, while everything is still new.'},
      manyara:{_:'Forest, lake and the wall of the Rift behind them. A short, green stop that keeps the driving kind.'},
      ngorongoro:{
        spectacle:'A whole wildlife country inside one crater. One early descent does what elsewhere takes days.',
        _:'You sleep high on the rim and go down at first light, into a landscape unlike any other on your route.'},
      'great-rift':{
        people:'Maasai country at the foot of a volcano. You walk here, with people who know every path.',
        stillness:'The emptiest place on your route: a soda lake, a volcano and almost nobody else.',
        _:'The land drops into volcanic country. It breaks the rhythm of the parks completely.'},
      serengeti:{
        spectacle:'You came for wildlife, so this is where the time goes. The plains reward those who stay.',
        stillness:'Enough nights to stop chasing. You sit with one place until it starts to show you things.',
        _:'The open plain needs time more than distance, so the route stops moving here.'},
      ruaha:{
        stillness:'Far south, far from the crowds. Some days you may not meet another vehicle.',
        _:'A second, wilder Tanzania. Two weeks makes it possible, and few people ever see it.'},
      stonetown:{_:'One night of carved doors, spice and rooftops, so the coast begins with people and not only a beach.'},
      zanzibar:{
        family:'Warm, shallow water and nothing to pack for the morning. Everyone gets to stop.',
        _:'Warm water, slow mornings, nothing planned. The journey needs somewhere to settle.'}
    }[k];
    return tr(t[a.pull]||t[a.who]||t._);
  }

  /* What a visitor would expect to find. Animals are likely, never promised. */
  function see(k,m){
    var dry=m>=6&&m<=10;
    return {
      kilimanjaro:['Coffee picked, roasted, pounded and drunk with the family who grows it','The waterfall at Materuni, cold and loud','A swim in the clear springs at Kikuletwa','The mountain itself, at dawn, if it feels like it'],
      arusha:['Mount Meru standing over the city','The central market, before the heat','Giraffes and colobus monkeys in Arusha National Park, if there is time'],
      tarangire:[dry?'Elephants by the hundred, digging for water in the river bed':'Elephant families moving through long green grass','Baobabs older than any building you have slept in','Zebra, wildebeest, giraffe, and lions that follow all three'],
      manyara:['Hundreds of baboons, all with something to discuss','Lions that now and then climb trees','Hippos, and flamingos when the water suits them'],
      ngorongoro:['Lions, buffalo, zebra and wildebeest on one crater floor','Old bull elephants with very long tusks','A black rhino, far away, with luck and binoculars','No giraffes. The walls are too steep for them'],
      'great-rift':['Flamingos on water that would burn your skin','Ol Doinyo Lengai, the volcano the Maasai call the Mountain of God','Human footprints thousands of years old','A walk up a gorge to a waterfall'],
      serengeti:[!m?'The great herds, wherever the rain has sent them':m<=3||m===12?'Calves in the south, and everybody who would like to eat them':m<=5||m===11?'Long columns of wildebeest on the move':m===6?'The herds near the Grumeti river, thinking about it':'The herds around the Mara river, and perhaps a crossing','Lions on the granite hills, leopards in the trees above the rivers','Cheetahs, where the grass is short','More sky than you are used to'],
      ruaha:['Big prides of lions, and few people looking at them','Greater and lesser kudu, side by side','Elephants among the baobabs, and hippos in what is left of the river'],
      stonetown:['Carved doors, and lanes that do not go where you thought','Darajani market in the morning: fish, spices, noise','The old slave market and its cathedral, with someone who can explain them','The house where Freddie Mercury’s family lived','Dinner from the grills at Forodhani, by the sea'],
      zanzibar:['Nungwi, where wooden dhows are still built on the beach','Kendwa, for a swim at almost any tide, and music at Kendwa Rocks around the full moon','A dhow at sunset','Lunch at The Rock, a restaurant on a rock in the sea','Snorkelling at the reef by Mnemba, or red colobus monkeys in Jozani forest']
    }[k].map(function(x){return tr(x);});
  }

  function the(k,name){return k==='serengeti'?tr('the Serengeti'):name;}
  function num(n){return tr(['no','one','two','three','four','five'][n]||String(n));}
  /* what the route asks of them: beds, the longest day on the road, flights */
  function asks(t){
    var far=null,air=0;
    t.stops.forEach(function(s,i){
      if(!s.move)return;var h=s.move.mode==='long'?8:s.move.hours||0;
      if(s.move.mode==='air')air++;
      if(h&&(!far||h>far.h))far={h:h,full:s.move.mode==='long',from:the(t.stops[i-1].key,t.stops[i-1].short),to:the(s.key,s.short)};
    });
    return {beds:t.stops.length,nights:t.nights,flights:air,longest:far&&(far.full?tr('{a} to {b}, a full day, or a short flight',{a:far.from,b:far.to}):tr('{a} to {b}, about {h}',{a:far.from,b:far.to,h:say(far.h)}))};
  }
  /* Can this be added? Weighed against the nights, the roads, the month and the circuit. */
  function weigh(t,k){
    var a=t.answers,far=FAR[k],p=PLACES[k],have=t.stops.some(function(s){return s.key===k;}),M=a.month?tr(MONTHS[a.month-1]):'';
    if(have||!(far||p)) return null;
    if(far) return {fits:'other',text:tr(CIRCUIT[k]==='west'?'{p} is another journey. It is far to the west, by small plane and boat, and it needs {n} nights to be worth it. We would build a journey around it, not add it to this one.':'{p} is another journey. It belongs to the south, and this one is in the north: the flights and at least {n} nights would come out of the days you have. We would choose one or the other.',{p:tr(far.name),n:num(far.nights)})};
    if(k==='great-rift'&&wet(a.month)) return {fits:'no',text:tr('Not in {M}. The road to Lake Natron can close in the long rains, so we would leave it for a drier month.',{M:M})};
    var need=least(k,a.time),spare=t.stops.map(function(s){return {s:s,n:Math.max(0,s.nights-least(s.key,a.time))};}).sort(function(x,y){return y.n-x.n;});
    if(k==='great-rift'&&!t.stops.some(function(s){return /tarangire|manyara|arusha/.test(s.key);})) need++;
    var sum=spare.reduce(function(s,x){return s+x.n;},0),sea=CIRCUIT[k]==='coast'&&!t.ocean;
    if(t.stops.length+1>Math.ceil(t.nights/2)+1||sum<need) return {fits:'tight',text:sum<need?tr(need-sum===1?'Only by hurrying. It would need one more night, or one place fewer.':'Only by hurrying. It would need {n} more nights, or one place fewer.',{n:num(need-sum)}):tr('There are nights for it, but you would pack almost every morning. We would take another place out.')};
    var from=spare[0].n>=need?tr(need===1?'We would take one night from {p}.':'We would take {n} nights from {p}.',{n:num(need),p:the(spare[0].s.key,spare[0].s.short)}):tr('We would take a night here and there from the longer stays.');
    return {fits:'yes',text:tr(sea?'It fits, at the end, after a flight.':k==='kilimanjaro'?'It fits, at the beginning.':'It fits, and it is on the way.')+' '+from};
  }

  function season(k,m){return tr(when(k,m));}
  function when(k,m){
    if(!m) return '';
    var dry=m>=6&&m<=10,M=tr(MONTHS[m-1]);
    if(k==='serengeti'){
      if(m===2) return 'February is the heart of calving on the southern plains.';
      if(m<=3) return tr('In {M} the herds are usually on the southern plains.',{M:M});
      if(m<=5) return tr('{M} brings the long rains: green plains, softer roads, few vehicles.',{M:M});
      if(m===6) return 'In June the herds usually push west, toward the Grumeti river.';
      if(m<=10) return tr('In {M} the herds are usually in the north, around the Mara river. Crossings keep no timetable.',{M:M});
      return tr('In {M} the short rains usually draw the herds back south.',{M:M});
    }
    if(k==='tarangire') return dry?tr('In {M} the river holds the water, and the elephants stay close to it.',{M:M}):wet(m)?tr('In {M} it is green, quiet, and some tracks are soft.',{M:M}):tr('In {M} it is greener and calmer, and the birdlife is at its best.',{M:M});
    if(k==='ngorongoro') return m>=6&&m<=9?tr('In {M} mornings on the rim are cold. Bring a proper jacket.',{M:M}):wet(m)?tr('In {M} expect mist on the rim and a green crater floor.',{M:M}):tr('In {M} days are mild and nights on the rim are cool.',{M:M});
    if(k==='great-rift') return dry?tr('Hot and dry in {M}. We walk early and rest at midday.',{M:M}):tr('In {M} the skies are dramatic. We check the road before we promise it.',{M:M});
    if(k==='kilimanjaro') return m>=7&&m<=12?tr('In {M} coffee is usually being picked on these slopes.',{M:M}):m<=2?tr('Clear mornings in {M} often show the whole mountain.',{M:M}):wet(m)||m===3?tr('In {M} the slopes are very green and the mountain often hides.',{M:M}):'June is cool, and the skies begin to clear.';
    if(k==='ruaha') return dry?tr('In {M} the game gathers along the Great Ruaha river.',{M:M}):tr('In {M} Ruaha is green, warm and very quiet.',{M:M});
    if(k==='zanzibar') return m>=6&&m<=10?tr('In {M} it is dry, with a steady breeze off the sea.',{M:M}):m===12||m<=2?tr('In {M} it is hot and the sea is usually calm.',{M:M}):m<=5?tr('The long rains reach the coast in {M}. We choose the hotel with that in mind.',{M:M}):'In November short showers come and go between the sun.';
    return '';
  }

  /* The visitor's letter. Each part is [before, answer, after]; the answer is what they can change. */
  function letter(a){
    if(root.EnkLetter)return root.EnkLetter(a,tr);
    var I=a.who==='solo',we=I?'I':'We',are=I?'am':'are',t=WORDS.time[a.time];
    return {
      pull:{stillness:[we+' '+are+' looking for ','space and quiet','.'],spectacle:[we+' '+are+' coming for ','the wildlife','.'],people:[we+' want to meet ','people',', not only places.'],all:[we+' want to see ','a bit of everything','.']}[a.pull],
      time:[we+' have ',t,''],
      month:a.month?[' in ',MONTHS[a.month-1],'.']:[', and ','no month yet','.'],
      pace:{slow:[we+' like to go ','slowly','.'],balanced:[we+' like ','an easy pace','.'],full:[we+' like ','full days','.']}[a.pace],
      coast:{yes:[we+' want to end ','at the ocean','.'],no:[we+' want to stay ','on the mainland','.'],maybe:[we+' ','might end at the ocean','.']}[a.coast],
      who:{couple:['There are ','two of us','.'],family:['We are ','a family','.'],friends:['We are ','a group of friends','.'],solo:['I am ','travelling alone','.']}[a.who]
    };
  }
  function sentence(a){
    var l=letter(a);
    return ['pull','time','month','pace','coast','who'].map(function(k){return l[k].join('');}).join(' ').replace(/ (,| in )/g,'$1').replace(/  +/g,' ');
  }
  function subtitle(a){
    var t=WORDS.time[a.time];
    t=tr(t);return tr('{t} in {m}',{t:t.charAt(0).toUpperCase()+t.slice(1),m:a.month?tr(MONTHS[a.month-1]):'Tanzania'});
  }

  /* ── the link: everything lives after the #, which browsers never send to a server ── */
  var CODE={pull:'stillness spectacle people all'.split(' '),time:['short','mid','long'],pace:['slow','balanced','full'],coast:['yes','no','maybe'],who:['couple','family','friends','solo']};
  function encode(input){
    var a=clean(input);
    var c='1'+CODE.pull.indexOf(a.pull)+CODE.time.indexOf(a.time)+a.month.toString(16)+CODE.pace.indexOf(a.pace)+CODE.coast.indexOf(a.coast)+CODE.who.indexOf(a.who);
    return c+(a.names?'~'+encodeURIComponent(a.names).replace(/%20/g,'+'):'');
  }
  function decode(hash){
    var m=/^#?1([0-3])([0-2])([0-9a-c])([0-2])([0-2])([0-3])(?:~(.*))?$/.exec(hash||'');
    if(!m) return null;
    var names='';
    try{names=decodeURIComponent((m[7]||'').replace(/\+/g,' '));}catch(e){}
    return clean({pull:CODE.pull[m[1]],time:CODE.time[m[2]],month:parseInt(m[3],16),pace:CODE.pace[m[4]],coast:CODE.coast[m[5]],who:CODE.who[m[6]],names:names});
  }

  /* ── the sky (Meeus, Astronomical Algorithms, ch. 49, main terms: good to a few minutes) ── */
  function phaseTime(k){
    var T=k/1236.85,r=Math.PI/180,full=Math.abs(k%1)>.25;
    var J=2451550.09766+29.530588861*k+.00015437*T*T;
    var M=(2.5534+29.1053567*k)*r,Q=(201.5643+385.81693528*k)*r,F=(160.7108+390.67050284*k)*r,W=(124.7746-1.56375588*k)*r,E=1-.002516*T,s=Math.sin;
    J+=full
      ?-.40614*s(Q)+.17302*E*s(M)+.01614*s(2*Q)+.01043*s(2*F)+.00734*E*s(Q-M)-.00515*E*s(Q+M)+.00209*E*E*s(2*M)-.00111*s(Q-2*F)
      :-.40720*s(Q)+.17241*E*s(M)+.01608*s(2*Q)+.01039*s(2*F)+.00739*E*s(Q-M)-.00514*E*s(Q+M)+.00208*E*E*s(2*M)-.00111*s(Q-2*F);
    J+=-.00017*s(W);
    return new Date((J-2440587.5)*864e5-69e3);                     /* dynamical to civil time */
  }
  function moons(year,month){
    var start=Date.UTC(year,month-1,1)-3*36e5,end=Date.UTC(year,month,1)-3*36e5;   /* Tanzania is UTC+3 */
    var k0=Math.floor((year+(month-1)/12-2000)*12.3685)-2,out={dark:[],full:[],age:null};
    for(var i=0;i<6;i++){
      var d=phaseTime(k0+i),f=phaseTime(k0+i+.5);
      if(d>=start&&d<end) out.dark.push(d);
      if(f>=start&&f<end) out.full.push(f);
    }
    out.at=function(day){                                          /* 0 new, .5 full, 1 new, at 21:00 local */
      var t=Date.UTC(year,month-1,day,18),prev=null,next=null;
      for(var j=-1;j<7;j++){var x=+phaseTime(k0+j);if(x<=t)prev=x;else if(next===null)next=x;}
      var mid=null;for(j=-1;j<7;j++){x=+phaseTime(k0+j+.5);if(x>prev&&x<next)mid=x;}
      return t<mid?.5*(t-prev)/(mid-prev):.5+.5*(t-mid)/(next-mid);
    };
    return out;
  }
  function nextYear(month,now){
    now=now||new Date();
    var y=now.getFullYear(),lead=(y*12+now.getMonth())+2;           /* two months is the least we would plan in */
    while(y*12+month-1<lead) y++;
    return y;
  }

  root.EnkiamaTrip={build:build,asks:asks,weigh:weigh,CIRCUIT:CIRCUIT,clean:clean,letter:letter,encode:encode,decode:decode,moons:moons,nextYear:nextYear,MONTHS:MONTHS,WORDS:WORDS,PLACES:PLACES,CODE:CODE};
})(typeof window!=='undefined'?window:globalThis);
