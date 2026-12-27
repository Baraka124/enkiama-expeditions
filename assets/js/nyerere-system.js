(function(){
  var data=null;
  var nav=document.getElementById('nySystemNav');
  var panel=document.getElementById('nySystemPanel');
  var tabs=document.getElementById('nySeasonTabs');
  var seasonPanel=document.getElementById('nySeasonPanel');
  var stay=document.getElementById('nyStayGrid');
  var activities=document.getElementById('nyActivities');
  var fit=document.getElementById('nyFitGrid');
  var routes=document.getElementById('nyRoutes');
  var result=document.getElementById('nyResult');
  var answers={};

  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch];});}
  function getSystem(slug){return data.systems.find(function(x){return x.slug===slug;});}

  function renderSystem(x){
    if(!x||!panel)return;
    document.querySelectorAll('.ny-system').forEach(function(b){b.classList.toggle('active',b.dataset.slug===x.slug);});
    panel.innerHTML=
      '<span class="ny-system__type">'+esc(x.role)+'</span>'+
      '<h3>'+esc(x.name)+'</h3>'+
      '<p class="ny-system-panel__summary">'+esc(x.summary)+'</p>'+
      '<div class="ny-system-stats">'+
        '<div class="ny-system-stat"><span>Best time</span><strong>'+esc(x.strongest_window)+'</strong></div>'+
        '<div class="ny-system-stat"><span>Wildlife</span><strong>'+esc(x.wildlife)+'</strong></div>'+
        '<div class="ny-system-stat"><span>How busy</span><strong>'+esc(x.crowd_profile)+'</strong></div>'+
      '</div>'+
      '<div class="ny-system-grid">'+
        '<div><h4>How it feels</h4><p>'+esc(x.experience)+'</p></div>'+
        '<div><h4>What you give up</h4><p>'+esc(x.tradeoff)+'</p></div>'+
        '<div><h4>Best for</h4><p>'+esc(x.best_for.join(' · '))+'</p></div>'+
        '<div><h4>What we would do</h4><p>Ask your camp which of these it does well, and choose the camp by the answer.</p></div>'+
      '</div>';
  }

  function renderNav(){
    nav.innerHTML=data.systems.map(function(x){
      return '<button class="ny-system" data-slug="'+esc(x.slug)+'"><div class="ny-system__top"><span class="ny-system__name">'+esc(x.name)+'</span><span class="ny-system__window">'+esc(x.strongest_window)+'</span></div><div class="ny-system__meta">'+esc(x.role)+'</div></button>';
    }).join('');
    nav.querySelectorAll('.ny-system').forEach(function(b){b.addEventListener('click',function(){renderSystem(getSystem(b.dataset.slug));});});
    renderSystem(getSystem('rufiji-river'));
  }

  function renderSeason(s){
    document.querySelectorAll('.ny-season-tabs button').forEach(function(b){b.classList.toggle('active',b.dataset.key===s.key);});
    seasonPanel.innerHTML=
      '<div class="ny-season-panel__left"><span class="ny-season__label">'+esc(s.months)+'</span><h3>'+esc(s.ecology)+'</h3></div>'+
      '<div class="ny-season-panel__right"><span class="ny-season__label">Our advice</span><p>'+esc(s.planning_note)+'</p></div>';
  }

  function renderSeasons(){
    tabs.innerHTML=data.seasonal_calendar.map(function(s){return '<button data-key="'+esc(s.key)+'">'+esc(s.months)+'</button>';}).join('');
    tabs.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){renderSeason(data.seasonal_calendar.find(function(s){return s.key===b.dataset.key;}));});});
    renderSeason(data.seasonal_calendar[1]);
  }

  function renderDepth(){
    stay.innerHTML=data.stay_logic.map(function(s){
      return '<article class="ny-stay-card"><span>'+esc(s.stance)+'</span><strong>'+esc(s.nights)+'</strong><p>'+esc(s.note)+'</p></article>';
    }).join('');
    activities.innerHTML=data.activities.map(function(a){
      return '<article><span class="ny-kicker">'+esc(a.status)+'</span><strong>'+esc(a.name)+'</strong><p>'+esc(a.note)+'</p></article>';
    }).join('');
  }

  function renderFit(){
    fit.innerHTML=data.traveller_fit.map(function(f){
      return '<article class="ny-fit-card"><span class="ny-fit__label">'+esc(f.fit)+'</span><strong>'+esc(f.type)+'</strong><p>'+esc(f.note)+'</p></article>';
    }).join('');
  }

  function renderRoutes(){
    routes.innerHTML=data.route_shapes.map(function(r){
      return '<article class="ny-route"><span class="ny-kicker">'+esc(r.label)+'</span><h3>'+esc(r.label)+'</h3><p>'+esc(r.note)+'</p><ol>'+r.sequence.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol><small>'+esc(r.best_for.join(' · '))+'</small></article>';
    }).join('');
  }

  function recommendation(){
    if(!answers.nights||!answers.priority||!answers.experience||!answers.onward)return;
    var nights=Number(answers.nights),title='',copy='',href='#systems',label='See the four Nyereres →';

    if(nights===2){
      title='Two nights is short.';
      copy='One boat trip, one day of driving, and you leave. Try for three.';
    }else if(nights===3){
      title='Three nights.';
      copy='Enough to drive and to go out on the river, or on foot, without packing every morning.';
    }else if(nights===4){
      title='Four nights.';
      copy='Boat, boots and car, one good day for each, and one to do again the thing you liked best.';
    }else{
      title='Stay. This is your safari.';
      copy='Five nights or more give you two camps, the river and the woods, and no hurry.';
    }

    if(answers.priority==='boat'){
      copy+=' You are coming for the river, so choose the camp by how close it is to the water.';
    }else if(answers.priority==='walking'){
      copy+=' Walking depends on the camp, the guide, your age and the month. We ask before you book.';
    }else if(answers.priority==='wildlife'){
      copy+=' If what you want is as many animals as possible, look at Ruaha or the north first.';
    }else{
      copy+=' A bit of everything is exactly what this park does better than the others.';
    }

    if(answers.experience==='repeat'){
      copy+=' You have done the car. This is the other half.';
    }else if(answers.experience==='first'){
      copy+=' For a first safari, come if you would rather do things than follow the herds.';
    }

    if(answers.onward==='ruaha'){
      copy+=' With Ruaha it makes the best pair in the south: water here, dry country and big cats there.';
      href='ruaha.html';label='Continue into Ruaha →';
    }else if(answers.onward==='zanzibar'){
      copy+=' From here to Zanzibar is one of the easiest ways to go from bush to beach.';
      href='zanzibar.html';label='Continue to Zanzibar →';
    }else if(answers.onward==='depart'){
      copy+=' If you fly home from Dar es Salaam, this can be the whole safari.';
    }

    result.innerHTML=
      '<span class="ny-kicker">Our first answer</span>'+
      '<h3>'+esc(title)+'</h3>'+
      '<p>'+esc(copy)+'</p>'+
      '<p>Boat routes, walking availability, camp operation and flight schedules must still be checked close to travel.</p>'+
      '<a href="'+href+'">'+esc(label)+'</a>';
  }

  document.querySelectorAll('.ny-q').forEach(function(q){
    var key=q.dataset.k;
    q.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        answers[key]=b.dataset.v;
        q.querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===b);});
        recommendation();
      });
    });
  });

  fetch((document.documentElement.lang==='es'?'../':'')+'data/nyerere.json',{cache:'no-store'})
    .then(function(r){if(!r.ok)throw new Error('Nyerere data unavailable');return r.json();})
    .then(function(d){data=d;renderNav();renderSeasons();renderDepth();renderFit();renderRoutes();})
    .catch(function(){if(nav)nav.innerHTML='<p style="padding:1rem">This part did not load. Refresh the page, or write to us and we will tell you.</p>';});
})();