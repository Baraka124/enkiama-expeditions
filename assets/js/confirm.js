/* The owner of the address says whether the letter is theirs. Opening the page confirms nothing: mail programs open links by themselves, people press buttons. */
(function(){
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;},root=document.querySelector('.cf');if(!root)return;
  var key=((location.hash.match(/k=([a-f0-9]{32})/)||[])[1])||'',say=root.querySelector('.rm-say'),buttons=root.querySelectorAll('[data-mine]');
  function call(fn,args){return fetch(window.Enkiama.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:window.Enkiama.key,Authorization:'Bearer '+window.Enkiama.key,'Content-Type':'application/json'},body:JSON.stringify(args)}).then(function(r){if(!r.ok)throw new Error('no');return r.json();});}
  function state(s){root.dataset.state=s;var h=root.querySelector('[data-s='+s+'] h1');if(h.tabIndex===-1&&h.hasAttribute('tabindex'))h.focus({preventScroll:true});}
  function done(d){
    root.querySelector('.cf-how').textContent=d.answer_by==='whatsapp'?T('We will answer on WhatsApp, usually within a day.'):d.answer_by==='message'?T('We will answer on your private page, usually within a day, and send you an email when we do. Keep the link for yourself.'):T('We will answer by email, usually within a day.');
    /* two days on, silence means that something went wrong: say which day that is */
    var late=new Date(Date.now()+2*864e5).toLocaleDateString(document.documentElement.lang==='es'?'es-ES':'en-GB',{weekday:'long',day:'numeric',month:'long'});
    root.querySelector('.cf-late').textContent=T('If you have heard nothing by {d}, something went wrong. Look in your spam folder, or write to us again.',{d:late});
    var a=root.querySelector('.cf-room');a.hidden=!d.room;if(d.room)a.href='messages.html#k='+d.room;
    state('done');
  }
  function show(d){if(!d)return state('none');if(d.done)return done(d);root.querySelector('blockquote').textContent=d.letter.replace(/\n\nAnswer by:[^\n]*$/,'');state('ask');}
  buttons.forEach(function(b){b.addEventListener('click',function(){
    var mine=!!b.dataset.mine;buttons.forEach(function(x){x.disabled=true;});say.textContent=T('One moment\u2026');
    call('confirm_letter',{p_key:key,p_mine:mine}).then(function(d){say.textContent='';if(!mine)return state(d&&d.deleted?'deleted':'none');show(d);})
      .catch(function(){say.textContent=T('That did not work. Please try again.');buttons.forEach(function(x){x.disabled=false;});});
  });});
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="confirm.html"]');if(a&&key&&a.href.indexOf('#')<0)a.href+='#k='+key;},true);
  if(!key){state('none');return;}
  (function start(){if(!window.Enkiama)return setTimeout(start,120);call('read_letter',{p_key:key}).then(show).catch(function(){state('off');});})();
})();
