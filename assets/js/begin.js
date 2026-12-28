/* The letter on begin.html: check it, send it, never lose it. */
(function(){
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};
  var b=document.getElementById('lfSend');
  var formEl=document.getElementById('lfForm');
  if(!b || !formEl)return;
  var nameEl=document.getElementById('lfName');
  var emailEl=document.getElementById('lfEmail');
  var msgEl=document.getElementById('lfMsg');

  var q=new URLSearchParams(window.location.search),carry=q.get('composed')||q.get('draft')==='1'||q.get('kilimanjaro');
  /* the three words to choose, above the ruled lines; a journey already drawn has said what it wants */
  var say=window.EnkiamaLetter?window.EnkiamaLetter.sentence(msgEl,{want:!carry,before:msgEl.parentNode}):{say:function(){return '';},clear:function(){}};
  function words(){return [say.say(),(msgEl.value||'').trim()].filter(Boolean).join('\n');}
  // ── gentle validation: we need a way to reach them, and something to read ──
  /* A contact must be plausibly reachable: an email that looks like one,
     or a phone number long enough to dial. We are forgiving, not fussy. */
  function contactLooksReachable(v){
    v=(v||'').trim();
    if(v.length<4) return false;
    if(v.indexOf('@')>-1){
      /* no spaces, one @, a dot in the domain, sane ending */
      return /^[^\s@]+@[^\s@.]+\.[a-z]{2,}$/i.test(v);
    }
    /* otherwise treat it as a phone/WhatsApp: at least 8 digits */
    return (v.replace(/\D/g,'').length >= 8);
  }
  function ready(){
    var hasContact=contactLooksReachable(emailEl.value);
    var hasWords=words().length>10;
    return hasContact && hasWords;
  }
  function updateState(){
    var ok=ready();
    var r=document.getElementById('lfReady');
    var rt=document.getElementById('lfReadyTxt');
    if(r){
      var hasWords=words().length>10;
      var hasContact=contactLooksReachable(emailEl.value);
      var typed=(emailEl.value||'').trim().length>0;
      if(ok){ rt.textContent=T('Ready when you are.'); r.classList.add('on'); }
      else if(hasWords && typed && !hasContact){
        rt.textContent=T('That address does not look quite right. Would you check it?');
        r.classList.add('on');
      }
      else if(hasWords && !typed){ rt.textContent=T('We will need a way to reach you.'); r.classList.add('on'); }
      else if(!hasWords && hasContact){ rt.textContent=T('Tell us a little more.'); r.classList.add('on'); }
      else { r.classList.remove('on'); }
    }
  }
  /* the letter grows with the words */
  function grow(){ msgEl.style.height='auto'; msgEl.style.height=msgEl.scrollHeight+'px'; }
  msgEl.addEventListener('input',grow);
  /* an invisible field only a bot will fill */
  function attachHP(){
    if(window.Enkiama && window.Enkiama.honeypot){
      window.Enkiama.honeypot(formEl);
    } else { setTimeout(attachHP, 250); }
  }
  attachHP();
  [nameEl,emailEl,msgEl].forEach(function(el){
    if(el) el.addEventListener('input',updateState);
  });
  updateState();

  formEl.addEventListener('submit',function(event){
    event.preventDefault();
    if(window.EnkiamaLetter) emailEl.value=window.EnkiamaLetter.phone(emailEl.value);
    if(!ready()){
      /* the button always answers: it says what is missing and goes there */
      var few=words().length<=10,at=few?msgEl:emailEl,rt=document.getElementById('lfReadyTxt');
      rt.textContent=few?T('Choose a word or two, or write a line, so we know how to answer.'):emailEl.value.trim()?T('That address does not look quite right. Would you check it?'):T('We will need a way to reach you.');
      document.getElementById('lfReady').classList.add('on');at.focus();return;
    }
    if(window.Enkiama && window.Enkiama.isBot && window.Enkiama.isBot(formEl)){
      var t=document.getElementById('lfThanks'); if(t) t.style.display='block';
      return; /* silently discard */
    }
    var name=(nameEl.value||'').trim();
    var email=(emailEl.value||'').trim();
    var msg=words();
    var subject='A new conversation'+(name?' with '+name:'');
    var body=(name?name:'Someone')+' would like to begin a conversation.\n\n'
      +'Reach them at: '+(email||'(not given)')+'\n\n'
      +'What they wrote:\n'+(msg||'(they left this open)');
    // ── BACKEND HOOK ──
    // When Supabase is connected: POST {name,email,msg} to an `enquiries` table
    // and notify the desk, instead of (or alongside) this mailto.
    // ── save the enquiry properly, so nothing is ever lost ──
    b.disabled=true; b.textContent=T('Sending\u2026');
    var failBox=document.getElementById('lfFail'); if(failBox) failBox.hidden=true;
    var params=new URLSearchParams(window.location.search);
    var composed=params.get('composed')||'';
    var draftMode=params.get('draft')==='1';
    var kiliMode=params.get('kilimanjaro')||'';
    var carriedDraft=draftMode&&window.EnkiamaJourneyDraft?window.EnkiamaJourneyDraft.read():null;
    var carriedContext=carriedDraft&&window.EnkiamaJourneyDraft?window.EnkiamaJourneyDraft.summary(carriedDraft):(composed||'');

    if(kiliMode){
      try{
        var kiliState=JSON.parse(sessionStorage.getItem('enkiama.kilimanjaro.direction')||'null');
        if(kiliState&&kiliState.recommended){
          carriedContext=[
            'KILIMANJARO_DIRECTION_V1',
            'Recommended: '+kiliState.recommended.name+' | '+kiliState.recommended.days+' days | '+kiliState.recommended.stance,
            'Alternative: '+kiliState.alternative.name+' | '+kiliState.alternative.days+' days',
            'Inputs: '+[
              kiliState.labels.days,
              kiliState.labels.priority,
              kiliState.labels.experience,
              kiliState.labels.camp
            ].filter(Boolean).join('; '),
            'Why: '+(kiliState.reasons||[]).join('; '),
            'Boundary: '+kiliState.medical_boundary
          ].join('\n');
        }
      }catch(e){}
    }

    window.Enkiama.insert('enquiries', {
      name: name || null,
      contact: email || null,
      message: msg,
      composed_journey: carriedContext || null,
      source_page: 'begin'
    }).then(function(res){
      if(!res.ok) throw new Error('save failed');
      var thanks=document.getElementById('lfThanks');
      var form=formEl;
      if(form) form.style.display='none'; say.clear();
      if(thanks){ thanks.style.display='block'; }
      window.scrollTo({top:document.getElementById('enquire').offsetTop-100,behavior:'smooth'});
    }).catch(function(){
      /* Nothing was saved: say so, keep their words on the page,
         and offer the same note ready to send on WhatsApp. */
      b.disabled=false; b.textContent=T('Try again');
      var fail=document.getElementById('lfFail');
      if(fail){
        document.getElementById('lfFailLink').setAttribute('data-wa-text',subject+'\n\n'+body);
        fail.hidden=false;
      }
    });
  });
})();

/* Arriving with a route already drawn. */
(function(){
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};
  try{
    var params=new URLSearchParams(window.location.search);
    var composed=params.get('composed')||'';
    var draftMode=params.get('draft')==='1';
    var kiliMode=params.get('kilimanjaro')||'';
    if(!composed&&!draftMode&&!kiliMode)return;

    var stored=null;
    var kili=null;
    if(kiliMode){
      try{kili=JSON.parse(sessionStorage.getItem('enkiama.kilimanjaro.direction')||'null');}catch(e){kili=null;}
      if(!kili||!kili.recommended)return;
    }else{
      if(draftMode&&window.EnkiamaJourneyDraft)stored=window.EnkiamaJourneyDraft.read();
      if(!stored)try{stored=JSON.parse(sessionStorage.getItem('enkiama.composition')||'null');}catch(e){stored=null;}
    }

    var heroIssue=document.getElementById('beginHeroIssue');
    var heroTitle=document.getElementById('beginHeroTitle');
    var heroSub=document.getElementById('beginHeroSub');
    var heroCue=document.getElementById('beginHeroCue');
    var carried=document.getElementById('lfCarried');
    var headLabel=document.getElementById('lfCarriedHeadLabel');
    var returnLink=document.getElementById('lfCarriedReturn');
    var title=document.getElementById('lfCarriedTitle');
    var routeEl=document.getElementById('lfCarriedRoute');
    var metaEl=document.getElementById('lfCarriedMeta');
    var note=document.getElementById('lfCarriedNote');
    var label=document.getElementById('lfMsgLabel');
    var readyTxt=document.getElementById('lfReadyTxt');
    var msg=document.getElementById('lfMsg');
    var introEye=document.getElementById('lfIntroEye');
    var introTitle=document.getElementById('lfIntroTitle');
    var introCopy=document.getElementById('lfIntroCopy');

    if(metaEl)metaEl.innerHTML='';

    if(kiliMode){
      if(heroIssue)heroIssue.textContent='Your Kilimanjaro direction';
      if(heroTitle)heroTitle.textContent='Now, about the mountain.';
      if(heroSub)heroSub.textContent='We have your route and why you chose it. Tell us when, who is climbing, and what worries you.';
      if(heroCue)heroCue.textContent=T('Go on');
      if(introEye)introEye.textContent='';
      if(introTitle)introTitle.textContent='When, and who is climbing?';
      if(introCopy)introCopy.textContent='Your route is attached below. A rough month and the names of the climbers are enough.';

      if(carried)carried.hidden=false;
      if(headLabel)headLabel.textContent='Your mountain';
      if(returnLink){
        returnLink.href='kilimanjaro.html#mountain-composer';
        returnLink.textContent='Change it';
      }
      if(title)title.textContent=kili.recommended.days+'-day '+kili.recommended.name;
      if(routeEl)routeEl.textContent=kili.recommended.name+' · compare '+kili.alternative.name;
      if(metaEl&&kili.labels){
        [kili.labels.days,kili.labels.priority,kili.labels.experience,kili.labels.camp].filter(Boolean).forEach(function(value){
          var chip=document.createElement('span');chip.textContent=value;metaEl.appendChild(chip);
        });
      }
      if(note)note.textContent='This is a first idea of the route. It says nothing about fitness or health, which is for a doctor. You do not need to repeat any of it.';
      if(label)label.textContent='What should we know next? When, who is climbing, and any questions';
      if(readyTxt)readyTxt.textContent=T('Your route is attached. Add a line and a way to reach you.');
    }else{
      if(heroIssue)heroIssue.textContent=T('The journey you drew');
      if(heroTitle)heroTitle.textContent=T('We like where this is going.');
      if(heroSub)heroSub.textContent=T('We have the journey you drew. Add whatever is missing.');
      if(heroCue)heroCue.textContent=T('Go on');

      var route=(stored&&Array.isArray(stored.route)&&stored.route.length)?stored.route:null;
      if(!route){
        var match=composed.match(/First route:\s*([^\n]+)/i);
        if(match&&match[1])route=match[1].split(/\s*→\s*/).filter(Boolean);
      }

      if(carried){
        carried.hidden=false;
        if(routeEl)routeEl.textContent=(route&&route.length)?route.join(' → '):T('The route you drew goes with this letter.');
        if(metaEl&&stored&&stored.labels){
          [stored.labels.time,stored.labels.pace,stored.labels.coast,stored.labels.who].filter(Boolean).forEach(function(value){
            var chip=document.createElement('span');chip.textContent=value;metaEl.appendChild(chip);
          });
        }
      }
      if(label)label.textContent=T('What should we know next? Dates, questions, or anything that changed');
      if(readyTxt)readyTxt.textContent=T('Your route is attached. Add a line and a way to reach you.');
    }

    if(msg){
      msg.value='';
      msg.setAttribute('placeholder',' ');
    }

    var form=document.getElementById('enquire');
    if(form){setTimeout(function(){form.scrollIntoView({behavior:'smooth',block:'center'});},400);}
  }catch(e){}
})();
