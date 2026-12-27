(function(){
  var data=null;
  var landNav=document.getElementById('tgLandNav');
  var landPanel=document.getElementById('tgLandPanel');
  var seasonTabs=document.getElementById('tgSeasonTabs');
  var seasonPanel=document.getElementById('tgSeasonPanel');
  var stayGrid=document.getElementById('tgStayGrid');
  var activities=document.getElementById('tgActivities');
  var journeys=document.getElementById('tgJourneys');
  var result=document.getElementById('tgResult');
  var answers={};

  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch];});}
  function getLand(slug){return data.landscapes.find(function(x){return x.slug===slug;});}

  function renderLand(x){
    if(!x||!landPanel)return;
    document.querySelectorAll('.tg-land').forEach(function(b){b.classList.toggle('active',b.dataset.slug===x.slug);});
    landPanel.innerHTML=
      '<span class="tg-land__type">'+esc(x.role)+'</span>'+
      '<h3>'+esc(x.name)+'</h3>'+
      '<p class="tg-land-panel__summary">'+esc(x.summary)+'</p>'+
      '<div class="tg-land-stats">'+
        '<div class="tg-land-stat"><span>Best time</span><strong>'+esc(x.strongest_window)+'</strong></div>'+
        '<div class="tg-land-stat"><span>Animals</span><strong>'+esc(x.wildlife)+'</strong></div>'+
        '<div class="tg-land-stat"><span>How busy</span><strong>'+esc(x.crowd_profile)+'</strong></div>'+
      '</div>'+
      '<div class="tg-land-grid">'+
        '<div><h4>How it feels</h4><p>'+esc(x.experience)+'</p></div>'+
        '<div><h4>What you give up</h4><p>'+esc(x.tradeoff)+'</p></div>'+
        '<div><h4>Best for</h4><p>'+esc(x.best_for.join(' · '))+'</p></div>'+
        '<div><h4>What we would do</h4><p>Choose it if your camp is close to it. A long drive to reach it costs you the good hours.</p></div>'+
      '</div>';
  }

  function renderLandNav(){
    landNav.innerHTML=data.landscapes.map(function(x){
      return '<button class="tg-land" data-slug="'+esc(x.slug)+'"><div class="tg-land__top"><span class="tg-land__name">'+esc(x.name)+'</span><span class="tg-land__window">'+esc(x.strongest_window)+'</span></div><div class="tg-land__meta">'+esc(x.role)+'</div></button>';
    }).join('');
    landNav.querySelectorAll('.tg-land').forEach(function(b){
      b.addEventListener('click',function(){renderLand(getLand(b.dataset.slug));});
    });
    renderLand(getLand('river-corridor'));
  }

  function renderSeason(s){
    document.querySelectorAll('.tg-season-tabs button').forEach(function(b){b.classList.toggle('active',b.dataset.key===s.key);});
    seasonPanel.innerHTML=
      '<div class="tg-season-panel__left"><span class="tg-season__label">'+esc(s.months)+'</span><h3>'+esc(s.landscape)+'</h3><p>'+esc(s.wildlife_pattern)+'</p></div>'+
      '<div class="tg-season-panel__right"><span class="tg-season__label">Our advice</span><p>'+esc(s.planning_note)+'</p></div>';
  }

  function renderSeasons(){
    seasonTabs.innerHTML=data.seasonal_calendar.map(function(s){return '<button data-key="'+esc(s.key)+'">'+esc(s.months)+'</button>';}).join('');
    seasonTabs.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){renderSeason(data.seasonal_calendar.find(function(s){return s.key===b.dataset.key;}));});
    });
    renderSeason(data.seasonal_calendar[2]);
  }

  function renderStayActivities(){
    stayGrid.innerHTML=data.stay_logic.map(function(s){
      return '<article class="tg-stay-card"><span>'+esc(s.stance)+'</span><strong>'+esc(s.nights)+'</strong><p>'+esc(s.note)+'</p></article>';
    }).join('');
    activities.innerHTML=data.activities.map(function(a){
      return '<article><span class="tg-kicker">'+esc(a.status)+'</span><strong>'+esc(a.name)+'</strong><p>'+esc(a.note)+'</p></article>';
    }).join('');
  }

  function renderJourneys(){
    journeys.innerHTML=data.operated_evidence.map(function(j){
      return '<a class="tg-journey" href="'+esc(j.href)+'"><span class="tg-journey__label">'+esc(j.label)+'</span><h3>'+esc(j.title)+'</h3><p>'+esc(j.insight)+'</p><small>See that journey →</small></a>';
    }).join('');
  }

  function recommendation(){
    if(!answers.period||!answers.time||!answers.priority)return;
    var title,copy,href='#landscapes',label='See the four Tarangires →';
    var dry=answers.period==='jun-jul'||answers.period==='aug-oct';
    var green=answers.period==='mar-may'||answers.period==='nov-dec';

    if(answers.time==='day'){
      title='A day, and only the north.';
      copy='A day trip is fine. You will see the river, the baobabs and probably elephants. You will not see Tarangire at six in the morning.';
    }else if(answers.time==='1'){
      title='Stay one night. It changes everything.';
      copy='One evening and one dawn are worth more than two middays. Sleep close, or you will spend them on the road.';
    }else if(answers.time==='2'){
      title='Two nights.';
      copy='Time to go back to the river, and time to reach Silale. This is what we would choose for most people.';
    }else{
      title='Then do not leave.';
      copy='Three nights or more open the quiet south, the birds, and walks or night drives where they are allowed.';
    }

    if(dry&&answers.priority==='elephants'){
      title='Go to the river and wait.';
      copy+=' You want elephants and you are coming in the dry months. That is the best match this park has.';
    }
    if(answers.priority==='birding'){
      copy+=' For birds, the green months are better than the famous ones, above all near the swamps.';
    }
    if(answers.priority==='quiet'&&answers.time==='3'){
      copy+=' You want quiet, so go past the northern loops, to Silale or the south, if the road is good.';
    }
    if(green&&answers.priority==='elephants'){
      copy+=' In the green months the elephants spread out. Do not expect the crowds of them you would see from August to October.';
    }

    result.innerHTML=
      '<span class="tg-kicker">Our first answer</span>'+
      '<h3>'+esc(title)+'</h3>'+
      '<p>'+esc(copy)+'</p>'+
      '<p>This is route guidance, not a wildlife guarantee. Exact conditions still depend on rainfall, water and current road access.</p>'+
      '<a href="'+href+'">'+esc(label)+'</a>';
  }

  document.querySelectorAll('.tg-q').forEach(function(q){
    var key=q.dataset.k;
    q.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        answers[key]=b.dataset.v;
        q.querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===b);});
        recommendation();
      });
    });
  });

  fetch((document.documentElement.lang==='es'?'../':'')+'data/tarangire.json',{cache:'no-store'})
    .then(function(r){if(!r.ok)throw new Error('Tarangire data unavailable');return r.json();})
    .then(function(d){data=d;renderLandNav();renderSeasons();renderStayActivities();renderJourneys();})
    .catch(function(){if(landNav)landNav.innerHTML='<p style="padding:1rem">This part did not load. Refresh the page, or write to us and we will tell you.</p>';});
})();