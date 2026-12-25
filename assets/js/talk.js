/* The contact panel. One place on the site to write to Enkiama.
     data-talk            opens the panel  (data-talk-topic pre-fills the first words)
     data-wa              opens WhatsApp   (data-wa-text pre-fills the message)
   Both kinds of link point to begin.html, so they still lead somewhere without this script.
   The number is kept here only: no page, link or structured data carries it. */
(function(){
  'use strict';
  var line=[34,659,447,627];
  function wa(text){
    var w=window.open('https://wa.me/'+line.join('')+(text?'?text='+encodeURIComponent(String(text).slice(0,1800)):''),'_blank');
    if(w) try{w.opener=null;}catch(e){}
  }
  var KEY='enkiama.talk',box,form,last,context=null,kept={};
  try{kept=JSON.parse(sessionStorage.getItem(KEY)||'{}')||{};}catch(e){}
  function $(q){return box.querySelector(q);}
  var ASK={
    whatsapp:['WhatsApp number, with country code','tel','tel','+34 600 000 000'],
    email:['Email address','email','email','you@example.com'],
    call:['Phone number, with country code','tel','tel','+34 600 000 000']
  };
  function build(){
    box=document.createElement('dialog');
    box.className='tk';box.setAttribute('aria-labelledby','tkTitle');
    box.innerHTML='<div class="tk-sheet">'+
      '<header class="tk-top"><h2 id="tkTitle" tabindex="-1">Write to Baraka</h2><button type="button" class="tk-x">Close</button></header>'+
      '<form class="tk-form" novalidate>'+
        '<label class="tk-dear" for="tkMsg">Dear Baraka,</label>'+
        '<textarea id="tkMsg" rows="4" maxlength="4000" placeholder="Who is coming, roughly when, and what you hope to see."></textarea>'+
        '<p class="tk-with" hidden><span></span><button type="button">Leave it out</button></p>'+
        '<fieldset class="tk-how"><legend>How should we answer you?</legend><div>'+
          '<label><input type="radio" name="tkHow" value="whatsapp" checked><span>WhatsApp</span></label>'+
          '<label><input type="radio" name="tkHow" value="email"><span>Email</span></label>'+
          '<label><input type="radio" name="tkHow" value="call"><span>Phone call</span></label></div></fieldset>'+
        '<div class="tk-two"><p><label for="tkTo"></label><input id="tkTo" maxlength="200" aria-describedby="tkErr"></p>'+
        '<p><label for="tkName">Your name</label><input id="tkName" type="text" maxlength="120" autocomplete="name"></p></div>'+
        '<p class="tk-err" id="tkErr" role="alert"></p>'+
        '<button type="submit" class="tk-send">Send to Baraka</button>'+
        '<p class="tk-small">We use this only to answer you. <a href="privacy.html">Privacy</a></p>'+
      '</form>'+
      '<div class="tk-done" hidden><h2 tabindex="-1"></h2><p></p><button type="button" class="tk-send">Back to the page</button></div>'+
      '<p class="tk-now">Already travelling with us? <a href="begin.html" data-wa data-wa-text="Hello Baraka, I am travelling with Enkiama now and I need you.">Open WhatsApp</a></p>'+
    '</div>';
    document.body.appendChild(box);form=$('.tk-form');
    $('#tkMsg').value=kept.msg||'';$('#tkTo').value=kept.to||'';$('#tkName').value=kept.name||'';
    if(kept.how) form.elements.tkHow.value=kept.how;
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
    return {label:'The journey you drew goes with it: '+d.route[0]+' to '+d.route[d.route.length-1]+', '+d.route.length+' places.',
      text:'Journey they drew: '+d.route.join(', ')+(d.message?'\n'+d.message:'')};
  }
  function open(topic,from){
    if(!box) build();
    last=from||document.activeElement;
    var menu=document.getElementById('ehOverlay');
    if(menu&&menu.classList.contains('open')){var c=document.getElementById('ehClose');if(c) c.click();last=document.getElementById('ehTrigger');}
    form.hidden=false;$('.tk-top').hidden=false;$('.tk-now').hidden=false;$('.tk-done').hidden=true;$('#tkErr').textContent='';
    if(topic&&!$('#tkMsg').value.trim()) $('#tkMsg').value=topic+' ';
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
    if(!msg) return wrong($('#tkMsg'),'Write a line or two first, so Baraka knows how to answer.');
    if(by==='email'){if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to)) return wrong($('#tkTo'),'Check the email address. It should look like you@example.com.');}
    else if(!/^(\+|00)/.test(to)||to.replace(/\D/g,'').length<8) return wrong($('#tkTo'),'Start with your country code, for example +34, then the full number.');
    if(window.Enkiama&&window.Enkiama.isBot&&window.Enkiama.isBot(form)) return done(name,by,to);
    var word={whatsapp:'WhatsApp',email:'email',call:'phone call'}[by],page=document.title.split(/\s[\u2014|\u00b7]\s/)[0].trim();
    var row={name:name||null,contact:to,message:msg+'\n\nAnswer by: '+word,composed_journey:[context&&context.text,'Written from: '+page].filter(Boolean).join('\n\n'),source_page:'begin'};
    b.disabled=true;b.textContent='Sending\u2026';$('#tkErr').textContent='';
    Promise.resolve().then(function(){return window.Enkiama.insert('enquiries',row);}).then(function(r){
      if(!r.ok) throw new Error('not saved');
      $('#tkMsg').value='';keep();done(name,by,to);
    }).catch(function(){
      /* nothing was saved: say so, keep the words, offer the other road */
      var err=$('#tkErr'),a=document.createElement('a');
      err.textContent='Your letter did not reach us, and it is still here. Try again, or ';
      a.href='begin.html';a.setAttribute('data-wa','');a.setAttribute('data-wa-text','Hello Baraka.\n\n'+msg+(context?'\n\n'+context.text:'')+(name?'\n\n'+name:''));a.textContent='send it on WhatsApp';
      err.appendChild(a);err.appendChild(document.createTextNode('.'));
    }).then(function(){b.disabled=false;b.textContent='Send to Baraka';});
  }
  function done(name,by,to){
    form.hidden=true;$('.tk-top').hidden=true;$('.tk-now').hidden=true;$('.tk-done').hidden=false;
    $('.tk-done h2').textContent='Asante'+(name?', '+name:'')+'. Your letter has arrived.';
    $('.tk-done p').textContent={whatsapp:'Baraka will answer on WhatsApp, at ',email:'Baraka will answer by email, at ',call:'Baraka will call you on '}[by]+to+'.';
    $('.tk-done h2').focus();
  }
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
    var t=document.createElement('button');t.type='button';t.className='eh-talk';t.setAttribute('data-talk','');t.textContent='Write to us';
    trig.parentNode.insertBefore(t,trig);trig.parentNode.classList.add('has-talk');
  }
  window.EnkiamaTalk={open:open,whatsapp:wa};
})();
