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
  var KEY='enkiama.talk',box,form,last,look,context=null,ask=null,kept={};
  try{kept=JSON.parse(sessionStorage.getItem(KEY)||'{}')||{};}catch(e){}
  function $(q){return box.querySelector(q);}
  var ASK={
    get whatsapp(){return [T('WhatsApp number, with country code'),'tel','tel','+34 600 000 000'];},
    get email(){return [T('Email address'),'email','email',T('you@example.com')];},
    get call(){return [T('Phone number, with country code'),'tel','tel','+34 600 000 000'];}
  };
  function build(){
    box=document.createElement('dialog');
    box.className='tk';box.setAttribute('aria-labelledby','tkTitle');
    box.innerHTML='<div class="tk-sheet">'+
      '<header class="tk-top"><h2 id="tkTitle" tabindex="-1">'+T('Write to Enkiama Expeditions')+'</h2><button type="button" class="tk-x">'+T('Close')+'</button></header>'+
      '<form class="tk-form" novalidate>'+
        '<label class="tk-dear" for="tkMsg">'+T('Dear Enkiama,')+'</label><p class="tk-who">'+T('Baraka, who founded Enkiama, reads every letter himself.')+'</p>'+
        '<textarea id="tkMsg" rows="4" maxlength="4000" placeholder="'+T('Who is coming, roughly when, and what you hope to see.')+'"></textarea>'+
        '<p class="tk-help" hidden><button type="button">'+T('Start it for me, from what I have been reading')+'</button></p>'+
        '<p class="tk-with" hidden><span></span><button type="button">'+T('Leave it out')+'</button></p>'+
        '<fieldset class="tk-how"><legend>'+T('How should we answer you?')+'</legend><div>'+
          '<label><input type="radio" name="tkHow" value="whatsapp" checked><span>WhatsApp</span></label>'+
          '<label><input type="radio" name="tkHow" value="email"><span>'+T('Email')+'</span></label>'+
          '<label><input type="radio" name="tkHow" value="call"><span>'+T('Phone call')+'</span></label></div></fieldset>'+
        '<div class="tk-two"><p><label for="tkTo"></label><input id="tkTo" maxlength="200" aria-describedby="tkErr"></p>'+
        '<p><label for="tkName">'+T('Your name')+'</label><input id="tkName" type="text" maxlength="120" autocomplete="name"></p></div>'+
        '<p class="tk-err" id="tkErr" role="alert"></p>'+
        '<button type="submit" class="tk-send">'+T('Send the letter')+'</button>'+
        '<p class="tk-small">'+T('We use this only to answer you.')+' <a href="privacy.html">'+T('Privacy')+'</a></p>'+
      '</form>'+
      '<div class="tk-done" hidden><h2 tabindex="-1"></h2><p></p><button type="button" class="tk-send">'+T('Back to the page')+'</button></div>'+
      '<p class="tk-now">'+T('Already travelling with us?')+' <a href="begin.html" data-wa data-wa-text="'+T('Hello, I am travelling with Enkiama now and I need you.')+'">'+T('Open WhatsApp')+'</a></p>'+
    '</div>';
    document.body.appendChild(box);form=$('.tk-form');dress($('.tk-form .tk-send'),'write');
    $('.tk-help button').addEventListener('click',function(){var t=$('#tkMsg');t.value=trail();$('.tk-help').hidden=true;keep();t.focus();t.setSelectionRange(t.value.length,t.value.length);});
    $('#tkMsg').value=kept.msg||'';$('#tkTo').value=kept.to||'';$('#tkName').value=kept.name||'';
    if(kept.how) form.elements.tkHow.value=kept.how;
    look=hand($('#tkMsg'),lines().slice(0,2));
    how();
    form.addEventListener('input',function(e){
      if(e.target.name==='tkHow'){how();$('#tkTo').value='';}
      $('#tkErr').textContent='';$('#tkTo').removeAttribute('aria-invalid');$('#tkMsg').removeAttribute('aria-invalid');keep();
    });
    form.addEventListener('submit',send);
    $('.tk-x').addEventListener('click',shut);
    $('.tk-done button').addEventListener('click',shut);
    $('.tk-with button').addEventListener('click',function(){context=null;$('.tk-with').hidden=true;$('#tkMsg').focus();});
    box.addEventListener('click',function(e){if(e.target===box) shut();});
    box.addEventListener('close',function(){document.documentElement.classList.remove('tk-open');if(last&&last.isConnected) last.focus();});
  }
  function keep(){try{sessionStorage.setItem(KEY,JSON.stringify({msg:$('#tkMsg').value,to:$('#tkTo').value,name:$('#tkName').value,how:form.elements.tkHow.value}));}catch(e){}}
  function how(){
    var a=ASK[form.elements.tkHow.value],i=$('#tkTo');
    $('label[for=tkTo]').textContent=a[0];i.type=a[1];i.autocomplete=a[2];i.placeholder=a[3];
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
    if(topic&&!$('#tkMsg').value.trim()) $('#tkMsg').value=topic+' ';
    var now=$('#tkMsg').value.trim(),own=trail();$('.tk-help').hidden=!(own&&(!now||topic&&now===topic.trim()&&!/\d{4}:/.test(topic)));
    look();if(!$('.tk-help').hidden)$('.st-line').hidden=true;
    context=drawn();
    $('.tk-with').hidden=!context;if(context) $('.tk-with span').textContent=context.label;
    if(window.Enkiama&&window.Enkiama.honeypot) window.Enkiama.honeypot(form);
    document.documentElement.classList.add('tk-open');
    box.showModal();
    /* on phones the keyboard would cover the panel, so start at the title */
    var f=matchMedia('(pointer:coarse)').matches?$('#tkTitle'):$('#tkMsg');f.focus();
    if(f.setSelectionRange) f.setSelectionRange(f.value.length,f.value.length);
  }
  function wrong(el,text){$('#tkErr').textContent=text;el.setAttribute('aria-invalid','true');el.focus();}
  function send(e){
    e.preventDefault();
    var msg=$('#tkMsg').value.trim(),to=$('#tkTo').value.trim(),name=$('#tkName').value.trim(),by=form.elements.tkHow.value,b=$('.tk-form .tk-send');
    if(!msg) return wrong($('#tkMsg'),T('Write a line or two first, so we know how to answer.'));
    if(by==='email'){if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to)) return wrong($('#tkTo'),T('Check the email address. It should look like you@example.com.'));}
    else if(!/^(\+|00)/.test(to)||to.replace(/\D/g,'').length<8) return wrong($('#tkTo'),T('Start with your country code, for example +34, then the full number.'));
    if(window.Enkiama&&window.Enkiama.isBot&&window.Enkiama.isBot(form)) return done(name,by,to);
    var word={whatsapp:'WhatsApp',email:'email',call:'phone call'}[by],page=document.title.split(/\s[\u2014|\u00b7]\s/)[0].trim();
    var row={name:name||null,contact:to,message:msg+'\n\nAnswer by: '+word,composed_journey:[context&&context.text,'Written from: '+page].filter(Boolean).join('\n\n'),source_page:'begin'};
    var table='enquiries';
    if(ask){table='journey_interest';row={program:ask.program,journey_id:ask.journey_id,name:row.name,contact:to,words:[row.message,context&&context.text].filter(Boolean).join('\n\n').slice(0,3000)};}
    b.disabled=true;b.textContent=T('Sending\u2026');$('#tkErr').textContent='';
    Promise.resolve().then(function(){return window.Enkiama.insert(table,row);}).then(function(r){
      if(!r.ok) throw new Error('not saved');
      $('#tkMsg').value='';keep();done(name,by,to);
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
  function MONTH(m){
    if(document.documentElement.lang!=='es') return m;
    return new Date(m+' 1, 2027').toLocaleDateString('es',{month:'long'});
  }
  function trail(){
    if(!way.p.length)return '';
    var l=way.p.map(function(x){return T(x);}),z=l.pop();
    return T('We have been reading about {p}{m}. We are ',{p:(l.length?l.join(', ')+T(' and '):'')+z,m:way.m?T(', and thinking of {m}',{m:MONTH(way.m)}):''});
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
  /* the first line is the hard one: a few to begin with, gone as soon as there are words */
  function hand(area,L){
    if(!area||area.nextElementSibling&&area.nextElementSibling.className==='st-line')return;
    var p=document.createElement('div');p.className='st-line';p.setAttribute('role','group');p.setAttribute('aria-label',T('Some first lines'));
    L.forEach(function(t){var b=document.createElement('button');b.type='button';b.textContent=t;b.addEventListener('click',function(){area.value=t.replace(/\u2026$/,'')+' ';area.dispatchEvent(new Event('input',{bubbles:true}));area.focus();area.setSelectionRange(area.value.length,area.value.length);});p.appendChild(b);});
    function look(){p.hidden=!!area.value.trim();}
    p.hidden=false;area.insertAdjacentElement('afterend',p);area.addEventListener('input',look);look();return look;
  }
  function lines(){return [T('There are two of us, and we have never been\u2026'),T('It is for a birthday that ends in zero\u2026'),T('My family does not all walk at the same speed\u2026')];}
  hand(document.getElementById('lfMsg'),lines());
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
