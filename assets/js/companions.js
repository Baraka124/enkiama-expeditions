/* companions.html: journeys with a free place, and the note asking for company. */
(function(){
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* render open journeys — live from the database */
  var grid = document.getElementById('ojGrid');

  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function facts(j){
    var when=j.starts_on?T('From {d}',{d:new Date(j.starts_on+'T12:00:00').toLocaleDateString(document.documentElement.lang==='es'?'es-ES':'en-GB',{day:'numeric',month:'long',year:'numeric'})}):j.season;
    return [when, j.nights&&T(j.nights===1?'{n} night':'{n} nights',{n:j.nights}),
      j.travellers&&T(j.travellers===1?'{n} person is going':'{n} people are going',{n:j.travellers}),
      j.places!=null?(j.places?T(j.places===1?'{n} place is free':'{n} places are free',{n:j.places}):T('No place is free now')):j.seats,
      (j.languages||[]).length&&T('They speak {l}',{l:j.languages.join(T(' and '))})].filter(Boolean);
  }
  function paint(open){
    var sec=document.getElementById('ojOpen');if(sec)sec.hidden=!open.length;
    if(!open.length)return;
    grid.innerHTML='<ul class="hs-rows">'+open.map(function(j){
      return '<li id="journey-'+esc(j.slug||j.id)+'"><h3>'+esc(j.name)+'</h3><div><p>'+facts(j).map(esc).join('. ')+'.</p>'
        +[j.for_whom,j.description,(j.route||[]).join(', ')].filter(Boolean).map(function(t){return '<p>'+esc(t)+'</p>';}).join('')
        +'<p><a style="text-decoration:underline!important;text-underline-offset:.25em!important" href="begin.html" data-talk data-talk-program="'+esc(j.program||'open')+'" data-talk-journey="'+esc(j.id)+'" data-talk-topic="'+esc(T('I would like to join {j}. ',{j:j.name}))+'">'+T('Ask about this journey')+'</a></p></div></li>';
    }).join('')+'</ul>';
    /* a link sent to a friend lands on its own journey */
    var mine=/^#journey-[\w-]+$/.test(location.hash)&&document.getElementById(location.hash.slice(1));
    if(mine){mine.tabIndex=-1;mine.style.outline='none';mine.scrollIntoView({block:'center'});mine.focus({preventScroll:true});}
  }

  /* fetch what is genuinely open right now */
  if(window.Enkiama) window.Enkiama.select('open_journeys','?status=eq.open&order=sort_order.asc,created_at.desc').then(function(r){paint(r||[]);}).catch(function(){paint([]);});
  else paint([]);

  /* seeking-companions submit */
  var send = document.getElementById('scSend');
  (function hp(){ if(window.Enkiama&&window.Enkiama.honeypot){window.Enkiama.honeypot(document.querySelector('.sc-form'));} else setTimeout(hp,250); })();
  var journey = document.getElementById('scJourney');
  var say=window.EnkiamaLetter?window.EnkiamaLetter.sentence(journey,{before:journey.parentNode}):{say:function(){return '';},clear:function(){}};
  function words(){return [say.say(),journey.value.trim()].filter(Boolean).join('\n');}
  function reachable(v){
    v=(v||'').trim();
    if(!v) return false;             /* we promise a reply, so we need a way to send one */
    if(v.indexOf('@')>-1) return /^[^\s@]+@[^\s@.]+\.[a-z]{2,}$/i.test(v);
    return v.replace(/\D/g,'').length >= 8;
  }
  var contactEl=document.getElementById('scContact');
  var contactMsg=document.getElementById('scContactMsg');
  var journeyMsg=document.getElementById('scJourneyMsg');
  function upd(){
    var jlen=words().length;
    var cval=contactEl && contactEl.value.trim();
    var cOk=reachable(cval);
    // gentle contact feedback only once they've typed something incomplete
    if(cval && !cOk){ contactMsg.textContent=T('That does not look quite complete. An email, or a number with its country code.'); contactMsg.className='sc-msg show'; }
    else if(!cval && jlen>=15){ contactMsg.textContent=T('We will need an email or number to reply to you.'); contactMsg.className='sc-msg show'; }
    else { contactMsg.textContent=''; contactMsg.className='sc-msg'; }
    if(jlen>0 && jlen<15){ journeyMsg.textContent=T('A sentence or two more, so we can picture it.'); journeyMsg.className='sc-msg show'; }
    else { journeyMsg.textContent=''; journeyMsg.className='sc-msg'; }
    return jlen >= 15 && cOk;
  }
  journey.addEventListener('input', upd);
  if(contactEl) contactEl.addEventListener('input', upd);
  upd();

  send.addEventListener('click', function(){
    if(window.Enkiama&&window.Enkiama.isBot&&window.Enkiama.isBot(document.querySelector('.sc-form'))){
      document.getElementById('scWriting').style.display='none';
      document.getElementById('scThanks').classList.add('show'); return;
    }
    if(window.EnkiamaLetter)contactEl.value=window.EnkiamaLetter.phone(contactEl.value);
    if(!upd()){
      var few=words().length<15,box=few?journeyMsg:contactMsg;
      if(few)box.textContent=T('Choose a word or two, or write a line, so we know how to answer.');else if(!contactEl.value.trim())box.textContent=T('We will need an email or number to reply to you.');
      box.className='sc-msg show';(few?journey:contactEl).focus();return;
    }
    var payload = {
      name: document.getElementById('scName').value.trim(),
      contact: document.getElementById('scContact').value.trim(),
      journey: words()
    };
    send.disabled=true; send.textContent=T('Sending\u2026');
    document.getElementById('scFail').hidden=true;
    window.Enkiama.insert('companions', {
      name: payload.name || null,
      contact: payload.contact || null,
      journey: payload.journey
    }).then(function(res){
      if(!res.ok) throw new Error('save failed');
      document.getElementById('scWriting').style.display='none';
      document.getElementById('scThanks').classList.add('show');
      window.scrollTo({top: document.querySelector('.sc-wrap').offsetTop - 120, behavior:'smooth'});
    }).catch(function(){
      send.disabled=false; send.textContent=T('Send the letter');
      var subject='Journeys seeking companions'+(payload.name?' \u2014 '+payload.name:'');
      var body=(payload.name||'Someone')+' is planning a journey and would like company.\n\n'
        +'Reach them at: '+(payload.contact||'(not given)')+'\n\n'
        +'The journey they imagine:\n'+(payload.journey||'(left open)');
      var fail=document.getElementById('scFail');
      document.getElementById('scFailLink').setAttribute('data-wa-text',subject+'\n\n'+body);
      fail.hidden=false;
    });
  });
})();
