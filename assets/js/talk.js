/* The contact panel. One place on the site to write to Enkiama.
     data-talk            opens the panel  (data-talk-topic pre-fills the first words)
     data-talk-program    the letter asks to join a shared journey (data-talk-journey says which one)
     data-wa              opens WhatsApp   (data-wa-text pre-fills the message)
   Both kinds of link point to begin.html, so they still lead somewhere without this script.
   The number is kept here only: no page, link or structured data carries it. */
(function(){
  'use strict';
  /* asked each time: a private plan learns its language after this has loaded */
  var T=function(s,v){return window.EnkT?window.EnkT(s,v):v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};
  var line=[34,659,447,627];
  function wa(text){
    var w=window.open('https://wa.me/'+line.join('')+(text?'?text='+encodeURIComponent(String(text).slice(0,1800)):''),'_blank');
    if(w) try{w.opener=null;}catch(e){}
  }
  try{window.EnkiamaDesk=!!localStorage.getItem('sb-trhwjbavwiiqujcsjppo-auth-token');}catch(e){}
  /* ── the letter writes itself: three words to choose, one line to add ── */
  var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'],SAID='enkiama.said';
  function month(m){return document.documentElement.lang==='es'?new Date(m+' 1, 2027').toLocaleDateString('es',{month:'long'}):m;}
  function sentence(area,opt){
    opt=opt||{};
    var said={};try{said=JSON.parse(sessionStorage.getItem(SAID)||'{}')||{};}catch(e){}
    var WHO=[[1,T('one person')],[2,T('two people')],[3,T('three people')],[4,T('four people')],[5,T('five people')],[6,T('six people')],[7,T('seven people')],[8,T('eight people')],[9,T('more than eight')],['f',T('a family with children')]];
    var WHEN=MONTHS.map(function(m){return [m,month(m)];}).concat([['any',T('any month')]]);
    var WHAT=[['a',T('the animals')],['k',T('Kilimanjaro')],['s',T('the sea')],['ak',T('Kilimanjaro and the animals')],['as',T('the animals and the sea')],['p',T('to meet people')],['all',T('a bit of everything')]];
    var el=document.createElement('p'),picks={},on=true,noMonth=false;el.className='st-say';el.setAttribute('role','group');el.setAttribute('aria-label',T('Start with a tap'));
    function pick(key,ask,name,list){
      var o=document.createElement('span'),t=document.createElement('span'),x=document.createElement('select');o.className='st-pick';t.setAttribute('aria-hidden','true');x.setAttribute('aria-label',name);
      [['',ask]].concat(list).forEach(function(v){var i=document.createElement('option');i.value=v[0];i.textContent=v[1];x.appendChild(i);});
      if(said[key]!=null)x.value=said[key];if(x.selectedIndex<0)x.value='';
      function show(){t.textContent=x.options[x.selectedIndex].textContent;o.classList.toggle('is-open',!x.value);marks();}
      x.addEventListener('change',function(){show();said[key]=x.value;try{sessionStorage.setItem(SAID,JSON.stringify(said));}catch(e){}area.dispatchEvent(new Event('input',{bubbles:true}));});
      show();o.append(t,x);picks[key]={x:x,show:show};return o;
    }
    function part(c){var g=document.createElement('span');[].slice.call(arguments,1).forEach(function(n){g.append(n);});g.className=c;return g;}
    function mark(){var i=document.createElement('span');return i;}
    var p1=mark(),p2=mark(),p3=mark();
    /* an open question already ends with its own mark */
    function marks(){function open(k){return picks[k]&&!picks[k].x.value;}var m=noMonth?'n':'m';p1.textContent=open('n')?'':',';p2.textContent=open(m)?'':'.';p3.textContent=open('w')?'':'.';}
    var a=part('',T('We are '),pick('n',T('how many?'),T('How many of you'),WHO)),b=part('',p1,T(' thinking of '),pick('m',T('which month?'),T('Which month'),WHEN)),c=part('',' '+T('Most of all, we want '),pick('w',T('what?'),T('What you want most'),WHAT),p3);
    el.append(a,b,p2,c);marks();if(opt.want===false)c.hidden=true;
    (opt.before||area).insertAdjacentElement('beforebegin',el);
    function v(k){var x=picks[k].x;return x.value?x.options[x.selectedIndex].textContent:'';}
    return {el:el,
      show:function(yes,monthToo){on=yes;noMonth=monthToo===false;el.hidden=!yes;b.hidden=noMonth;marks();},
      guess:function(k,val){if(!picks[k].x.value&&val){picks[k].x.value=val;if(picks[k].x.selectedIndex<0)picks[k].x.value='';picks[k].show();}},
      clear:function(){said={};try{sessionStorage.removeItem(SAID);}catch(e){}Object.keys(picks).forEach(function(k){picks[k].x.value='';picks[k].show();});},
      say:function(){
        if(!on)return '';
        var n=v('n'),m=noMonth?'':v('m'),w=opt.want===false?'':v('w'),out=[];
        if(n&&m)out.push(T('We are {n}, thinking of {m}.',{n:n,m:m}));else if(n)out.push(T('We are {n}.',{n:n}));else if(m)out.push(T('We are thinking of {m}.',{m:m}));
        if(w)out.push(T('Most of all, we want {w}.',{w:w}));
        return out.join(' ');
      }};
  }
  /* the country code we can guess from the clock, never from an address; shown in the field, so it can be changed */
  var CODE={Madrid:34,Canary:34,Ceuta:34,Lisbon:351,London:44,Dublin:353,Paris:33,Brussels:32,Amsterdam:31,Luxembourg:352,Berlin:49,Zurich:41,Vienna:43,Rome:39,Copenhagen:45,Stockholm:46,Oslo:47,Helsinki:358,Warsaw:48,Prague:420,Budapest:36,Athens:30,Bucharest:40,Dar_es_Salaam:255,Nairobi:254,Kampala:256,Kigali:250,Johannesburg:27,Lagos:234,Accra:233,Casablanca:212,Mexico_City:52,Monterrey:52,Bogota:57,Lima:51,Santiago:56,Buenos_Aires:54,Montevideo:598,Sao_Paulo:55,New_York:1,Chicago:1,Denver:1,Phoenix:1,Los_Angeles:1,Toronto:1,Vancouver:1,Dubai:971,Kolkata:91,Calcutta:91,Singapore:65,Tokyo:81,Sydney:61,Melbourne:61,Brisbane:61,Perth:61,Auckland:64},code='';
  try{code=CODE[Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop()]||'';}catch(e){}
  function phone(v){
    v=(v||'').trim();var d=v.replace(/\D/g,'');
    if(!v||v.indexOf('@')>-1||/^(\+|00)/.test(v)||!code||d.length<8)return v;
    return '+'+code+' '+(code===39?v:v.replace(/^0/,''));
  }
  window.EnkiamaLetter={sentence:sentence,phone:phone};
  var KEY='enkiama.talk',box,form,last,say,context=null,ask=null,kept={};
  try{kept=JSON.parse(sessionStorage.getItem(KEY)||'{}')||{};}catch(e){}
  function $(q){return box.querySelector(q);}
  var ASK={
    get whatsapp(){return [code?T('WhatsApp number'):T('WhatsApp number, with country code'),'tel','tel',code?'':'+34 600 000 000'];},
    get email(){return [T('Email address'),'email','email',T('you@example.com')];},
    get call(){return [code?T('Phone number'):T('Phone number, with country code'),'tel','tel',code?'':'+34 600 000 000'];}
  };
  function build(){
    box=document.createElement('dialog');
    box.className='tk';box.setAttribute('aria-labelledby','tkTitle');
    box.innerHTML='<div class="tk-sheet">'+
      '<header class="tk-top"><h2 id="tkTitle" tabindex="-1">'+T('Write to Enkiama Expeditions')+'</h2><button type="button" class="tk-x">'+T('Close')+'</button></header>'+
      '<form class="tk-form" novalidate>'+
        '<p class="tk-dear">'+T('Dear Enkiama,')+'</p><p class="tk-who">'+T('We read every letter ourselves, and answer.')+'</p>'+
        '<textarea id="tkMsg" rows="2" maxlength="4000" aria-label="'+T('Your letter')+'"></textarea>'+
        '<p class="tk-help" hidden><button type="button">'+T('Start it for me, from what I have been reading')+'</button></p>'+
        '<p class="tk-with" hidden><span></span><button type="button">'+T('Leave it out')+'</button></p>'+
        '<fieldset class="tk-how"><legend>'+T('How should we answer you?')+'</legend><div>'+
          '<label><input type="radio" name="tkHow" value="whatsapp" checked><span>WhatsApp</span></label>'+
          '<label><input type="radio" name="tkHow" value="email"><span>'+T('Email')+'</span></label>'+
          '<label><input type="radio" name="tkHow" value="call"><span>'+T('Phone call')+'</span></label></div></fieldset>'+
        '<div class="tk-two"><p><label for="tkTo"></label><input id="tkTo" maxlength="200" enterkeyhint="next" aria-describedby="tkErr"></p>'+
        '<p><label for="tkName">'+T('Your name')+'</label><input id="tkName" type="text" maxlength="120" autocomplete="name" autocapitalize="words" enterkeyhint="send"></p></div>'+
        '<p class="tk-err" id="tkErr" role="alert"></p>'+
        '<button type="submit" class="tk-send">'+T('Send the letter')+'</button>'+
        '<p class="tk-small">'+T('We use this only to answer you.')+' <a href="privacy.html">'+T('Privacy')+'</a></p>'+
      '</form>'+
      '<div class="tk-done" hidden><h2 tabindex="-1"></h2><p></p><button type="button" class="tk-send">'+T('Back to the page')+'</button></div>'+
      '<p class="tk-now">'+T('Already travelling with us?')+' <a href="begin.html" data-wa data-wa-text="'+T('Hello, I am travelling with Enkiama now and I need you.')+'">'+T('Open WhatsApp')+'</a></p>'+
    '</div>';
    document.body.appendChild(box);form=$('.tk-form');dress($('.tk-form .tk-send'),'write');
    $('.tk-help button').addEventListener('click',function(){var t=$('#tkMsg');t.value=bare(trail()).text+' ';$('.tk-help').hidden=true;if(way.m)say.guess('m',way.m);grow();keep();t.focus();t.setSelectionRange(t.value.length,t.value.length);});
    $('#tkMsg').value=kept.msg||'';$('#tkTo').value=kept.to||'';$('#tkName').value=kept.name||'';
    if(kept.how) form.elements.tkHow.value=kept.how;
    say=sentence($('#tkMsg'));how();
    form.addEventListener('input',function(e){
      if(e.target.name==='tkHow'){$('#tkTo').value='';how();}
      if(e.target.id==='tkMsg') grow();
      $('#tkErr').textContent='';$('#tkTo').removeAttribute('aria-invalid');$('#tkMsg').removeAttribute('aria-invalid');keep();
    });
    form.addEventListener('submit',send);
    $('.tk-x').addEventListener('click',shut);
    $('.tk-done button').addEventListener('click',shut);
    $('.tk-with button').addEventListener('click',function(){context=null;$('.tk-with').hidden=true;$('#tkMsg').focus();});
    box.addEventListener('click',function(e){if(e.target===box) shut();});
    box.addEventListener('close',function(){document.documentElement.classList.remove('tk-open');if(last&&last.isConnected) last.focus();});
  }
  function keep(){try{sessionStorage.setItem(KEY,JSON.stringify({msg:$('#tkMsg').value,to:$('#tkTo').value,name:$('#tkName').value,how:form.elements.tkHow.value,open:kept.open}));}catch(e){}}
  function how(){
    var a=ASK[form.elements.tkHow.value],i=$('#tkTo');
    $('label[for=tkTo]').textContent=a[0];i.type=a[1];i.autocomplete=a[2];i.placeholder=a[3];
    i.inputMode=a[1];i.autocapitalize='off';
    if(!i.value&&a[1]==='tel'&&code) i.value='+'+code+' ';
  }
  function grow(){var t=$('#tkMsg');t.style.minHeight='0';t.style.height='auto';t.style.height=t.scrollHeight+'px';t.style.minHeight='';}
  /* a topic that stops halfway is finished by the sentence: "… We are", "… in", "We are thinking of" */
  function bare(t){
    t=(t||'').trim();
    var full=t,x=t.replace(/\s*(We are thinking of|Estamos pensando en|We are|Somos)$/,'').replace(/\s(in|en)$/,'.').trim();
    return {text:x,open:x!==full||/^(We are thinking of|Estamos pensando en) Tanzania\.$/.test(full)||!full};
  }
  function shut(){
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){box.close();return;}
    box.classList.add('out');setTimeout(function(){box.classList.remove('out');box.close();},260);
  }
  /* a journey drawn in this visit travels with the letter, and can be left out */
  function drawn(){
    var d=null;
    try{d=JSON.parse(sessionStorage.getItem('enkiama.journey.draft')||'null');}catch(e){}
    if(!d||!Array.isArray(d.route)||d.route.length<2) return null;
    return {label:T('The journey you drew goes with it: {a} to {b}, {n} places.',{a:d.route[0],b:d.route[d.route.length-1],n:d.route.length}),
      text:'Journey they drew: '+d.route.join(', ')+(d.message?'\n'+d.message:'')};
  }
  function open(topic,from){
    if(!box) build();
    last=from||document.activeElement;
    ask=from&&from.getAttribute&&from.getAttribute('data-talk-program')?{program:from.getAttribute('data-talk-program'),journey_id:from.getAttribute('data-talk-journey')||null}:null;
    $('#tkMsg').maxLength=ask?2000:4000;
    var menu=document.getElementById('ehOverlay');
    if(menu&&menu.classList.contains('open')){var c=document.getElementById('ehClose');if(c) c.click();last=document.getElementById('ehTrigger');}
    form.hidden=false;$('.tk-top').hidden=false;$('.tk-now').hidden=false;$('.tk-done').hidden=true;$('#tkErr').textContent='';
    var now=$('#tkMsg').value.trim(),own=trail(),b=bare(topic);
    if(!now) $('#tkMsg').value=b.text?b.text+' ':'';
    /* a question is a question: only a journey is asked who and when */
    var journey=now?kept.open!==false:b.open||!!ask;
    kept.open=journey;say.show(journey,!MONTHS.some(function(m){return $('#tkMsg').value.toLowerCase().indexOf(month(m).toLowerCase())>-1;}));
    $('#tkMsg').placeholder=journey?T('Anything else? A birthday, a fear of small planes, someone who does not eat meat.'):T('Write it as you would say it.');
    $('.tk-help').hidden=!(own&&!$('#tkMsg').value.trim());
    context=drawn();
    $('.tk-with').hidden=!context;if(context) $('.tk-with span').textContent=context.label;
    if(window.Enkiama&&window.Enkiama.honeypot) window.Enkiama.honeypot(form);
    document.documentElement.classList.add('tk-open');
    box.showModal();grow();
    /* on phones the keyboard would cover the panel, so start at the title */
    var f=matchMedia('(pointer:coarse)').matches?$('#tkTitle'):$('#tkMsg');f.focus();
    if(f.setSelectionRange) f.setSelectionRange(f.value.length,f.value.length);
  }
  function wrong(el,text){$('#tkErr').textContent=text;el.setAttribute('aria-invalid','true');el.focus();}
  function send(e){
    e.preventDefault();
    var msg=[say.say(),$('#tkMsg').value.trim()].filter(Boolean).join('\n'),to=$('#tkTo').value.trim(),name=$('#tkName').value.trim(),by=form.elements.tkHow.value,b=$('.tk-form .tk-send');
    if(!msg) return wrong($('#tkMsg'),T('Choose a word or two, or write a line, so we know how to answer.'));
    if(by==='email'){if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to)) return wrong($('#tkTo'),T('Check the email address. It should look like you@example.com.'));}
    else if($('#tkTo').value=to=phone(to),!/^(\+|00)/.test(to)||to.replace(/\D/g,'').length<8) return wrong($('#tkTo'),T('Start with your country code, for example +34, then the full number.'));
    if(window.Enkiama&&window.Enkiama.isBot&&window.Enkiama.isBot(form)) return done(name,by,to);
    var word={whatsapp:'WhatsApp',email:'email',call:'phone call'}[by],page=document.title.split(/\s[\u2014|\u00b7]\s/)[0].trim();
    var row={name:name||null,contact:to,message:msg+'\n\nAnswer by: '+word,composed_journey:[context&&context.text,'Written from: '+page].filter(Boolean).join('\n\n'),source_page:'begin'};
    var table='enquiries';
    if(ask){table='journey_interest';row={program:ask.program,journey_id:ask.journey_id,name:row.name,contact:to,words:[row.message,context&&context.text].filter(Boolean).join('\n\n').slice(0,3000)};}
    b.disabled=true;b.textContent=T('Sending\u2026');$('#tkErr').textContent='';
    Promise.resolve().then(function(){return window.Enkiama.insert(table,row);}).then(function(r){
      if(!r.ok) throw new Error('not saved');
      $('#tkMsg').value='';say.clear();keep();done(name,by,to);
    }).catch(function(){
      /* nothing was saved: say so, keep the words, offer the other road */
      var err=$('#tkErr'),a=document.createElement('a');
      err.textContent=T('Your letter did not reach us, and it is still here. Try again, or ');
      a.href='begin.html';a.setAttribute('data-wa','');a.setAttribute('data-wa-text',T('Hello Enkiama.')+'\n\n'+msg+(context?'\n\n'+context.text:'')+(name?'\n\n'+name:''));a.textContent=T('send it on WhatsApp');
      err.appendChild(a);err.appendChild(document.createTextNode('.'));
    }).then(function(){b.disabled=false;b.textContent=T('Send the letter');dress(b,'write');});
  }
  function done(name,by,to){
    form.hidden=true;$('.tk-top').hidden=true;$('.tk-now').hidden=true;$('.tk-done').hidden=false;
    $('.tk-done h2').textContent=T('Asante{n}. Your letter has arrived.',{n:name?', '+name:''});
    $('.tk-done p').textContent=T({whatsapp:'We will answer on WhatsApp, at {to}.',email:'We will answer by email, at {to}.',call:'We will call you on {to}.'}[by],{to:to});
    $('.tk-done h2').focus();
  }
  /* what this visitor has been reading, kept in this tab only and never sent unless they put it in the letter */
  var PLACE={kilimanjaro:'Kilimanjaro','great-rift':'the Great Rift',serengeti:'the Serengeti',ngorongoro:'Ngorongoro',tarangire:'Tarangire',manyara:'Lake Manyara',ruaha:'Ruaha',nyerere:'Nyerere',mahale:'Mahale',zanzibar:'Zanzibar',stonetown:'Stone Town'};
  var TK='enkiama.trail',way={p:[],m:''};
  try{way=JSON.parse(sessionStorage.getItem(TK)||'null')||way;}catch(e){}
  function mark(){try{sessionStorage.setItem(TK,JSON.stringify(way));}catch(e){}}
  var here=PLACE[(location.pathname.split('/').pop()||'').replace('.html','')];
  if(here){way.p=way.p.filter(function(x){return x!==here;}).concat(here).slice(-4);mark();}
  document.addEventListener('change',function(e){
    var t=e.target;if(!t.closest||!t.closest('.sm--herds,.sm--pools'))return;
    var m=/^[A-Z][a-z]+/.exec(t.getAttribute('aria-valuetext')||'');if(m){way.m=m[0];mark();}
  });
  function trail(){
    if(!way.p.length)return '';
    var l=way.p.map(function(x){return T(x);}),z=l.pop();
    return T('We have been reading about {p}{m}. We are ',{p:(l.length?l.join(', ')+T(' and '):'')+z,m:way.m?T(', and thinking of {m}',{m:month(way.m)}):''});
  }
  /* the envelope, and the road */
  var ENV='<svg viewBox="0 0 44 31"><path class="e-in" d="M1 1H43V30H1Z"/><g class="e-letter"><path d="M5 3H39V28H5Z"/><path class="e-ink" d="M10 9H34M10 13H30M10 17H33"/></g><path class="e-front" d="M1 1L22 18L43 1V30H1Z"/><path class="e-fold" d="M1 30L17 14M43 30L27 14"/><path class="e-flap" d="M1 1H43L22 19Z"/><circle class="e-seal" cx="22" cy="16" r="4.2"/></svg>';
  var ROAD='<svg viewBox="0 0 44 31"><path class="r-way" d="M2 24C10 24 10 8 20 9S30 24 42 6"/><circle class="r-me" r="4"/></svg>';
  function dress(b,kind){
    if(!b||b.querySelector('.go-ic'))return;
    var i=document.createElement('span');i.className='go-ic';i.setAttribute('aria-hidden','true');i.innerHTML=kind==='write'?ENV:ROAD;b.appendChild(i);
  }
  function each(q,f){[].forEach.call(document.querySelectorAll(q),f);}
  each('.hs-btn,.sm-ask,.gz-send,.fr-ask a,.kr-go,.end-go,.tj-button[data-talk]',function(b){dress(b,b.hasAttribute('data-talk')?'write':'go');});
  each('#lfSend,#scSend,#bSend',function(b){dress(b,'write');});
  each('.hk-go,.yr-draw,.mn-begin',function(b){dress(b,'go');});
  /* when a planner has answered, the answer can be sent as it stands */
  each('[id$="Result"]',function(box){
    if(!here&&!/ar$/.test(box.id.slice(0,2)))return;
    var rest=box.innerHTML;
    new MutationObserver(function(){
      if(box.querySelector('.ans-send')||box.innerHTML===rest)return;
      var h=box.querySelector('h3');if(!h)return;
      var said=h.textContent.trim(),host=box.closest('section'),picked=[].map.call(host.querySelectorAll('button.active,button.is-active,button[aria-pressed=true]'),function(b){return b.textContent.trim();}).filter(function(t,i,a){return a.indexOf(t)===i;}).slice(0,5);
      if(!picked.length)return;
      var a=document.createElement('a');a.href='begin.html';a.className='sm-ask ans-send';a.setAttribute('data-talk','');a.textContent=T('Send us this answer');
      a.setAttribute('data-talk-topic','About '+(here||'Arusha')+'. We chose: '+picked.join(', ')+'. Your page answered: \u201c'+said+'\u201d We are');
      var p=document.createElement('p');p.style.margin='0';p.appendChild(a);box.appendChild(p);dress(a,'write');
    }).observe(box,{childList:true,subtree:true});
  });
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('[data-talk],[data-wa]');
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey) return;
    e.preventDefault();
    if(a.hasAttribute('data-wa')) wa(a.getAttribute('data-wa-text'));
    else open(a.getAttribute('data-talk-topic'),a);
  });
  /* always one tap away: beside the menu on every page with the shared header */
  var trig=document.querySelector('#ehBar #ehTrigger');
  if(trig){
    var t=document.createElement('button');t.type='button';t.className='eh-talk';t.setAttribute('data-talk','');t.innerHTML='<span>'+T('Write to us')+'</span>';
    var ic=document.createElement('span');ic.className='go-ic';ic.setAttribute('aria-hidden','true');ic.innerHTML=ENV;t.insertBefore(ic,t.firstChild);
    trig.parentNode.insertBefore(t,trig);trig.parentNode.classList.add('has-talk');
    /* the same page in the other language */
    var twin=document.querySelector('.mn-rest .lang');
    if(twin){var g=twin.cloneNode(true);g.className='eh-lang';trig.parentNode.insertBefore(g,t);}
  }
  /* the desk: in the menu and the footer, never in the header, and only on a device where Baraka has signed in. The sign-in itself guards the page, not this link */
  if(window.EnkiamaDesk)[['.mn-rest','eh-desk'],['.ef-end>span:last-child','ef-desk']].forEach(function(at){
    var row=document.querySelector(at[0]),dk;if(!row)return;
    dk=document.createElement('a');dk.className=at[1];dk.href='/admin.html';dk.textContent=T('Your desk');var lg=row.querySelector('.lang');lg.parentNode.insertBefore(dk,lg);
  });
  window.EnkiamaTalk={open:open,whatsapp:wa};
})();
