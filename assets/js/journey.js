/* journey.html: the private page of one journey. The key in the link asks the database for that journey and nothing else.
   First it is a plan to read and answer; after a yes it becomes the page that stays with them until they are home. */
(function(){
  'use strict';
  function $(i){return document.getElementById(i);}
  var q=new URLSearchParams(location.search),key=q.get('k')||q.get('t')||(location.hash.match(/k=([a-f0-9]+)/)||[])[1],PL=window.EnkiamaPlaces||{};
  var ES={letter:'Una carta de Baraka.',care:'Quién cuida de vosotros.',guide:'Vuestro guía',who:'De día y de noche',cost:'Lo que cuesta.',choose:'Elige un nombre para ver lo que paga cada uno.',yes:'Incluido',no:'No incluido',deposit:'La señal',balance:'El resto','if':'Si cambian los planes',
    answer:'¿Qué os parece?',dear:'Querido Baraka:',sayyes:'Sí. Este es nuestro viaje.',saychange:'Casi. Cambiaríamos algo.',name:'Tu nombre',path:'Por dónde vamos.',know:'Conviene saber.',papers:'Vuestros documentos.',ask:'¿Alguna pregunta?',book:'Este viaje, en un cuaderno.',bookwords:'La carta, el mapa y cada día, con páginas para vuestras notas. Para imprimirlo, o para llevarlo en el móvil donde no hay cobertura.',bookopen:'Abrir el cuaderno',ready:'Antes de salir.',talk:'Entre nosotros.',towrite:'Escribid a Enkiama',send:'Enviar'};
  var es=false,L=function(en,sp){return es?sp:en;};
  function make(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function safe(u){try{var a=new URL(u,location.href);return /^https?:$/.test(a.protocol)?a.href:'';}catch(e){return '';}}
  function day(d,o){return new Date(d+'T12:00:00').toLocaleDateString(es?'es-ES':'en-GB',o||{day:'numeric',month:'long',year:'numeric'});}
  function money(n,c){return new Intl.NumberFormat(es?'es-ES':'en-GB',{style:'currency',currency:c,minimumFractionDigits:n%1?2:0,maximumFractionDigits:2,useGrouping:'always'}).format(n);}
  function list(v){return Array.isArray(v)?v:[];}
  function dot(s){return /[.!?…]$/.test(s)?s:s+'.';}
  function row(host,h,p,c){var li=make('li',c),d=make('div');li.appendChild(make('h3','',h));if(p)d.appendChild(typeof p==='string'?make('p','',p):p);li.appendChild(d);host.appendChild(li);}
  function low(s){return s.charAt(0).toLowerCase()+s.slice(1);}
  function img(n){return /^[a-z0-9-]+$/.test(n||'')?'assets/images/album/'+n+'.webp':'';}

  /* an invented journey, so that anyone can see what they would receive */
  function example(){
    var Y=new Date().getFullYear()+1,D=[],add=function(k,n,fly){for(var i=0;i<n;i++){var w=PL[k].d.en[i?1:0];D.push({place:k,title:w[0],words:w[1],sleep:i?'The same bed':{arusha:'A garden hotel, ten minutes from town',tarangire:'A tented camp above the river',ngorongoro:'A lodge on the rim',serengeti:'A small camp that follows the herds',zanzibar:'A house on the beach'}[k],meals:'Breakfast, lunch and dinner',fly:!i&&!!fly,img:PL[k].img[i%PL[k].img.length]});}};
    add('arusha',1);add('tarangire',1);add('ngorongoro',1);add('serengeti',3);add('zanzibar',2,true);var h=PL.home.d.en[0];D.push({place:'zanzibar',title:h[0],words:h[1],sleep:'',home:true});
    return [{example:true,traveller_name:'An example',party_note:'invented, so that you can see how yours would look',journey_title:'Two old friends and a plain',depart_date:Y+'-09-06',return_date:Y+'-09-14',status:'proposed'},
      {version:2,state:'sent',open:true,note:'You asked for a lot of animals, one good walk and no hurry. This is that.\n\nI took one park out so that you could stay three nights in the Serengeti. If you miss it, tell me, but I do not think you will.\n\nThe jacket is not a joke.',days:D,guide:'The name of your guide, and what he knows best.',who_answers:'Who answers, by name, at any hour. You have the number before you fly.',
       included:['Every bed in this plan','Your guide and the car','Park fees','The meals written under each day','The flight to Zanzibar'],not_included:['International flights','Your visa','Your travel insurance','Tips, if you wish to give them'],if_plans_change:'What we can return, written here before you decide anything.',lang:'en'}];
  }

  /* the same, for a mountain: invented people, a real climb, and the next full moon that leaves time to prepare */
  function exampleClimb(){
    return Promise.all([fetch('data/kilimanjaro-nights.json').then(function(r){return r.json();}),script('kili-sky')]).then(function(x){
      var r=x[0].routes[0],hi=EnkiamaHighBed(r),t=Math.floor(Date.now()/864e5)*864e5+60*864e5,i,l,D=[],words={1:'Tom, this is where you stop joking about the walking sticks.',3:'Ana, the wall is tomorrow. It looks worse than it is. Everybody says so afterwards.',5:'Switch the phones off tonight and keep them warm. You will want them at six.'};
      for(i=0;i<400;i++,t+=864e5){var m=new Date(t).getUTCMonth()+1;l=EnkSky.moon(new Date(t-36e5)).lit;if(l>.985&&(m<=2||(m>=6&&m<=9)))break;}
      function iso(n){return new Date(n).toISOString().slice(0,10);}function add(k,j,sleep,fly){var w=PL[k].d.en[j?1:0];D.push({place:k,title:w[0],words:w[1],sleep:sleep,meals:'Breakfast, lunch and dinner',fly:!!fly,img:PL[k].img[j%PL[k].img.length]});}
      add('moshi',0,'A garden hotel in Moshi');r.nights.forEach(function(n,j){D.push({place:'kilimanjaro',route:'lemosho',title:j===hi+1?'The top, and down to '+n[0]+'.':n[0]+'.',words:j===hi+1?'You start before midnight and reach the top with the light. Then down, a long way, to sleep among trees.':n[2],sleep:n[0]+' camp, in your tent',meals:'Breakfast, lunch and dinner',img:PL.kilimanjaro.img[j%PL.kilimanjaro.img.length],note:words[j]||'',top:j===hi+1?'I will not tell you what it is like. Write to me when you are down.':''});});
      add('moshi',1,'The same garden hotel, and a bath');add('zanzibar',0,'A house on the beach',true);add('zanzibar',1,'The same bed');add('zanzibar',1,'The same bed');var h=PL.home.d.en[0];D.push({place:'zanzibar',title:h[0],words:h[1],sleep:'',home:true});
      var from=t-(hi+2)*864e5,e=example();e[0].traveller_name='Ana and Tom';e[0].journey_title='The mountain and the sea';e[0].depart_date=iso(from);e[0].return_date=iso(from+(D.length-1)*864e5);
      e[1].days=D;e[1].note='You said you had eight days for a mountain and one good reason. That is enough.\n\nI chose Lemosho because it starts slowly, and I moved your dates by four days so that the moon goes up with you.\n\nAfter that, the sea. You will have earned the chair.';e[1].included=['Every bed in this plan','Your guide and the whole crew','Park fees','The meals written under each day','The flight to Zanzibar'];return e;
    });
  }

  function road(D,b){
    var host=$('jyDaysList'),stops=[],at=[];
    D.forEach(function(d,i){
      var p=PL[d.place];
      if(p&&!d.home&&(!stops.length||stops[stops.length-1].k!==d.place))stops.push({k:d.place,name:es?p.es:p.en,lon:p.lon,lat:p.lat,move:{mode:d.fly?'air':'road'}});
      at.push(d.home?stops.length:Math.max(0,stops.length-1));
      var a=make('article','tr-ch'+(d.home?' home':'')+(String(d.title||'').length>34?' long':'')),src=img(d.img);
      if(d.part){var pt=make('p','jy-part');pt.appendChild(make('b','',d.part));if(d.part_words)pt.appendChild(make('span','',d.part_words));a.appendChild(pt);}
      if(src&&!d.home){var f=make('figure'),m=make('img');m.src=src;m.alt='';m.loading='lazy';m.decoding='async';f.appendChild(m);a.appendChild(f);}
      var when=L('Day ','Día ')+(i+1);if(b.depart_date){var x=new Date(b.depart_date+'T12:00:00');x.setDate(x.getDate()+i);when+=', '+x.toLocaleDateString(es?'es-ES':'en-GB',{weekday:'long',day:'numeric',month:'long'});}
      if(d.mark)when+='. '+d.mark;
      a.appendChild(make('p','tr-when',when));a.appendChild(make('h2','',d.title));
      if(p&&!d.home&&!/→/.test(d.title||''))a.appendChild(make('h3','',es?p.es:p.en));   /* a title that is already a route needs no second name */
      a.appendChild(make('p','',d.words));
      if(d.sleep)a.appendChild(make('p','jy-bed',L('You sleep: ','Dormís: ')+dot(d.sleep)));
      [d.top,d.note].forEach(function(w){if(!w)return;var q=make('blockquote','jy-word');q.appendChild(make('p','',w));q.appendChild(make('footer','','Baraka'));a.appendChild(q);});
      if(d.meals)a.appendChild(make('p','',L('Meals: ','Comidas: ')+dot(low(d.meals))));
      host.appendChild(a);
    });
    $('jyRoad').hidden=!D.length;
    var M=window.EnkiamaTripMap;if(!M||!stops.length){$('jyMap').hidden=true;$('jyRoad').style.display='block';return;}
    var map=new M($('jyMap')),days=[].slice.call(host.children),now=at[0],to=now,on=false;
    map.draw({stops:stops},{hand:true,room:[.16,.2,.84,.86],least:330});
    function read(){
      var phone=innerWidth<=860,line=innerHeight*(phone?.66:.5),y=days.map(function(d){var r=d.getBoundingClientRect();return r.top+Math.min(r.height,innerHeight)*(phone?.16:.5);}),n=days.length-1;
      if(line<=y[0])return at[0];
      for(var i=0;i<n;i++)if(line<y[i+1]){var k=Math.max(0,Math.min(1,((line-y[i])/(y[i+1]-y[i])-.22)/.56));if(M.calm)k=Math.round(k);return at[i]+(at[i+1]-at[i])*k;}
      return at[n];
    }
    function step(){now+=(to-now)*(M.calm?1:.14);if(Math.abs(to-now)<.002)now=to;map.go.at(now);if(now!==to)requestAnimationFrame(step);else on=false;}
    function go(){to=read();if(!on&&to!==now){on=true;requestAnimationFrame(step);}}
    addEventListener('scroll',go,{passive:true});addEventListener('resize',function(){map.go.at(now);go();});go();
  }

  /* everything to do before they leave, with what we already know of them written into each link */
  function ready(b,p,D){
    if(!(p&&(p.state==='accepted'||p.booked))||!b.depart_date||b.status==='complete'||Date.parse(b.depart_date)<Date.now())return Promise.resolve();
    var U=$('jyReadyList'),at=es?'es/':'',c=window.EnkiamaClimb&&EnkiamaClimb(D);U.textContent='';
    function add(h,words,links){var li=make('li'),d=make('div'),l=make('div','jy-links');li.appendChild(make('h3','',h));d.appendChild(make('p','',words));links.forEach(function(x){var a=make('a','',x[0]);a.href=at+x[1];l.appendChild(a);});d.appendChild(l);li.appendChild(d);U.appendChild(li);}
    function rest(){
      add(L('Papers, health, packing','Papeles, salud, equipaje'),L('Visa, insurance, what to ask your doctor, and a bag that is not too heavy.','El visado, el seguro, qué preguntar al médico y una bolsa que no pese demasiado.'),[[L('Read it, and tick what is done','Leerlo, y marcar lo que ya está'),'practical.html']]);
      $('jyReady').hidden=false;}
    if(!c||!c.route){rest();return Promise.resolve();}
    return fetch('data/kilimanjaro-nights.json').then(function(r){return r.json();}).then(function(N){
      var r=N.routes.filter(function(x){return x.slug===c.route;})[0];if(!r||r.nights.length!==c.n)return;
      var top=new Date(Date.parse(b.depart_date+'T00:00:00Z')+(c.from+EnkiamaHighBed(r)+1)*864e5).toISOString().slice(0,10),x='#'+c.route+'/'+top+'/'+encodeURIComponent(String((D[c.from]||{}).climbers||b.traveller_name||'').slice(0,40));
      add(L('The mountain','La montaña'),L('A diary for your walks at home, each night on your route, the page for your doctor, and what to do by when.','Un diario para vuestras caminatas, cada noche de vuestra ruta, la hoja para el médico y qué hacer antes de cada fecha.'),[[L('Open your preparation','Abrir vuestra preparación'),'prepare.html'+x],[L('Walk your last night','Caminar vuestra última noche'),'summit-night.html'+x]]);
    }).catch(function(){}).then(rest);
  }

  /* the conversation of this journey, here and not on another page */
  var said_=-1;
  function talk(b,pretend){
    var S=$('jyTalk'),O=$('jyTalkList'),F=$('jyTalkForm'),A=$('jyTalkText'),M=$('jyTalkMsg'),go=F.querySelector('button');
    $('jyTalkSay').textContent=L('Ask us anything about your journey. We answer here, and you get an email when we do. Everybody who has the link of this page can read it.','Preguntadnos lo que queráis de vuestro viaje. Os contestamos aquí, y os llega un correo cuando lo hacemos. Quien tenga el enlace de esta página puede leerlo.');
    function show(){S.hidden=false;S.dataset.state='open';$('jyAskBox').hidden=true;nav();}
    function row(m){var li=make('li',m.from==='enkiama'?'is-enkiama':'is-you');li.appendChild(make('p','rm-who',(m.from==='enkiama'?'Enkiama':L('You','Vosotros'))+', '+new Date(m.at).toLocaleString(es?'es-ES':'en-GB',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})));li.appendChild(make('p','rm-body',m.body));O.appendChild(li);}
    function load(){return ask('read_room',{p_key:key}).then(function(d){if(!d)return;show();if(d.messages.length===said_)return;said_=d.messages.length;O.textContent='';d.messages.forEach(row);});}
    F.onsubmit=function(e){e.preventDefault();var w=A.value.trim();if(go.disabled)return;if(w.length<2){M.textContent=L('Write something first.','Escribid algo primero.');A.focus();return;}
      if(pretend){M.textContent=L('This is only a look at the page, so nothing was sent.','Esto es solo una vista de la página, así que no se ha enviado nada.');return;}
      go.disabled=true;M.textContent=L('Sending…','Enviando…');
      ask('write_room',{p_key:key,p_body:w}).then(function(r){if(r&&r.ok){A.value='';M.textContent=L('Sent.','Enviado.');return load().catch(function(){});}
        M.textContent=({links:L('Please send fewer links.','Enviad menos enlaces, por favor.'),many:L('That is a lot for one day. Write to us again tomorrow, or by email.','Son muchos mensajes para un día. Escribidnos mañana, o por correo.')})[r&&r.why]||L('It was not sent, and it is still here. Please try again.','No se ha enviado, y sigue aquí. Intentadlo otra vez.');})
      .catch(function(){M.textContent=L('It was not sent, and it is still here. Please try again.','No se ha enviado, y sigue aquí. Intentadlo otra vez.');}).then(function(){go.disabled=false;});};
    if(pretend){show();return;}
    load().catch(function(){});setInterval(function(){if(!document.hidden)load().catch(function(){});},30000);document.addEventListener('visibilitychange',function(){if(!document.hidden)load().catch(function(){});});
  }
  /* what this page holds, at the top of it: only what is really there */
  function nav(){
    var N=$('jyNav'),W=[['jyClimb',L('Your climb','Vuestra subida')],['jyRoad',L('Day by day','Día a día')],['jyCost',L('What it costs','Lo que cuesta')],['jyAnswer',L('Your answer','Vuestra respuesta')],['jyPath',L('Where we are','Por dónde vamos')],['jyReady',L('Before you leave','Antes de salir')],['jyPapers',L('Documents','Documentos')],['jyTalk',L('Between us','Entre nosotros')]].filter(function(w){return !$(w[0]).hidden;});
    N.textContent='';N.setAttribute('aria-label',L('This page','Esta página'));W.forEach(function(w){var a=make('a','',w[1]);a.href='#'+w[0];a.addEventListener('click',function(e){e.preventDefault();var t=$(w[0]);t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});t.setAttribute('tabindex','-1');t.focus({preventScroll:true});});N.appendChild(a);});
    N.hidden=W.length<3;
  }

  /* a journey that climbs opens the real mountain on their route, their dates and their moon */
  function script(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src='assets/js/'+u+'.js';s.async=false;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
  function climb(D,b){
    var c=window.EnkiamaClimb&&EnkiamaClimb(D);if(!c||!c.route||!b.depart_date)return Promise.resolve();
    return fetch('data/kilimanjaro-nights.json').then(function(r){return r.json();}).then(function(N){
      var r=N.routes.filter(function(x){return x.slug===c.route;})[0];if(!r||r.nights.length!==c.n)return;              /* a different number of nights is a different climb: better nothing than something wrong */
      var hi=EnkiamaHighBed(r),top=Date.parse(b.depart_date+'T00:00:00Z')+(c.from+hi+1)*864e5,days=D.slice(c.from,c.from+c.n);
      return script('kili-ground').then(function(){return Promise.all(['kili-sky','kili-stand','kili-sound','kili-page'].map(script));}).then(function(){return es?script('kili-es').then(function(){return script('es-place');}):null;}).then(function(){
        $('jyClimb').hidden=false;EnkKiliBegin({names:(days.filter(function(d){return d.climbers;})[0]||{}).climbers||b.traveller_name,route:c.route,top:top,notes:days.map(function(d){return d.note||'';}),word:(days[hi+1]||{}).top||''});
      });
    }).catch(function(e){if(window.console)console.warn('climb',e);$('jyClimb').hidden=true;});
  }

  /* what one traveller pays: every line of it, the three payments, and what has already arrived */
  function got(p,who){return list(p.payments).filter(function(x){return x.who===who;}).reduce(function(n,x){return n+(+x.amount||0);},0);}
  function reach(p,step){var H=list(p.people);return H.filter(function(h){var n=0;for(var i=0;i<=step;i++)n+=+h.pay[i];return got(p,h.name)>=n;}).length;}
  function people(p,b){
    var H=list(p.people),N=$('jyNames'),O=$('jyOne');
    function at(n){if(!b.depart_date)return null;var x=new Date(b.depart_date+'T12:00:00');x.setDate(x.getDate()+n-1);return x.toLocaleDateString(es?'es-ES':'en-GB',{day:'numeric',month:'long'});}
    function one(h){
      [].forEach.call(N.children,function(e){e.setAttribute('aria-pressed',e.textContent===h.name);});
      var total=h.lines.reduce(function(n,l){return n+ +l.amount;},0),n=h.to-h.from+1,in_=got(p,h.name),so=0;O.textContent='';
      O.appendChild(make('p','jy-price',money(total,p.currency)));
      O.appendChild(make('p','jy-pricefor',h.name+(at(h.from)?L(', from ',', del ')+at(h.from)+L(' to ',' al ')+at(h.to):'')+L('. ','. ')+n+L(n===1?' day':' days',n===1?' día':' días')+L(' and ',' y ')+(n-1)+L(n===2?' night.':' nights.',n===2?' noche.':' noches.')));
      var U=make('ul','jy-sum');h.lines.forEach(function(l){var li=make('li'),s=make('span','',l.what);if(l.note)s.appendChild(make('small','',l.note));li.appendChild(s);li.appendChild(make('span','',+l.amount?money(+l.amount,p.currency):L('No charge','Sin cargo')));U.appendChild(li);});O.appendChild(U);
      var W=[[L('Reservation','Reserva'),L('You accept the plan, and we begin.','Aceptáis la propuesta y empezamos los preparativos.')],[L('Final arrangements','Organización definitiva'),L('We confirm beds, transfers, permits and everything else.','Coordinamos y confirmamos alojamientos, traslados, permisos y demás servicios.')+(p.balance_due?L(' By ',' Como tarde, el ')+day(p.balance_due)+'.':'')],[L('During the journey','Durante el viaje'),L('In the first week of your journey.','Durante la primera semana de vuestra aventura.')]];
      var T=make('ol','jy-pays');W.forEach(function(w,i){so+= +h.pay[i];var li=make('li');li.appendChild(make('p','',w[0]));li.appendChild(make('b','',money(+h.pay[i],p.currency)));li.appendChild(make('p','',w[1]));if(+h.pay[i]&&in_>=so)li.appendChild(make('p','in',L('Received.','Recibido.')));T.appendChild(li);});O.appendChild(T);
      if(in_>0)O.appendChild(make('p','jy-got',L('We have received ','Hemos recibido ')+money(in_,p.currency)+(total>in_?L('. Still to pay: ','. Quedan ')+money(total-in_,p.currency)+'.':L('. Everything is paid.','. Está todo pagado.'))));
      if(list(h.notes).length){var Z=make('div','jy-notes');h.notes.forEach(function(s){Z.appendChild(make('p','',s));});O.appendChild(Z);}
    }
    N.textContent='';H.forEach(function(h){var e=make('button','',h.name);e.type='button';e.addEventListener('click',function(){one(h);});N.appendChild(e);});one(H[0]);
    $('jyPeople').hidden=false;$('jyPrice').hidden=$('jyPriceFor').hidden=true;$('jyDeposit').closest('li').hidden=$('jyBalance').closest('li').hidden=true;
  }
  function cost(p,b){
    if(p.prices==='hidden'){   /* the desk has not shown a price yet: say so, and show only what the journey includes */
      $('jyCost').querySelector('h2').textContent=L('What it includes.','Lo que incluye.');$('jyPrice').hidden=true;$('jyPriceFor').textContent=L('Baraka gives you the price in person.','El precio os lo da Baraka en persona.');$('jyDeposit').closest('li').hidden=$('jyBalance').closest('li').hidden=true;
    }else if(list(p.people).length)people(p,b);
    if(p.prices==='hidden'){}else if(p.price){$('jyPrice').textContent=money(+p.price,p.currency);$('jyPriceFor').textContent=p.price_for?L('For ','Para ')+dot(p.price_for):L('For everything on this page. Nothing is added later.','Por todo lo que hay en esta página. No se añade nada después.');
      $('jyDeposit').textContent=money(+p.deposit,p.currency)+L('. It confirms your journey.','. Con ella, el viaje queda confirmado.');
      $('jyBalance').textContent=money(p.price-p.deposit,p.currency)+L(', by ',', antes del ')+day(p.balance_due)+'.';}
    else{$('jyPrice').textContent=L('One price.','Un solo precio.');$('jyPriceFor').textContent=L('The whole journey in one number, here. Nothing is added later.','El viaje entero en una cifra, aquí. Después no se añade nada.');$('jyDeposit').textContent=L('How much, to confirm.','Cuánto, para confirmar.');$('jyBalance').textContent=L('How much, and by which day.','Cuánto, y antes de qué día.');}
    $('jyIf').textContent=p.if_plans_change;
    [['jyYes','included'],['jyNo','not_included']].forEach(function(x){list(p[x[1]]).forEach(function(s){$(x[0]).appendChild(make('li','',s));});});
    $('jyGuide').textContent=p.guide;$('jyWho').textContent=p.who_answers;$('jyCare').hidden=$('jyCost').hidden=false;
  }

  function answer(b,p,pretend){
    var f=$('jyForm'),busy=false;$('jyAnswer').hidden=false;
    $('jyAnswerNote').textContent=p.open===false?L('We held this plan until ','Guardamos este plan hasta el ')+day(p.valid_until)+L('. Write to us, and we check that everything is still free.','. Escríbenos y comprobamos que todo sigue libre.')
      :p.valid_until?L('Nothing is booked yet. We hold this plan for you until ','Todavía no hay nada reservado. Os guardamos este plan hasta el ')+day(p.valid_until)+'.':L('Nothing is booked yet. Take your time.','Todavía no hay nada reservado. Sin prisa.');
    if(p.open===false||p.prices==='hidden')f.querySelector('[value=yes]').closest('label').hidden=true;
    function kind(){var c=f.querySelector('[name=jyKind]:checked');return c&&c.value;}
    f.addEventListener('change',function(e){
      if(e.target.name!=='jyKind')return;var y=kind()==='yes';
      $('jyWordsBox').hidden=$('jyNameBox').hidden=$('jySend').hidden=false;$('jyMeans').hidden=!y;$('jyMsg').textContent='';
      $('jyWordsLabel').textContent=y?L('Anything to add? You can leave this empty.','¿Algo que añadir? Puedes dejarlo vacío.'):L('What would you change?','¿Qué cambiarías?');
      $('jyMeans').textContent=L('Your yes confirms this plan as it is written here, version ','Tu sí confirma este plan tal como está escrito aquí, versión ')+p.version+L('. We then write to you with how to pay the deposit. Nothing is paid on this page.','. Después os escribimos con la forma de pagar la señal. En esta página no se paga nada.');
      $('jySend').textContent=y?L('Say yes','Decir que sí'):L('Send it to Baraka','Enviárselo a Baraka');
    });
    f.addEventListener('submit',function(e){
      e.preventDefault();if(busy||!kind())return;
      var y=kind()==='yes',name=$('jyName').value.trim(),words=$('jyWords').value.trim(),msg=$('jyMsg');
      if(!y&&words.length<3){msg.textContent=L('Tell us what you would change.','Cuéntanos qué cambiarías.');$('jyWords').focus();return;}
      if(name.length<2){msg.textContent=L('Please write your name.','Escribe tu nombre, por favor.');$('jyName').focus();return;}
      if(pretend){msg.textContent=L('This is only a look at the page, so nothing was sent.','Esto es solo una vista de la página, así que no se ha enviado nada.');return;}
      busy=true;$('jySend').disabled=true;msg.textContent=L('Sending…','Enviando…');
      ask('answer_proposal',{p_token:key,p_version:p.version,p_kind:y?'yes':'change',p_name:name,p_message:words}).then(function(r){
        if(!r||!r.ok){
          msg.textContent=({version:L('There is a newer version of this plan. Reload the page to read it.','Hay una versión más nueva de este plan. Recarga la página para leerla.'),late:L('We held this plan until a date that has now passed. Choose “we would change something” and we check it again.','La fecha de este plan ya ha pasado. Elige «cambiaríamos algo» y lo comprobamos de nuevo.'),many:L('You have written many times today. Please write to Baraka directly.','Hoy has escrito muchas veces. Escribe directamente a Baraka, por favor.')})[r&&r.why]||L('It was not sent. Your words are still here. Please try again.','No se ha enviado. Tus palabras siguen aquí. Inténtalo otra vez.');
          busy=false;$('jySend').disabled=false;return;
        }
        if(y){p.state='accepted';p.answered_name=name;p.answered_at=new Date().toISOString();b.status='accepted';$('jyAnswer').hidden=true;said(b,p);path(b,p);ready(b,p,list(p.days)).then(nav);$('jyYesSaid').scrollIntoView({block:'center'});}
        else{f.textContent='';f.appendChild(make('p','lt-dear',L('Thank you.','Gracias.')));var t=make('p','',L('Baraka has it. When the plan is ready again, you will find it here, at the same link.','Baraka ya lo tiene. Cuando el plan vuelva a estar listo, lo encontraréis aquí, en el mismo enlace.'));t.setAttribute('role','status');f.appendChild(t);}
      }).catch(function(){busy=false;$('jySend').disabled=false;msg.textContent=L('It was not sent. Your words are still here. Check the connection and try again.','No se ha enviado. Tus palabras siguen aquí. Comprueba la conexión e inténtalo otra vez.');});
    });
  }
  function said(b,p){
    $('jySaid').textContent=p.answered_name+L(' said yes on ',' dijo que sí el ')+day(p.answered_at.slice(0,10))+'.';
    $('jySaidNext').textContent=b.status==='accepted'?L('Next, Baraka writes to you about the deposit. If you ever receive bank details you did not expect, stop and write to us at the address you already use.','Ahora Baraka os escribe para la señal. Si alguna vez recibís datos bancarios que no esperabais, parad y escribidnos a la dirección que ya usáis.'):L('Your journey is confirmed.','Vuestro viaje está confirmado.');
    $('jyYesSaid').hidden=false;$('jyDays').textContent=count(b);
  }
  function path(b,p){
    var T=list(b.timeline);
    if(!T.length&&p&&(p.state==='accepted'||p.booked)&&p.prices!=='hidden'){var in_=['confirmed','travelling','complete'].indexOf(b.status)>-1,gone=['travelling','complete'].indexOf(b.status)>-1;
      T=[p.booked?{what:L('The journey is booked','El viaje está reservado'),when:'',done:true}:{what:L('You said yes','Dijisteis que sí'),when:L('Version ','Versión ')+p.version,done:true},{what:L('The deposit','La señal'),when:money(+p.deposit,p.currency),done:in_},{what:L('Visa and insurance','Visado y seguro'),when:L('We go through both with you','Los repasamos con vosotros'),done:gone},{what:L('The rest of the price','El resto del precio'),when:L('By ','Antes del ')+day(p.balance_due),done:gone},{what:L('You land','Aterrizáis'),when:b.depart_date?day(b.depart_date):'',done:gone}];}
    if(list(p&&p.people).length&&(p.state==='accepted'||p.booked)&&!list(b.timeline).length){
      var H=p.people.length,sum=function(i){return money(p.people.reduce(function(n,h){return n+ +h.pay[i];},0),p.currency);},st=function(i){var r=reach(p,i);return sum(i)+L(' for everybody. ',' entre todos. ')+(r===H?L('Received.','Recibido.'):L('Received from '+r+' of '+H+'.','Recibido de '+r+' de '+H+'.'));};
      T=[T[0],{what:L('The reservation','La reserva'),when:st(0),done:reach(p,0)===H},{what:L('The final arrangements','La organización definitiva'),when:st(1)+L(' By ',' Como tarde, el ')+day(p.balance_due)+'.',done:reach(p,1)===H},T[2],T[4],{what:L('The last payment','El último pago'),when:st(2)+L(' In the first week of your journey.',' Durante la primera semana de vuestra aventura.'),done:reach(p,2)===H}];}
    if(!T.length)return;var next=-1;$('jySteps').textContent='';
    T.forEach(function(t,i){if(!t.done&&next<0)next=i;row($('jySteps'),t.what||'',t.when||'',t.done?'done':i===next?'next':'');});
    $('jyPath').hidden=false;$('jyCount').textContent=next<0?L('Everything is done.','Todo está hecho.'):L('Next: ','Ahora: ')+low(T[next].what)+'.';
  }
  function count(b){
    if(!b.depart_date)return '';
    var n=Math.ceil((new Date(b.depart_date+'T00:00:00')-Date.now())/864e5),back=b.return_date?new Date(b.return_date+'T23:59:59')<Date.now():n<-30;
    return back?L('Welcome home.','Bienvenidos a casa.'):n>1?n+L(' days to go.',' días.'):n===1?L('Tomorrow.','Mañana.'):n===0?L('Today.','Hoy.'):L('You are there. Put this away.','Ya estáis allí. Guardad esto.');
  }

  /* a plan in Spanish is Spanish to its edges: the header, the menu, the footer, the letter and the map */
  function edges(){
    return fetch('es/why.html').then(function(r){if(!r.ok)throw new Error(r.status);return r.text();}).then(function(h){
      var S=new DOMParser().parseFromString(h,'text/html'),base=new URL('es/',location.href);
      function words(n){var o=[],w=document.createTreeWalker(n,4);while(w.nextNode())if(w.currentNode.data.trim())o.push(w.currentNode);return o;}
      ['#ehOverlay','footer.ef'].forEach(function(q){
        var a=document.querySelector(q),z=S.querySelector(q);if(!a||!z)return;
        [].forEach.call(a.querySelectorAll('.lang,.eh-desk,.ef-desk'),function(e){e.remove();});[].forEach.call(z.querySelectorAll('.lang'),function(e){e.remove();});
        var A=words(a),Z=words(z);if(A.length===Z.length)A.forEach(function(n,i){n.data=Z[i].data;});
        var L1=a.querySelectorAll('a[href]'),L2=z.querySelectorAll('a[href]');if(L1.length===L2.length)[].forEach.call(L1,function(e,i){e.href=new URL(L2[i].getAttribute('href'),base).href;});
      });
      var t=document.querySelector('.eh-talk>span:last-child'),m=document.querySelector('#ehTrigger>span');if(t)t.textContent='Escríbenos';if(m)m.textContent='Menú';
    });
  }
  function open(b,p,pretend){
    if(!(p&&p.lang==='es')||window.EnkT)return Promise.resolve(draw(b,p,pretend));
    return script('es').catch(function(){}).then(function(){draw(b,p,pretend);return edges().catch(function(){});});
  }
  /* the same plan as a small book. An example or a preview has no key, so the plan waits for the booklet on this device */
  function book(b,p,pretend,pic){
    var u=key&&!pretend?'booklet.html?k='+encodeURIComponent(key):'booklet.html#look',keep=function(){if(pretend)try{localStorage.setItem('enkiama.look',JSON.stringify({booking:b,proposal:p}));}catch(e){}};
    ['jyCover','jyBookOpen'].forEach(function(i){$(i).href=u;$(i).addEventListener('click',keep);});if(!$('jyCover').querySelector('img')){var m=make('img');m.alt='';m.src=img(pic)||img('lengai-plain');$('jyCover').insertBefore(m,$('jyCover').firstChild);}$('jyBookName').textContent=b.journey_title||L('Your journey','Vuestro viaje');$('jyBook').hidden=false;
  }
  function draw(b,p,pretend){
    es=!!(p&&p.lang==='es');
    if(es){document.documentElement.lang='es';[].forEach.call(document.querySelectorAll('.jy [data-t]'),function(e){e.textContent=ES[e.getAttribute('data-t')]||e.textContent;});$('jyAsk').firstChild.textContent='Escribe a Baraka';$('jyAsk').setAttribute('data-talk-topic','Sobre nuestro viaje:');}
    var D=p?list(p.days):[],t=(b.journey_title||'').toLowerCase(),first=D.filter(function(d){return d.place==='serengeti'||d.place==='kilimanjaro';})[0]||D.filter(function(d){return d.img&&d.place!=='arusha';})[0];
    var pic=first?first.place==='serengeti'?'acacia-sunrise':first.place==='kilimanjaro'?'kibo-cloud':first.img:/zanzibar|sea|coast|ocean|mar/.test(t)?'zanzibar-gold':/kilimanjaro|mountain|climb|summit|monta/.test(t)?'kibo-cloud':'lengai-plain';
    $('jyPic').src=img(pic)||img('lengai-plain');
    $('jyTitle').textContent=b.journey_title||L('Your journey','Vuestro viaje');document.title=$('jyTitle').textContent+': Enkiama';
    var dates=b.depart_date&&b.return_date?day(b.depart_date,{day:'numeric',month:'long'})+L(' to ',' a ')+day(b.return_date):'';
    $('jyFor').textContent=(b.example?b.traveller_name+', ':L('For ','Para ')+b.traveller_name+(b.party_note?', ':''))+dot(b.party_note||'')+(dates?' '+dates.charAt(0).toUpperCase()+dates.slice(1)+'.':'');
    $('jyDays').textContent=p&&p.state==='sent'&&!p.booked?L('A plan for you to read. Nothing is booked yet.','Un plan para leer. Todavía no hay nada reservado.'):count(b);
    if(D.length)book(b,p,pretend,pic);
    var note=p&&p.note||b.welcome_note;if(note){$('jyNote').textContent=note;$('jyLetter').hidden=false;}
    $('loading').hidden=$('notfound').hidden=$('offline').hidden=true;$('content').hidden=false;
    if(p){climb(D,b).then(nav);road(D,b);cost(p,b);if(p.booked){$('jySaid').textContent=L('Your journey is booked.','Vuestro viaje está reservado.');$('jySaidNext').textContent=L('This page stays with you until you are home. If something changes, you will see it here.','Esta página os acompaña hasta que volváis a casa. Si algo cambia, lo veréis aquí.');$('jyYesSaid').hidden=false;}else if(p.state==='sent')answer(b,p,pretend);else said(b,p);}
    var u=!D.length&&b.itinerary_url&&safe(b.itinerary_url);if(u){$('jyOpen').href=u;$('jyPlan').hidden=false;}
    path(b,p);
    list(b.practical).forEach(function(x){row($('jyFacts'),x.label||'',x.detail||'');$('jyKnow').hidden=false;});
    list(b.documents).forEach(function(d){var h=d.url&&safe(d.url),x=make('p');if(h){var a=make('a','',L('Open','Abrir'));a.href=h;a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',L('Open ','Abrir ')+(d.name||''));x.appendChild(a);}else x.textContent=L('We will put it here when it is ready.','Lo pondremos aquí cuando esté listo.');row($('jyDocs'),d.name||L('Document','Documento'),x);$('jyPapers').hidden=false;});
    ready(b,p,D).then(nav);if(key||pretend)talk(b,pretend);if(key&&!pretend)try{sessionStorage.setItem('enkiama.journey',location.pathname+location.search);}catch(e){}nav();
    try{var h=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Dar_es_Salaam'});$('jyNow').textContent=L('It is '+h+' in Tanzania. You can write at any hour.','En Tanzania son las '+h+'. Puedes escribir a cualquier hora.');}catch(e){}
    scrollTo(0,0);dispatchEvent(new Event('resize'));
  }
  function show(id){['loading','notfound','offline'].forEach(function(x){$(x).hidden=x!==id;});}
  /* a refused connection is not a wrong link: say which of the two it is */
  function ask(fn,args){
    var E=window.Enkiama;if(!E)return Promise.reject(new Error('no client'));
    return fetch(E.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:E.key,Authorization:'Bearer '+E.key,'Content-Type':'application/json'},body:JSON.stringify(args)}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});
  }
  function start(){
    if(location.hash==='#example'){var x=example();open(x[0],x[1],true);return;}
    if(location.hash==='#climb'){show('loading');exampleClimb().then(function(x){open(x[0],x[1],true);}).catch(function(){show('offline');});return;}
    if(location.hash==='#look'){var l=null;try{l=JSON.parse(localStorage.getItem('enkiama.look'));}catch(e){}if(l&&l.booking&&l.proposal){open(l.booking,l.proposal,true);return;}}
    if(!key){show('notfound');return;}
    show('loading');
    Promise.all([ask('get_booking',{p_token:key}),ask('get_proposal',{p_token:key})]).then(function(r){var b=Array.isArray(r[0])?r[0][0]:r[0];if(b&&b.traveller_name&&b.status!=='archived')return open(b,r[1]);else show('notfound');}).catch(function(e){if(window.console)console.warn('journey',e);show('offline');});
  }
  $('jyAgain').addEventListener('click',start);
  addEventListener('hashchange',function(){if(/^#(example|climb)$/.test(location.hash)&&$('content').hidden)start();});
  start();
})();
