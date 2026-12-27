(function(){
  var data=null;
  var nav=document.getElementById('mhSystemNav');
  var panel=document.getElementById('mhSystemPanel');
  var tabs=document.getElementById('mhSeasonTabs');
  var seasonPanel=document.getElementById('mhSeasonPanel');
  var stay=document.getElementById('mhStayGrid');
  var access=document.getElementById('mhAccess');
  var health=document.getElementById('mhHealthGrid');
  var fit=document.getElementById('mhFitGrid');
  var routes=document.getElementById('mhRoutes');
  var result=document.getElementById('mhResult');
  var answers={};

  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch];});}
  function getSystem(slug){return data.systems.find(function(x){return x.slug===slug;});}

  function renderSystem(x){
    if(!x||!panel)return;
    document.querySelectorAll('.mh-system').forEach(function(b){b.classList.toggle('active',b.dataset.slug===x.slug);});
    panel.innerHTML=
      '<span class="mh-system__type">'+esc(x.role)+'</span>'+
      '<h3>'+esc(x.name)+'</h3>'+
      '<p class="mh-system-panel__summary">'+esc(x.summary)+'</p>'+
      '<div class="mh-system-stats">'+
        '<div class="mh-system-stat"><span>Best time</span><strong>'+esc(x.strongest_window)+'</strong></div>'+
        '<div class="mh-system-stat"><span>What lives here</span><strong>'+esc(x.wildlife)+'</strong></div>'+
        '<div class="mh-system-stat"><span>Good to know</span><strong>'+esc(x.planning)+'</strong></div>'+
      '</div>'+
      '<div class="mh-system-grid">'+
        '<div><h4>How it feels</h4><p>'+esc(x.experience)+'</p></div>'+
        '<div><h4>What you give up</h4><p>'+esc(x.tradeoff)+'</p></div>'+
        '<div><h4>Best for</h4><p>'+esc(x.best_for.join(' · '))+'</p></div>'+
        '<div><h4>What we would do</h4><p>Stay long enough for more than one morning in the forest and one afternoon in the water.</p></div>'+
      '</div>';
  }

  function renderNav(){
    nav.innerHTML=data.systems.map(function(x){
      return '<button class="mh-system" data-slug="'+esc(x.slug)+'"><div class="mh-system__top"><span class="mh-system__name">'+esc(x.name)+'</span><span class="mh-system__window">'+esc(x.strongest_window)+'</span></div><div class="mh-system__meta">'+esc(x.role)+'</div></button>';
    }).join('');
    nav.querySelectorAll('.mh-system').forEach(function(b){b.addEventListener('click',function(){renderSystem(getSystem(b.dataset.slug));});});
    renderSystem(getSystem('chimpanzee-trekking'));
  }

  function renderSeason(s){
    document.querySelectorAll('.mh-season-tabs button').forEach(function(b){b.classList.toggle('active',b.dataset.key===s.key);});
    seasonPanel.innerHTML=
      '<div class="mh-season-panel__left"><span class="mh-season__label">'+esc(s.months)+'</span><h3>'+esc(s.ecology)+'</h3></div>'+
      '<div class="mh-season-panel__right"><span class="mh-season__label">Our advice</span><p>'+esc(s.planning_note)+'</p></div>';
  }

  function renderSeasons(){
    tabs.innerHTML=data.seasonal_calendar.map(function(s){return '<button data-key="'+esc(s.key)+'">'+esc(s.months)+'</button>';}).join('');
    tabs.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){renderSeason(data.seasonal_calendar.find(function(s){return s.key===b.dataset.key;}));});});
    renderSeason(data.seasonal_calendar[0]);
  }

  function renderDepth(){
    stay.innerHTML=data.stay_logic.map(function(s){
      return '<article class="mh-stay-card"><span>'+esc(s.stance)+'</span><strong>'+esc(s.nights)+'</strong><p>'+esc(s.note)+'</p></article>';
    }).join('');
    access.innerHTML=data.access_logic.map(function(a){
      return '<article><span class="mh-kicker">'+esc(a.stance)+'</span><strong>'+esc(a.mode)+'</strong><p>'+esc(a.note)+'</p></article>';
    }).join('');
  }

  function renderHealth(){
    health.innerHTML=data.health_protocol.map(function(h){
      return '<article class="mh-health-card"><span class="mh-health__label">'+esc(h.item)+'</span><strong>'+esc(h.rule)+'</strong><p>'+esc(h.reason)+'</p></article>';
    }).join('');
  }

  function renderFit(){
    fit.innerHTML=data.traveller_fit.map(function(f){
      return '<article class="mh-fit-card"><span class="mh-fit__label">'+esc(f.fit)+'</span><strong>'+esc(f.type)+'</strong><p>'+esc(f.note)+'</p></article>';
    }).join('');
  }

  function renderRoutes(){
    routes.innerHTML=data.route_shapes.map(function(r){
      return '<article class="mh-route"><span class="mh-kicker">'+esc(r.label)+'</span><h3>'+esc(r.label)+'</h3><p>'+esc(r.note)+'</p><ol>'+r.sequence.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol><small>'+esc(r.best_for.join(' · '))+'</small></article>';
    }).join('');
  }

  function recommendation(){
    if(!answers.nights||!answers.fitness||!answers.priority||!answers.experience)return;
    var nights=Number(answers.nights),title='',copy='',href='#systems',label='See the four Mahales →';

    if(nights===2){
      title='Next time.';
      copy='With two nights, one bad morning is the whole trip. It is too far to come for that.';
      href='compose.html';label='Look at the whole country →';
    }else if(nights===3){
      title='Three nights, for the chimpanzees.';
      copy='Go up every morning you can and leave the rest for another life.';
    }else if(nights===4){
      title='Four nights.';
      copy='More than one chance to find them, and time to be in the lake, not only cross it.';
    }else{
      title='Five nights. Now it is an expedition.';
      copy='Forest, lake, a longer walk, a day of nothing. No single morning has to be perfect.';
    }

    if(answers.fitness==='avoid'){
      title='We would send you somewhere else.';
      copy='To see the chimpanzees you must climb, in heat, on steep paths. If you do not want that, there is no other way to do it.';
      href='compose.html';label='See other journeys →';
    }else if(answers.fitness==='moderate'){
      copy+=' Some days the walk is short. Some days it is not. Nobody knows at breakfast.';
    }

    if(answers.priority==='chimps'){
      copy+=' You are coming for the chimpanzees. We plan everything around them, and they are free to ignore it.';
    }else if(answers.priority==='lake'){
      copy+=' You want the lake as well, and after the forest there is no better place to end up.';
    }else if(answers.priority==='hiking'){
      copy+=' The longer mountain walks need extra days, and we check the paths first.';
    }else{
      copy+=' Nothing here looks like the safari you had in mind. That is the reason to come.';
    }

    if(answers.experience==='repeat'){
      copy+=' You know Tanzania already. This will feel like another country.';
    }else if(answers.experience==='first'){
      copy+=' For a first journey, come only if the chimpanzees are the dream. It does not fit at the end of a northern safari.';
    }

    result.innerHTML=
      '<span class="mh-kicker">Our first answer</span>'+
      '<h3>'+esc(title)+'</h3>'+
      '<p>'+esc(copy)+'</p>'+
      '<p>If you develop cold or flu symptoms, chimp trekking should be skipped. Current ranger, viewing, access and lodge rules must be checked close to travel.</p>'+
      '<a href="'+href+'">'+esc(label)+'</a>';
  }

  document.querySelectorAll('.mh-q').forEach(function(q){
    var key=q.dataset.k;
    q.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        answers[key]=b.dataset.v;
        q.querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===b);});
        recommendation();
      });
    });
  });

  fetch((document.documentElement.lang==='es'?'../':'')+'data/mahale.json',{cache:'no-store'})
    .then(function(r){if(!r.ok)throw new Error('Mahale data unavailable');return r.json();})
    .then(function(d){data=d;renderNav();renderSeasons();renderDepth();renderHealth();renderFit();renderRoutes();})
    .catch(function(){if(nav)nav.innerHTML='<p style="padding:1rem">This part did not load. Refresh the page, or write to us and we will tell you.</p>';});
})();