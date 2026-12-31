/* tanzania.html: a month and a few wishes light the country.
   The marks (1 poor, 2 quiet, 3 good, 4 best) are planning guidance for an ordinary year, not a forecast. */
(function(){
  'use strict';
  var M=window.EnkiamaTripMap,host=document.getElementById('wgMap');if(!M||!host)return;
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;},ES=document.documentElement.lang==='es',up=ES?'../':'';
  function $(i){return document.getElementById(i);}
  var MON=ES?['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']:['January','February','March','April','May','June','July','August','September','October','November','December'];
  var LINE=[T('Green country and big skies, and the calves about to arrive in the south.'),T('The calves are born. The lions have been told.'),T('Still warm, and the long rain is on its way.'),T('The long rain. Quiet parks, muddy roads, and some camps closed.'),T('The rain ends. Everything is green, and almost nobody is there.'),T('The dry months begin. Cool mornings, and animals near the water.'),T('Dry and clear. The busy weeks start, for good reasons.'),T('Dry, dusty and busy. The herds are usually in the north.'),T('The same animals as August, and fewer cars.'),T('Hot and dry. Everything in the south is at the river.'),T('Short rain, usually in the afternoon. Few people.'),T('Showers, then sun. The herds come back south.')];
  var south=T('The herds are usually in the south, with their calves.'),centre=T('The herds are usually moving through the centre. The roads are wet.'),north=T('The herds are usually in the north, and some days they cross the river.'),home=T('The herds are usually on their way back south, after the rain.');
  /* key, name, lon, lat, label side, nights, wishes, marks by month, lines for best, good and poor */
  var P=[
   ['serengeti',T('Serengeti'),34.83,-2.33,-1,3,'herds cats','443223444433',[south,south,south,centre,centre,T('The herds are usually in the west, looking at the river.'),north,north,north,north,home,home]],
   ['ngorongoro',T('Ngorongoro'),35.58,-3.2,-1,1,'cats','333223433333',T('Cool, dry and full. Go down early.'),T('The animals live there all year, so it is always a good morning.'),T('Cloud on the rim. The floor is often better than it looks from above.')],
   ['tarangire',T('Tarangire'),36,-3.95,3,1,'elephants birds','222123444432',T('The river is the only water, so the elephants come to it.'),T('Elephants at the river, with more room around them.'),T('Many of the elephants have gone where the rain is. The birds have not.')],
   ['manyara',T('Lake Manyara'),35.83,-3.6,-1,0,'birds','332223333333','',T('Forest and a lake under the wall of the Rift. Half a day is enough.'),T('Full of water and birds. Some tracks may close.')],
   ['kilimanjaro',T('Kilimanjaro'),37.355,-3.07,1,2,'mountain walk people','442113444323',T('Dry paths and the clearest mornings.'),T('Good, with a warm jacket and some patience.'),T('Wet. The mountain is still there, but you may have to take our word for it.')],
   ['great-rift',T('Lake Natron'),36,-2.42,1,1,'birds mountain people','332123444323',T('The road is dry and the volcano is clear in the morning. It is hot.'),T('Hot, far away and worth it.'),T('Rain can close the road. We would not plan it now.')],
   ['arusha',T('Arusha'),36.683,-3.387,2,1,'walk birds','332112333323','',T('Forest, giraffes and Mount Meru, close to the airport. Good for a first or last day.'),T('Wet and very green. Good for one easy day.')],
   ['ruaha',T('Ruaha'),34.9,-7.7,1,3,'cats elephants walk','221123444432',T('Lions and elephants at the last pools, and hardly another car.'),T('Good walking, and a lot of space.'),T('Green, and hard to get around. Some camps close.')],
   ['nyerere',T('Nyerere'),38.1,-7.75,1,3,'boat walk elephants birds','321113444422',T('You see it from a boat, and everything comes to drink.'),T('Boats, birds and few people.'),T('The river is high, and many camps close.')],
   ['mahale',T('Mahale'),29.85,-6.2,1,4,'chimps walk','221123344422',T('The chimpanzees are usually lower down, so the climb is shorter.'),T('Chimpanzees, with a longer climb to find them.'),T('Rain in the forest, and many camps close.')],
   ['zanzibar',T('Zanzibar'),39.35,-5.85,-1,3,'sea boat','442113444324',T('Sun, warm water, and the end of a journey.'),T('Warm, with a shower now and then.'),T('The wet months. Warm, quiet and often grey.')],
   ['stonetown',T('Stone Town'),39.19,-6.32,-1,1,'people sea','442113444324',T('Walk early and late. It is an old town, and it has shade.'),T('A shower empties the lanes. That is a good moment.'),T('Wet lanes, and very few people in them.')]
  ].map(function(a){return {k:a[0],name:a[1].replace(/^el (.)/,function(_,c){return c.toUpperCase();}),at:M.xy({lon:a[2],lat:a[3]}),side:a[4],n:a[5],w:a[6].split(' '),m:a[7],t:a.slice(8)};});
  function mark(p,m){return +p.m[m];}
  function why(p,m){if(Array.isArray(p.t[0]))return p.t[0][m];var s=mark(p,m);return s===4?p.t[0]||p.t[1]:s===3?p.t[1]:p.t[2];}
  function nights(p){return p.n?p.n===1?T('One night or more'):T('{n} nights or more',{n:p.n}):T('Half a day');}
  /* the pins */
  var map=new M(host),NS='http://www.w3.org/2000/svg',g=document.createElementNS(NS,'g');g.setAttribute('class','wg-pins');map.svg.appendChild(g);map.svg.removeAttribute('aria-hidden');map.svg.setAttribute('role','group');map.svg.setAttribute('aria-label',T('Map of Tanzania'));
  function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e;}
  P.forEach(function(p){
    var a=el('g',{'class':'wg-pin',transform:'translate('+p.at+')',tabindex:0,role:'button','aria-label':p.name},g);
    el('circle',{'class':'glow'},a);el('circle',{'class':'hit'},a);el('circle',{'class':'dot'},a);
    el('text',{'text-anchor':p.side<0?'end':'start','class':p.side<0?'l':p.side===2?'b':p.side===3?'c':'r'},a).textContent=p.name;p.pin=a;
    function pick(){chosen=chosen===p.k?'':p.k;show();}
    a.addEventListener('click',pick);a.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick();}});
  });
  var month=$('wgMonth'),box=[].slice.call(document.querySelectorAll('.wg-wish input')),chosen='';
  /* start four months from today, which is when most people could go; in the long rain, start after it */
  var first=(new Date().getMonth()+4)%12+1;month.value=first===4||first===5?6:first;
  function show(){
    var m=+month.value-1,W=box.filter(function(b){return b.checked;}),keys=W.map(function(b){return b.value;});
    $('wgName').textContent=MON[m];$('wgLine').textContent=LINE[m];month.setAttribute('aria-valuetext',MON[m]+'. '+LINE[m]);
    var L=P.map(function(p,i){return {p:p,i:i,hit:keys.filter(function(k){return p.w.indexOf(k)>-1;}).length,s:mark(p,m)};});
    L.forEach(function(x){var off=keys.length&&!x.hit;x.p.pin.setAttribute('data-mark',x.s);x.p.pin.classList.toggle('off',!!off);});
    var R=L.filter(function(x){return keys.length?x.hit:x.s>2;}).sort(function(a,b){return (b.hit*3+b.s)-(a.hit*3+a.s)||a.i-b.i;}).slice(0,3);
    if(R.length<3&&!keys.length)R=L.slice().sort(function(a,b){return b.s-a.s||a.i-b.i;}).slice(0,3);
    if(chosen){var c=L.filter(function(x){return x.p.k===chosen;})[0];R=[c].concat(R.filter(function(x){return x!==c;})).slice(0,3);}
    L.forEach(function(x){x.p.pin.classList.toggle('top',R.indexOf(x)>-1);x.p.pin.classList.toggle('pick',x.p.k===chosen);});
    var ol=$('wgList');ol.textContent='';
    R.forEach(function(x){
      var li=document.createElement('li'),a=document.createElement('a'),im=document.createElement('img'),d=document.createElement('div'),h=document.createElement('h3'),t=document.createElement('p'),n=document.createElement('p');
      a.href=up+x.p.k+'.html';im.src=up+'assets/images/w/'+x.p.k+'-700.webp';im.alt='';im.width=120;im.height=90;im.decoding='async';
      h.textContent=x.p.name;t.textContent=why(x.p,m);n.className='wg-n';n.textContent=x.s<2?T('Not our first choice this month'):nights(x.p);
      d.appendChild(h);d.appendChild(t);d.appendChild(n);a.appendChild(im);a.appendChild(d);li.appendChild(a);ol.appendChild(li);
    });
    var S=function(x){return /ruaha|nyerere/.test(x.p.k)?'s':x.p.k==='mahale'?'w':/zanzibar|stonetown/.test(x.p.k)?'':'n';},apart=R.map(S).filter(function(c,i,a){return c&&a.indexOf(c)===i;}).length>1,say=$('wgApart');
    if(!say){say=document.createElement('p');say.id='wgApart';ol.insertAdjacentElement('afterend',say);}say.hidden=!apart;say.textContent=apart?T('These are not one journey. The north, the south and the west lie far apart, so choose one of them and give it the days.'):'';
    var names=R.map(function(x){return x.p.name;}),z=names.pop();
    $('wgAsk').setAttribute('data-talk-topic',T('We are thinking of Tanzania in {m}',{m:ES?MON[m].toLowerCase():MON[m]})+(W.length?T(', for {w}',{w:W.map(function(b){var s=b.nextElementSibling.textContent;return s.charAt(0).toLowerCase()+s.slice(1);}).join(', ')}):'')+'. '+T('Your map says {p}.',{p:(names.length?names.join(', ')+T(' and '):'')+z})+' '+T('We are')+' ');
  }
  month.addEventListener('input',show);box.forEach(function(b){b.addEventListener('change',function(){chosen='';show();});});
  show();
})();
