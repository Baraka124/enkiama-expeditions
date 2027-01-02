/* companions.html: journeys with a free place, and the note asking for company. */
(function(){
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* render open journeys — live from the database */
  var lang=document.documentElement.lang==='es'?'es':'en';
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
      return '<li id="journey-'+esc(j.slug||j.id)+'"><h3>'+esc((j.page&&j.page[lang]&&j.page[lang].name)||j.name)+'</h3><div><p>'+facts(j).map(esc).join('. ')+'.</p>'
        +(j.page?[(j.page[lang]||{}).line]:[j.for_whom,j.description,(j.route||[]).join(', ')]).filter(Boolean).map(function(t){return '<p>'+esc(t)+'</p>';}).join('')
        +(j.page&&j.slug?'<p><a style="text-decoration:underline!important;text-underline-offset:.25em!important" href="join.html#'+esc(j.slug)+'">'+T('See its days')+'</a></p>':'')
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
  var L=window.EnkiamaLetter,box=document.querySelector('.sc-form'),mailEl=document.getElementById('scContact'),jm=document.getElementById('scJourneyMsg'),cm=document.getElementById('scContactMsg');
  var way=L.reach(mailEl,box.querySelector('.hs-pair'),{id:'sc'});box.insertBefore(L.step(1,T('You are writing. Nothing is sent yet.')),box.firstChild);
  function thanks(){document.getElementById('scWriting').style.display='none';document.getElementById('scThanks').classList.add('show');}
  send.addEventListener('click',function(){
    jm.textContent=cm.textContent='';
    if(words().length<15) return L.tell(jm,{el:journey,text:T('Choose a word or two, or write a line, so we know how to answer.')});
    var bad=way.check();if(bad){cm.className='sc-msg show';return L.tell(cm,bad);}
    if(window.Enkiama&&window.Enkiama.isBot&&window.Enkiama.isBot(box)) return thanks();
    var name=document.getElementById('scName').value.trim(),to=way.value(),text=words();
    L.review(box,{letter:text,rows:[[T('From'),[name,to.contact].filter(Boolean).join(', ')],[T('We answer'),way.say()]],
      send:function(){return window.Enkiama.insert('companions',{name:name||null,contact:to.contact,phone:to.phone,answer_by:to.answer_by,room:to.room,journey:text});},
      done:function(){say.clear();thanks();document.querySelector('#scThanks p').textContent=way.told();window.scrollTo({top:document.querySelector('.sc-wrap').offsetTop-120,behavior:'smooth'});}});
  });
})();
