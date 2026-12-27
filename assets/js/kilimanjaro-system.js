(function(){
  var catalogue=null;
  var result=document.getElementById('kmResult');
  var answers={};

  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch];});}
  function find(slug){return catalogue&&catalogue.routes.find(function(r){return r.slug===slug;});}
  function score(r){
    var s=0;
    var days=Number(answers.days||0);
    if(days){
      if(r.recommended_days===days)s+=6;
      else if(Math.abs(r.recommended_days-days)===1)s+=2;
      else s-=3;
    }
    if(answers.priority==='acclimatisation'){
      if(r.slug==='northern-circuit')s+=7;if(r.slug==='lemosho')s+=6;if(r.slug==='machame')s+=3;if(r.slug==='umbwe'||r.slug==='shira')s-=4;
    }
    if(answers.priority==='scenery'){
      if(r.slug==='lemosho')s+=7;if(r.slug==='northern-circuit')s+=6;if(r.slug==='machame')s+=5;
    }
    if(answers.priority==='quiet'){
      if(r.slug==='northern-circuit')s+=8;if(r.slug==='rongai')s+=6;if(r.slug==='lemosho')s+=3;if(r.slug==='machame'||r.slug==='marangu')s-=3;
    }
    if(answers.priority==='classic'){
      if(r.slug==='machame')s+=8;if(r.slug==='lemosho')s+=4;if(r.slug==='marangu')s+=2;
    }
    if(answers.camp==='huts'){ if(r.slug==='marangu')s+=12; else s-=4; }
    if(answers.camp==='camping' && r.slug==='marangu')s-=5;
    if(answers.experience==='first'){
      if(['lemosho','northern-circuit','machame','rongai'].includes(r.slug))s+=3;
      if(['shira','umbwe'].includes(r.slug))s-=8;
    }
    if(answers.experience==='experienced'){
      if(['northern-circuit','shira','umbwe'].includes(r.slug))s+=2;
    }
    if(r.stance==='preferred')s+=2;
    if(r.stance==='recommended')s+=1;
    if(r.stance==='specialist' && answers.experience!=='experienced')s-=8;
    return s;
  }
  function labelFor(key,value){
    var labels={
      days:{'7':'7 mountain days','8':'8 mountain days','9':'9+ mountain days'},
      priority:{acclimatisation:'Acclimatisation',scenery:'Scenery',quiet:'Quieter trail',classic:'Classic route'},
      experience:{first:'First high-altitude trek',some:'Some high-altitude experience',experienced:'Experienced at altitude'},
      camp:{camping:'Camping',huts:'Prefer huts',either:'Either overnight format'}
    };
    return labels[key]&&labels[key][value]?labels[key][value]:value;
  }
  function persistDirection(top,alt,reasons){
    var state={
      version:1,
      type:'kilimanjaro_route_direction',
      created_at:new Date().toISOString(),
      answers:{
        days:answers.days,
        priority:answers.priority,
        experience:answers.experience,
        camp:answers.camp
      },
      labels:{
        days:labelFor('days',answers.days),
        priority:labelFor('priority',answers.priority),
        experience:labelFor('experience',answers.experience),
        camp:labelFor('camp',answers.camp)
      },
      recommended:{
        slug:top.slug,
        name:top.name,
        days:top.recommended_days,
        stance:top.stance,
        fit:top.fit,
        caution:top.caution
      },
      alternative:{
        slug:alt.slug,
        name:alt.name,
        days:alt.recommended_days,
        stance:alt.stance
      },
      reasons:reasons.slice(),
      medical_boundary:'Route direction only; not a fitness assessment or medical clearance.'
    };
    try{sessionStorage.setItem('enkiama.kilimanjaro.direction',JSON.stringify(state));}catch(e){}
    return state;
  }
  function updateResult(){
    if(!catalogue||Object.keys(answers).length<4)return;
    var ranked=catalogue.routes.map(function(r){return {r:r,s:score(r)};}).sort(function(a,b){return b.s-a.s;});
    var top=ranked[0].r,alt=ranked[1].r;
    var reasons=[];
    if(Number(answers.days)===top.recommended_days)reasons.push('your available mountain days match its preferred pacing');
    if(answers.priority==='acclimatisation')reasons.push('you prioritised acclimatisation');
    if(answers.priority==='quiet')reasons.push('you asked for a quieter trail');
    if(answers.priority==='scenery')reasons.push('you prioritised scenery');
    if(answers.priority==='classic')reasons.push('you asked for a classic route');
    if(answers.camp==='huts'&&top.slug==='marangu')reasons.push('you prefer huts rather than camping');
    if(answers.experience==='first'&&['lemosho','northern-circuit','machame','rongai'].includes(top.slug))reasons.push('its profile is more suitable for a first high-altitude trek than our specialist lines');
    if(!reasons.length)reasons.push('it gives the strongest overall match across your answers');
    persistDirection(top,alt,reasons);

    result.innerHTML=
      '<h3>'+esc(top.recommended_days)+'-day '+esc(top.name)+'</h3>'+
      '<p>'+esc(top.gives)+'</p>'+
      '<p><strong>Why this direction:</strong> <span>'+reasons.map(esc).join('</span>, <span>')+'</span>.</p>'+
      '<p><strong>What it takes:</strong> <span>'+esc(top.takes)+'</span></p>'+
      '<p><strong>Look at this one too:</strong> <span>'+esc(alt.name)+'.</span> <span>'+esc(alt.gives)+'</span></p>'+
      '<p class="ki-links"><button type="button" data-show="'+esc(top.slug)+'">See it on the mountain</button><a href="kilimanjaro-route.html?route='+encodeURIComponent(top.slug)+'">Read the whole route</a><a class="km-result__continue" href="begin.html?kilimanjaro=direction">Continue this mountain conversation</a></p>'+
      '<p class="ki-small">Route direction only. Season and party format are intentionally not scored here yet, and this is not a fitness assessment or medical clearance.</p>';
    result.querySelector('[data-show]').addEventListener('click',function(){
      if(window.EnkKili)window.EnkKili.choose(top.slug);
      document.getElementById('routes').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
    });
  }

  document.querySelectorAll('.km-question').forEach(function(q){
    var key=q.dataset.key;
    q.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        answers[key]=b.dataset.v;
        q.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});
        updateResult();
      });
    });
  });

  document.querySelectorAll('.km-question button').forEach(function(b){b.setAttribute('aria-pressed','false');});
  fetch((document.documentElement.lang==='es'?'../':'')+'data/kilimanjaro-routes.json').then(function(r){if(!r.ok)throw new Error('route catalogue unavailable');return r.json();}).then(function(data){catalogue=data;updateResult();}).catch(function(){if(result)result.innerHTML='<p>Route catalogue could not be loaded.</p>';});
})();
