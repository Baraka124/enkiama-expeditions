(function(){
  var data=null;
  var nav=document.getElementById('zzZoneNav');
  var panel=document.getElementById('zzZonePanel');
  var tabs=document.getElementById('zzSeasonTabs');
  var seasonPanel=document.getElementById('zzSeasonPanel');
  var stay=document.getElementById('zzStayGrid');
  var activities=document.getElementById('zzActivities');
  var fit=document.getElementById('zzFitGrid');
  var routes=document.getElementById('zzRoutes');
  var result=document.getElementById('zzResult');
  var answers={};

  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch];});}
  function getZone(slug){return data.zones.find(function(x){return x.slug===slug;});}

  function renderZone(x){
    if(!x||!panel)return;
    document.querySelectorAll('.zz-zone').forEach(function(b){b.classList.toggle('active',b.dataset.slug===x.slug);});
    panel.innerHTML=
      '<span class="zz-zone__type">'+esc(x.role)+'</span>'+
      '<h3>'+esc(x.name)+'</h3>'+
      '<p class="zz-zone-panel__summary">'+esc(x.summary)+'</p>'+
      '<div class="zz-zone-stats">'+
        '<div class="zz-zone-stat"><span>Come for</span><strong>'+esc(x.strongest_use)+'</strong></div>'+
        '<div class="zz-zone-stat"><span>Swimming</span><strong>'+esc(x.swimming)+'</strong></div>'+
        '<div class="zz-zone-stat"><span>Tides</span><strong>'+esc(x.tides)+'</strong></div>'+
      '</div>'+
      '<div class="zz-zone-grid">'+
        '<div><h4>Atmosphere</h4><p>'+esc(x.atmosphere)+'</p></div>'+
        '<div><h4>What you give up</h4><p>'+esc(x.tradeoff)+'</p></div>'+
        '<div><h4>Best for</h4><p>'+esc(x.best_for.join(' · '))+'</p></div>'+
        '<div><h4>What we would do</h4><p>Choose the coast around the day you want to have, then choose the property. The hotel should not decide the coastline for you.</p></div>'+
      '</div>';
  }

  function renderNav(){
    nav.innerHTML=data.zones.map(function(x){
      return '<button class="zz-zone" data-slug="'+esc(x.slug)+'"><div class="zz-zone__top"><span class="zz-zone__name">'+esc(x.name)+'</span><span class="zz-zone__use">'+esc(x.strongest_use)+'</span></div><div class="zz-zone__meta">'+esc(x.role)+'</div></button>';
    }).join('');
    nav.querySelectorAll('.zz-zone').forEach(function(b){b.addEventListener('click',function(){renderZone(getZone(b.dataset.slug));});});
    renderZone(getZone('north'));
  }

  function renderSeason(s){
    document.querySelectorAll('.zz-season-tabs button').forEach(function(b){b.classList.toggle('active',b.dataset.key===s.key);});
    seasonPanel.innerHTML=
      '<div class="zz-season-panel__left"><span class="zz-season__label">'+esc(s.months)+'</span><h3>'+esc(s.climate)+'</h3></div>'+
      '<div class="zz-season-panel__right"><span class="zz-season__label">Our advice</span><p>'+esc(s.planning_note)+'</p></div>';
  }

  function renderSeasons(){
    tabs.innerHTML=data.seasonal_calendar.map(function(s){return '<button data-key="'+esc(s.key)+'">'+esc(s.months)+'</button>';}).join('');
    tabs.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){renderSeason(data.seasonal_calendar.find(function(s){return s.key===b.dataset.key;}));});});
    renderSeason(data.seasonal_calendar[2]);
  }

  function renderDepth(){
    stay.innerHTML=data.stay_logic.map(function(s){
      return '<article class="zz-stay-card"><span>'+esc(s.stance)+'</span><strong>'+esc(s.nights)+'</strong><p>'+esc(s.note)+'</p></article>';
    }).join('');
    activities.innerHTML=data.activities.map(function(a){
      return '<article><span class="zz-kicker">'+esc(a.status)+'</span><strong>'+esc(a.name)+'</strong><p>'+esc(a.note)+'</p></article>';
    }).join('');
  }

  function renderFit(){
    fit.innerHTML=data.traveller_fit.map(function(f){
      return '<article class="zz-fit-card"><span class="zz-fit__label">'+esc(f.fit)+'</span><strong>'+esc(f.type)+'</strong><p>'+esc(f.note)+'</p></article>';
    }).join('');
  }

  function renderRoutes(){
    routes.innerHTML=data.route_shapes.map(function(r){
      return '<article class="zz-route"><span class="zz-kicker">'+esc(r.label)+'</span><h3>'+esc(r.label)+'</h3><p>'+esc(r.note)+'</p><ol>'+r.sequence.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol><small>'+esc(r.best_for.join(' · '))+'</small></article>';
    }).join('');
  }

  function recommendation(){
    if(!answers.swim||!answers.tide||!answers.vibe||!answers.nights)return;
    var scores={north:0,'north-east':0,'east-southeast':0,'south-southwest':0,'stone-town-west':0};
    var nights=Number(answers.nights);

    if(answers.swim==='high'){scores.north+=7;scores['north-east']+=3;scores['east-southeast']-=2;}
    if(answers.swim==='some'){scores.north+=3;scores['north-east']+=3;scores['east-southeast']+=2;}
    if(answers.swim==='low'){scores['south-southwest']+=3;scores['stone-town-west']+=2;}

    if(answers.tide==='avoid'){scores.north+=6;scores['north-east']+=1;scores['east-southeast']-=5;}
    if(answers.tide==='fine'){scores['north-east']+=3;scores['east-southeast']+=3;}
    if(answers.tide==='love'){scores['east-southeast']+=7;scores['north-east']+=2;}

    if(answers.vibe==='quiet'){scores['north-east']+=5;scores['south-southwest']+=6;scores.north-=2;}
    if(answers.vibe==='social'){scores.north+=7;scores['east-southeast']+=3;scores['stone-town-west']+=3;}
    if(answers.vibe==='marine'){scores['north-east']+=7;scores.north+=3;scores['east-southeast']+=2;}
    if(answers.vibe==='culture'){scores['stone-town-west']+=10;}

    var ranked=Object.keys(scores).map(function(k){return {slug:k,score:scores[k]};}).sort(function(a,b){return b.score-a.score;});
    var top=getZone(ranked[0].slug);
    var alt=getZone(ranked[1].slug);
    var title=top.name;
    var copy='We would start with '+top.name+'. '+top.summary+' ';
    if(nights<=2){
      if(answers.vibe==='culture'){
        copy+='With two nights choose the town or one beach, not both.';
      }else{
        copy+='With two nights choose one coast and unpack once.';
      }
    }else if(nights===3){
      copy+='With three nights, one beach. Or one night in the town and two by the sea, if the town matters to you.';
    }else if(nights===4){
      copy+='Four nights are enough for the town and then the beach, or for one beach and no plan.';
    }else{
      copy+='With five nights or more you can have two different Zanzibars.';
    }

    var routeHref='#zones',routeLabel='Review '+top.name+' →';
    if(answers.vibe==='culture'&&nights>=3){
      title='Stone Town first, then '+(top.slug==='stone-town-west'?alt.name:top.name)+'.';
      copy+=' You care about the culture, so sleep in Stone Town. A day trip misses the evening.';
      routeHref='stonetown.html';routeLabel='Open Stone Town →';
    } else if(top.slug==='north'){
      copy+=' Best if you want to swim whenever you like and do not mind some company.';
    } else if(top.slug==='east-southeast'){
      copy+=' The sea will leave for a few hours each day. We think you will enjoy following it.';
    } else if(top.slug==='north-east'){
      copy+=' Close to the reef, quieter than the north, and still a beach.';
    } else if(top.slug==='south-southwest'){
      copy+=' It is the quiet side. Swimming differs from one hotel to the next, so we check yours.';
    }

    result.innerHTML=
      '<span class="zz-kicker">Our first answer</span>'+
      '<h3>'+esc(title)+'</h3>'+
      '<p>'+esc(copy)+'</p>'+
      '<p><strong>Compare with '+esc(alt.name)+':</strong> '+esc(alt.tradeoff)+'</p>'+
      '<p>Tides, marine conditions and seasonal operator availability still need to be checked for the exact property and dates.</p>'+
      '<a href="'+routeHref+'" id="zzOpenZone">'+esc(routeLabel)+'</a>';
    var a=document.getElementById('zzOpenZone');
    if(a&&routeHref==='#zones')a.addEventListener('click',function(){renderZone(top);});
  }

  document.querySelectorAll('.zz-q').forEach(function(q){
    var key=q.dataset.k;
    q.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        answers[key]=b.dataset.v;
        q.querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===b);});
        recommendation();
      });
    });
  });

  fetch((document.documentElement.lang==='es'?'../':'')+'data/zanzibar.json',{cache:'no-store'})
    .then(function(r){if(!r.ok)throw new Error('Zanzibar data unavailable');return r.json();})
    .then(function(d){data=d;renderNav();renderSeasons();renderDepth();renderFit();renderRoutes();})
    .catch(function(){if(nav)nav.innerHTML='<p style="padding:1rem">This part did not load. Refresh the page, or write to us and we will tell you.</p>';});
})();