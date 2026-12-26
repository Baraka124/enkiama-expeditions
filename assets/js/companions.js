/* companions.html: journeys with a free place, and the note asking for company. */
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* render open journeys — live from the database, with the
     illustrative examples as a fallback if none are published yet */
  var grid = document.getElementById('ojGrid');

  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function paint(open){
  if (open.length === 0){
    grid.innerHTML = '<p>No journey has a free place today. Tell us you would like company, and we will write to you if one opens.</p>';
  } else {
    grid.innerHTML = '<ul class="hs-rows">'+open.map(function(j){
      return '<li><h3>'+esc(j.name)+'</h3><div><p>'+esc([j.season,j.seats].filter(Boolean).join('. '))+'</p><p>'+esc(j.desc)+'</p><p>'+j.route.map(esc).join(', ')+'</p>'
        +'<p><a href="begin.html" data-talk data-talk-topic="'+esc('I would like to join '+j.name+'. ')+'">Ask about this journey</a></p></div></li>';
    }).join('')+'</ul>';
  }
  }

  /* fetch what is genuinely open right now */
  if (window.Enkiama) {
    window.Enkiama.select('open_journeys','?status=eq.open&order=sort_order.asc,created_at.desc')
      .then(function(rows){
        if (rows && rows.length){
          paint(rows.map(function(r){
            return { season:r.season, name:r.name, forWhom:r.for_whom||'',
                     seats:r.seats||'', desc:r.description||'',
                     route:r.route||[], status:'open', updated:r.updated_at||r.created_at };
          }));
        } else {
          paint([]);
        }
      })
      .catch(function(){ paint([]); });
  } else {
    paint([]);
  }

  /* seeking-companions submit */
  var send = document.getElementById('scSend');
  (function hp(){ if(window.Enkiama&&window.Enkiama.honeypot){window.Enkiama.honeypot(document.querySelector('.sc-form'));} else setTimeout(hp,250); })();
  var journey = document.getElementById('scJourney');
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
    var jlen=journey.value.trim().length;
    var cval=contactEl && contactEl.value.trim();
    var cOk=reachable(cval);
    // gentle contact feedback only once they've typed something incomplete
    if(cval && !cOk){ contactMsg.textContent='That does not look quite complete. An email, or a number with its country code.'; contactMsg.className='sc-msg show'; }
    else if(!cval && jlen>=15){ contactMsg.textContent='We will need an email or number to reply to you.'; contactMsg.className='sc-msg show'; }
    else { contactMsg.textContent=''; contactMsg.className='sc-msg'; }
    if(jlen>0 && jlen<15){ journeyMsg.textContent='A sentence or two more, so we can picture it.'; journeyMsg.className='sc-msg show'; }
    else { journeyMsg.textContent=''; journeyMsg.className='sc-msg'; }
    send.disabled = jlen < 15 || !cOk;
  }
  journey.addEventListener('input', upd);
  if(contactEl) contactEl.addEventListener('input', upd);
  upd();

  send.addEventListener('click', function(){
    if(window.Enkiama&&window.Enkiama.isBot&&window.Enkiama.isBot(document.querySelector('.sc-form'))){
      document.getElementById('scWriting').style.display='none';
      document.getElementById('scThanks').classList.add('show'); return;
    }
    var payload = {
      name: document.getElementById('scName').value.trim(),
      contact: document.getElementById('scContact').value.trim(),
      journey: journey.value.trim()
    };
    send.disabled=true; send.textContent='Sending\u2026';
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
      send.disabled=false; send.textContent='Send to Enkiama';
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
