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
    /* how they like to sleep says more than a figure, and nobody has to write one */
    var BED=[['simple',T('something simple and clean')],['comfort',T('comfort, nothing showy')],['special',T('somewhere special')],['best',T('the best there is')],['mix',T('a mix of these')]];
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
    var p1=mark(),p2=mark(),p3=mark(),p4=mark(),d;
    /* an open question already ends with its own mark */
    function marks(){function open(k){return picks[k]&&!picks[k].x.value;}var m=noMonth?'n':'m';p1.textContent=open('n')?'':',';p2.textContent=open(m)?'':'.';p3.textContent=open('w')?'':'.';p4.textContent=open('s')?'':'.';if(d)d.hidden=opt.want!==false&&open('w');}
    var a=part('',T('We are '),pick('n',T('how many?'),T('How many of you'),WHO)),b=part('',p1,T(' thinking of '),pick('m',T('which month?'),T('Which month'),WHEN)),c=part('',' '+T('Most of all, we want '),pick('w',T('what?'),T('What you want most'),WHAT),p3);
    d=part('',' '+T('At night, we would like '),pick('s',T('what kind of bed?'),T('How you like to sleep'),BED),p4);
    el.append(a,b,p2,c,d);marks();if(opt.want===false)c.hidden=true;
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
        if(!d.hidden&&v('s'))out.push(T('At night, we would like {s}.',{s:v('s')}));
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
  /* ── how to reach you: an email always; then WhatsApp, or a private page here for those who prefer it. We do not call. ── */
  var KNOWN=['gmail.com','hotmail.com','hotmail.es','outlook.com','outlook.es','yahoo.com','yahoo.es','icloud.com','live.com','googlemail.com','protonmail.com'],
    THROWN=/@(mailinator|guerrillamail|10minutemail|temp-mail|tempmail|yopmail|trashmail|sharklasers|getnada|dispostable|example|test)\./i;
  function far(a,b){var i,j,p,c,row=[];for(j=0;j<=b.length;j++)row[j]=j;for(i=1;i<=a.length;i++){p=row[0];row[0]=i;for(j=1;j<=b.length;j++){c=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=c;}}return row[b.length];}
  function meant(v){var at=v.lastIndexOf('@'),d=v.slice(at+1).toLowerCase(),b=null;if(KNOWN.indexOf(d)>-1||/^(mail|ymail|gmx|me|mac)\.com$/.test(d))return '';KNOWN.forEach(function(k){if(!b&&far(d,k)<=2&&d[0]===k[0])b=k;});return b?v.slice(0,at+1)+b:'';}
  function mailOk(v){return /^[a-z0-9._%+'-]+@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$/i.test(v)&&v.indexOf('..')<0&&v.length<=200&&!THROWN.test(v);}
  /* asked once: a domain that looks like a slip of the finger */
  function mail(el){
    var sure='';el.type='email';el.required=true;el.inputMode='email';el.autocomplete='email';el.autocapitalize='off';el.spellcheck=false;el.placeholder=T('you@example.com');
    return function(){
      var v=el.value=el.value.trim(),m;
      if(!v)return {el:el,text:T('We need your email address. Without it we cannot answer you.')};
      if(!mailOk(v))return {el:el,text:T('Check the email address. It should look like you@example.com.')};
      if((m=meant(v))&&sure!==v){sure=v;return {el:el,text:T('Is this right? Perhaps you meant {m}.',{m:m}),fix:m,fixText:T('Yes, use that one')};}
      return null;
    };
  }
  function reach(el,after,opt){
    opt=opt||{};
    var mailCheck=mail(el),id=opt.id||'tk',box=document.createElement('div');box.className='rc';
    box.innerHTML='<fieldset class="tk-how"><legend>'+T('Where would you like our answer?')+'</legend><div>'+[['email',T('Email')],['whatsapp','WhatsApp'],['message',T('Enkiama messages')]].map(function(h,i){return '<label><input type="radio" name="'+id+'How" value="'+h[0]+'"'+(i?'':' checked')+'><span>'+h[1]+'</span></label>';}).join('')+'</div></fieldset>'+
      '<p class="rc-num" hidden><label for="'+id+'Phone"></label><input id="'+id+'Phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="26"></p><p class="rc-why" hidden>'+T('We answer on a private page, here on enkiama.com. You get its link when you confirm your email, and an email when there is an answer.')+'</p>';
    var key='';try{key=[].map.call(crypto.getRandomValues(new Uint8Array(16)),function(n){return ('0'+n.toString(16)).slice(-2);}).join('');}catch(e){}
    after.insertAdjacentElement('afterend',box);
    var num=box.querySelector('.rc-num'),tel=num.querySelector('input');
    function by(){return box.querySelector('input:checked').value;}
    function look(){
      var h=by();num.hidden=h!=='whatsapp';box.querySelector('.rc-why').hidden=h!=='message';
      num.querySelector('label').textContent=code?T('WhatsApp number'):T('WhatsApp number, with country code');
      tel.placeholder=code?'':'+34 600 000 000';if(!num.hidden&&!tel.value&&code)tel.value='+'+code+' ';
    }
    box.addEventListener('change',look);look();
    return {el:box,by:by,look:look,tel:tel,
      set:function(h,n){var i=box.querySelector('input[value="'+h+'"]');if(i)i.checked=true;if(n)tel.value=n;look();},
      check:function(){
        var bad=mailCheck();if(bad)return bad;
        if(by()!=='whatsapp')return null;
        tel.value=phone(tel.value);
        return /^\+[0-9][0-9 ().-]{6,24}$/.test(tel.value)&&tel.value.replace(/\D/g,'').length>=8?null:{el:tel,text:T('Start with your country code, for example +34, then the full number.')};
      },
      value:function(){var h=by();return {contact:el.value.trim(),answer_by:h,phone:h==='whatsapp'?tel.value.trim():null,room:h==='message'?key:null};},
      /* a letter is real when the owner of the address says so */
      told:function(){return T('We have sent an email to {to}. Open it and confirm that the letter is yours. Then we read it and answer, usually within a day.',{to:el.value.trim()})+' '+T('Not there after a few minutes? Look in the spam folder, or check the address and write again.');},
      say:function(){var h=by();return h==='email'?T('By email, to {to}',{to:el.value.trim()}):h==='whatsapp'?T('On WhatsApp, {to}',{to:tel.value.trim()}):T('On your private page with Enkiama');}};
  }
  /* what is wrong, said beside the place, with the repair one tap away */
  function tell(box,bad,quiet){
    box.textContent=bad?bad.text:'';if(!bad)return;
    bad.el.setAttribute('aria-invalid','true');bad.el.addEventListener('input',function f(){bad.el.removeAttribute('aria-invalid');box.textContent='';bad.el.removeEventListener('input',f);});
    if(bad.fix){var b=document.createElement('button');b.type='button';b.className='rc-fix';b.textContent=bad.fixText;b.addEventListener('click',function(){bad.el.value=bad.fix;bad.el.removeAttribute('aria-invalid');box.textContent='';});box.append(' ',b);}
    if(!quiet)bad.el.focus();
  }
  function step(n,text){var p=document.createElement('p');p.className='rc-step';p.innerHTML='<b></b> <span></span>';p.firstChild.textContent=T('Step {n} of 2.',{n:n});p.lastChild.textContent=text;return p;}
  /* the second step: the letter as we will receive it. Only the button here sends anything. */
  function review(form,o){
    var v=document.createElement('div'),h=document.createElement('h3'),q=document.createElement('blockquote'),d=document.createElement('dl'),err=document.createElement('p'),go=document.createElement('button'),back=document.createElement('button');
    v.className='rc-read';h.tabIndex=-1;h.textContent=T('Read it once more.');err.className='tk-err';err.setAttribute('role','alert');q.textContent=o.letter;
    o.rows.forEach(function(x){if(!x[1])return;var a=document.createElement('dt'),b=document.createElement('dd');a.textContent=x[0];b.textContent=x[1];d.append(a,b);});
    go.type=back.type='button';go.className='tk-send rc-go';go.textContent=T('Send it to Enkiama');back.className='rc-back';back.textContent=T('Change something');
    v.append(step(2,T('Nothing has been sent yet.')),h,q,d,err,go,back);form.hidden=true;form.insertAdjacentElement('afterend',v);dress(go,'write');
    function close(){v.remove();form.hidden=false;}
    back.addEventListener('click',function(){close();if(o.back)o.back();});
    go.addEventListener('click',function(){
      go.disabled=back.disabled=true;go.firstChild.textContent=T('Sending\u2026');err.textContent='';
      Promise.resolve().then(o.send).then(function(r){if(!r||!r.ok)throw new Error('not saved');close();form.hidden=true;o.done();}).catch(function(){
        go.disabled=back.disabled=false;go.firstChild.textContent=T('Try again');err.textContent=T('Your letter did not reach us, and it is still here. Try again, or ');
        var a=document.createElement('a');a.href='begin.html';a.setAttribute('data-wa','');a.setAttribute('data-wa-text',o.letter+'\n\n'+o.rows.map(function(x){return x[1]?x[0]+': '+x[1]:'';}).filter(Boolean).join('\n'));a.textContent=T('send it on WhatsApp');err.append(a,'.');
      });
    });
    h.focus({preventScroll:true});var top=v.getBoundingClientRect().top;if(top<90||top>innerHeight*.6)v.scrollIntoView({block:'start'});
    return {close:close};
  }
  window.EnkiamaLetter={sentence:sentence,phone:phone,mail:mail,reach:reach,tell:tell,step:step,review:review};
  var KEY='enkiama.talk',box,form,last,say,way2,open2,context=null,ask=null,kept={};
  try{kept=JSON.parse(sessionStorage.getItem(KEY)||'{}')||{};}catch(e){}
  function $(q){return box.querySelector(q);}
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
        '<div class="tk-two"><p><label for="tkMail">'+T('Your email')+'</label><input id="tkMail" maxlength="200" enterkeyhint="next" aria-describedby="tkErr"></p>'+
        '<p><label for="tkName">'+T('Your name')+'</label><input id="tkName" type="text" maxlength="120" autocomplete="name" autocapitalize="words" enterkeyhint="done"></p></div>'+
        '<p class="tk-err" id="tkErr" role="alert"></p>'+
        '<button type="submit" class="tk-send">'+T('Check the letter')+'</button>'+
        '<p class="tk-small">'+T('We use this only to answer you.')+' <a href="privacy.html">'+T('Privacy')+'</a></p>'+
      '</form>'+
      '<div class="tk-done" hidden><h2 tabindex="-1"></h2><p></p><button type="button" class="tk-send">'+T('Back to the page')+'</button></div>'+
      '<p class="tk-now">'+T('Already travelling with us?')+' <a href="begin.html" data-wa data-wa-text="'+T('Hello, I am travelling with Enkiama now and I need you.')+'">'+T('Open WhatsApp')+'</a></p>'+
    '</div>';
    document.body.appendChild(box);form=$('.tk-form');dress($('.tk-form .tk-send'),'go');form.insertBefore(step(1,T('You are writing. Nothing is sent yet.')),form.firstChild);
    $('.tk-help button').addEventListener('click',function(){var t=$('#tkMsg');t.value=bare(trail()).text+' ';$('.tk-help').hidden=true;if(way.m)say.guess('m',way.m);grow();keep();t.focus();t.setSelectionRange(t.value.length,t.value.length);});
    $('#tkMsg').value=kept.msg||'';$('#tkMail').value=kept.mail||'';$('#tkName').value=kept.name||'';
    say=sentence($('#tkMsg'));way2=reach($('#tkMail'),$('.tk-two'),{id:'tk'});way2.set(kept.how||'email',kept.phone);
    form.addEventListener('input',function(e){
      if(e.target.id==='tkMsg') grow();
      $('#tkErr').textContent='';$('#tkMsg').removeAttribute('aria-invalid');keep();
    });
    form.addEventListener('submit',send);
    $('.tk-x').addEventListener('click',shut);
    $('.tk-done button').addEventListener('click',shut);
    $('.tk-with button').addEventListener('click',function(){context=null;$('.tk-with').hidden=true;$('#tkMsg').focus();});
    box.addEventListener('click',function(e){if(e.target===box) shut();});
    box.addEventListener('close',function(){document.documentElement.classList.remove('tk-open');if(last&&last.isConnected) last.focus();});
  }
  function keep(){try{sessionStorage.setItem(KEY,JSON.stringify({msg:$('#tkMsg').value,mail:$('#tkMail').value,name:$('#tkName').value,how:way2.by(),phone:way2.tel.value,open:kept.open}));}catch(e){}}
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
  function open(topic,from){if(window.Enkiama&&window.Enkiama.step)window.Enkiama.step('opened');
    if(!box) build();
    last=from||document.activeElement;
    ask=from&&from.getAttribute&&from.getAttribute('data-talk-program')?{program:from.getAttribute('data-talk-program'),journey_id:from.getAttribute('data-talk-journey')||null}:null;
    $('#tkMsg').maxLength=ask?2000:4000;
    var menu=document.getElementById('ehOverlay');
    if(menu&&menu.classList.contains('open')){var c=document.getElementById('ehClose');if(c) c.click();last=document.getElementById('ehTrigger');}
    if(open2){open2.close();open2=null;}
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
  function send(e){
    e.preventDefault();
    var msg=[say.say(),$('#tkMsg').value.trim()].filter(Boolean).join('\n'),name=$('#tkName').value.trim();
    if(msg.length<10) return tell($('#tkErr'),{el:$('#tkMsg'),text:T('Choose a word or two, or write a line, so we know how to answer.')});
    var bad=way2.check();if(bad) return tell($('#tkErr'),bad);
    keep();
    if(window.Enkiama&&window.Enkiama.isBot&&window.Enkiama.isBot(form)) return done(name);
    var to=way2.value(),word={whatsapp:'WhatsApp',email:'email',message:'Enkiama messages'}[to.answer_by],page=document.title.split(/\s[\u2014|\u00b7]\s/)[0].trim(),table='enquiries';
    var row={name:name||null,contact:to.contact,phone:to.phone,answer_by:to.answer_by,room:to.room,message:msg+'\n\nAnswer by: '+word+(to.phone?', '+to.phone:''),composed_journey:[context&&context.text,'Written from: '+page].filter(Boolean).join('\n\n').slice(0,2000),source_page:'begin'};
    if(ask){table='journey_interest';row={program:ask.program,journey_id:ask.journey_id,name:row.name,contact:to.contact,phone:to.phone,answer_by:to.answer_by,room:to.room,words:[row.message,context&&context.text].filter(Boolean).join('\n\n').slice(0,3000)};}
    $('.tk-now').hidden=true;
    open2=review(form,{letter:msg,rows:[[T('With it'),context&&context.label],[T('From'),[name,to.contact].filter(Boolean).join(', ')],[T('We answer'),way2.say()]],
      send:function(){return window.Enkiama.insert(table,row).then(function(r){if(r&&r.ok&&window.Enkiama.step)window.Enkiama.step('wrote');return r;});},
      back:function(){open2=null;$('.tk-now').hidden=false;},
      done:function(){open2=null;$('#tkMsg').value='';say.clear();keep();done(name);}});
  }
  function done(name){
    form.hidden=true;$('.tk-top').hidden=true;$('.tk-now').hidden=true;$('.tk-done').hidden=false;
    $('.tk-done h2').textContent=T('One last step{n}: open your email.',{n:name?', '+name:''});
    $('.tk-done p').textContent=way2.told();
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
  each('#lfSend,#scSend,#bSend',function(b){dress(b,'go');});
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
  /* going down, the header leaves the whole screen to what is being read; going up, it is back */
  (function(){
    var bar=document.querySelector('.eh-bar'),was=scrollY,sum=0,wait=false,hand=false;if(!bar)return;
    /* a page that moves by itself (a reload, a form that shows itself) keeps its menu: only a person's own move hides it */
    ['wheel','touchmove','keydown','pointerdown'].forEach(function(n){addEventListener(n,function(){hand=true;},{passive:true,once:true});});
    addEventListener('scroll',function(){if(wait)return;wait=true;requestAnimationFrame(function(){
      wait=false;var y=scrollY,d=y-was;was=y;
      if(!hand||y<innerHeight*.5){sum=0;bar.classList.remove('eh-up');return;}
      sum=d>0===sum>0?sum+d:d;
      if(sum>24)bar.classList.add('eh-up');else if(sum<-24)bar.classList.remove('eh-up');
    });},{passive:true});
    bar.addEventListener('focusin',function(){bar.classList.remove('eh-up');});
  })();
  window.EnkiamaTalk={open:open,whatsapp:wa};
})();
