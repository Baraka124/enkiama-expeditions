(function(){
  var data=null;
  var nav=document.getElementById('rhSystemNav');
  var panel=document.getElementById('rhSystemPanel');
  var tabs=document.getElementById('rhSeasonTabs');
  var seasonPanel=document.getElementById('rhSeasonPanel');
  var stay=document.getElementById('rhStayGrid');
  var access=document.getElementById('rhAccess');
  var fit=document.getElementById('rhFitGrid');
  var routes=document.getElementById('rhRoutes');
  var result=document.getElementById('rhResult');
  var answers={};

  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch];});}
  function getSystem(slug){return data.systems.find(function(x){return x.slug===slug;});}

  function renderSystem(x){
    if(!x||!panel)return;
    document.querySelectorAll('.rh-system').forEach(function(b){b.classList.toggle('active',b.dataset.slug===x.slug);});
    panel.innerHTML=
      '<span class="rh-system__type">'+esc(x.role)+'</span>'+
      '<h3>'+esc(x.name)+'</h3>'+
      '<p class="rh-system-panel__summary">'+esc(x.summary)+'</p>'+
      '<div class="rh-system-stats">'+
        '<div class="rh-system-stat"><span>Best time</span><strong>'+esc(x.strongest_window)+'</strong></div>'+
        '<div class="rh-system-stat"><span>Wildlife</span><strong>'+esc(x.wildlife)+'</strong></div>'+
        '<div class="rh-system-stat"><span>How busy</span><strong>'+esc(x.crowd_profile)+'</strong></div>'+
      '</div>'+
      '<div class="rh-system-grid">'+
        '<div><h4>How it feels</h4><p>'+esc(x.experience)+'</p></div>'+
        '<div><h4>What you give up</h4><p>'+esc(x.tradeoff)+'</p></div>'+
        '<div><h4>Best for</h4><p>'+esc(x.best_for.join(' · '))+'</p></div>'+
        '<div><h4>What we would do</h4><p>Choose the camp for this, and stay long enough to go back to the same place twice.</p></div>'+
      '</div>';
  }

  function renderNav(){
    nav.innerHTML=data.systems.map(function(x){
      return '<button class="rh-system" data-slug="'+esc(x.slug)+'"><div class="rh-system__top"><span class="rh-system__name">'+esc(x.name)+'</span><span class="rh-system__window">'+esc(x.strongest_window)+'</span></div><div class="rh-system__meta">'+esc(x.role)+'</div></button>';
    }).join('');
    nav.querySelectorAll('.rh-system').forEach(function(b){b.addEventListener('click',function(){renderSystem(getSystem(b.dataset.slug));});});
    renderSystem(getSystem('great-ruaha'));
  }

  function renderSeason(s){
    document.querySelectorAll('.rh-season-tabs button').forEach(function(b){b.classList.toggle('active',b.dataset.key===s.key);});
    seasonPanel.innerHTML=
      '<div class="rh-season-panel__left"><span class="rh-season__label">'+esc(s.months)+'</span><h3>'+esc(s.ecology)+'</h3></div>'+
      '<div class="rh-season-panel__right"><span class="rh-season__label">Our advice</span><p>'+esc(s.planning_note)+'</p></div>';
  }

  function renderSeasons(){
    tabs.innerHTML=data.seasonal_calendar.map(function(s){return '<button data-key="'+esc(s.key)+'">'+esc(s.months)+'</button>';}).join('');
    tabs.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){renderSeason(data.seasonal_calendar.find(function(s){return s.key===b.dataset.key;}));});});
    renderSeason(data.seasonal_calendar[1]);
  }

  function renderDepth(){
    stay.innerHTML=data.stay_logic.map(function(s){
      return '<article class="rh-stay-card"><span>'+esc(s.stance)+'</span><strong>'+esc(s.nights)+'</strong><p>'+esc(s.note)+'</p></article>';
    }).join('');
    access.innerHTML=data.access_logic.map(function(a){
      return '<article><span class="rh-kicker">'+esc(a.stance)+'</span><strong>'+esc(a.mode)+'</strong><p>'+esc(a.note)+'</p></article>';
    }).join('');
  }

  function renderFit(){
    fit.innerHTML=data.traveller_fit.map(function(f){
      return '<article class="rh-fit-card"><span class="rh-fit__label">'+esc(f.fit)+'</span><strong>'+esc(f.type)+'</strong><p>'+esc(f.note)+'</p></article>';
    }).join('');
  }

  function renderRoutes(){
    routes.innerHTML=data.route_shapes.map(function(r){
      return '<article class="rh-route"><span class="rh-kicker">'+esc(r.label)+'</span><h3>'+esc(r.label)+'</h3><p>'+esc(r.note)+'</p><ol>'+r.sequence.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol><small>'+esc(r.best_for.join(' · '))+'</small></article>';
    }).join('');
  }

  function recommendation(){
    if(!answers.nights||!answers.experience||!answers.period||!answers.priority)return;
    var nights=Number(answers.nights),title='',copy='',href='#systems',label='See the four Ruahas →';

    if(nights===2){
      title='Not for two nights.';
      copy='You can do it. You will spend as long getting there as being there. We would give those nights to somewhere closer.';
      href='compose.html';label='Look at the whole country →';
    }else if(nights===3){
      title='Three nights, one camp.';
      copy='It is the least we would do. Stay in one place and choose the best guide you can.';
    }else if(nights===4){
      title='Four nights.';
      copy='Time to drive, time to sit by the river, and one morning on foot if the camp and the season allow it.';
    }else{
      title='Now it is the whole safari.';
      copy='Five nights or more: two camps, real walking, and days that repeat themselves in the best way.';
    }

    if(answers.experience==='repeat'){
      copy+=' You have seen the famous places, so you will know what is different here.';
    }else if(answers.experience==='first'){
      copy+=' For a first safari we would usually go north. Come here first only if quiet matters to you more than the famous names.';
    }

    if(answers.priority==='walking'){
      copy+=' Walking here is reason enough to come, but not every camp does it, and not in every month.';
    }else if(answers.priority==='predators'){
      copy+=' It is very good country for lion, leopard and wild dog. No one can tell you which day.';
    }else if(answers.priority==='quiet'){
      copy+=' There are fewer cars. We will not promise you none.';
    }else if(answers.priority==='species'){
      copy+=' Kudu, sable and roan are here, and most safaris never see one of them.';
    }

    if(answers.period==='nov-jan'||answers.period==='feb-early-mar'){
      copy+=' You are coming in the greener months: fewer animals in one place, more birds, more colour, fewer people.';
    }

    result.innerHTML=
      '<span class="rh-kicker">Our first answer</span>'+
      '<h3>'+esc(title)+'</h3>'+
      '<p>'+esc(copy)+'</p>'+
      '<p>Flights, camps and walks change with the season. We check all three before you book.</p>'+
      '<a href="'+href+'">'+esc(label)+'</a>';
  }

  document.querySelectorAll('.rh-q').forEach(function(q){
    var key=q.dataset.k;
    q.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        answers[key]=b.dataset.v;
        q.querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===b);});
        recommendation();
      });
    });
  });

  fetch((document.documentElement.lang==='es'?'../':'')+'data/ruaha.json',{cache:'no-store'})
    .then(function(r){if(!r.ok)throw new Error('Ruaha data unavailable');return r.json();})
    .then(function(d){data=d;renderNav();renderSeasons();renderDepth();renderFit();renderRoutes();})
    .catch(function(){if(nav)nav.innerHTML='<p style="padding:1rem">This part did not load. Refresh the page, or write to us and we will tell you.</p>';});
})();