(function(){
  var data=null;
  var habitatNav=document.getElementById('myHabitatNav');
  var habitatPanel=document.getElementById('myHabitatPanel');
  var seasonTabs=document.getElementById('mySeasonTabs');
  var seasonPanel=document.getElementById('mySeasonPanel');
  var depthGrid=document.getElementById('myDepthGrid');
  var activities=document.getElementById('myActivities');
  var routes=document.getElementById('myRoutes');
  var result=document.getElementById('myResult');
  var answers={};

  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch];});}
  function getHabitat(slug){return data.habitats.find(function(x){return x.slug===slug;});}

  function renderHabitat(x){
    if(!x||!habitatPanel)return;
    document.querySelectorAll('.my-habitat').forEach(function(b){b.classList.toggle('active',b.dataset.slug===x.slug);});
    habitatPanel.innerHTML=
      '<span class="my-habitat__type">'+esc(x.role)+'</span>'+
      '<h3>'+esc(x.name)+'</h3>'+
      '<p class="my-habitat-panel__summary">'+esc(x.summary)+'</p>'+
      '<div class="my-habitat-stats">'+
        '<div class="my-habitat-stat"><span>Come for</span><strong>'+esc(x.strongest_use)+'</strong></div>'+
        '<div class="my-habitat-stat"><span>Wildlife</span><strong>'+esc(x.wildlife)+'</strong></div>'+
        '<div class="my-habitat-stat"><span>How busy</span><strong>'+esc(x.crowd_profile)+'</strong></div>'+
      '</div>'+
      '<div class="my-habitat-grid">'+
        '<div><h4>How it feels</h4><p>'+esc(x.experience)+'</p></div>'+
        '<div><h4>What you give up</h4><p>'+esc(x.tradeoff)+'</p></div>'+
        '<div><h4>Best for</h4><p>'+esc(x.best_for.join(' · '))+'</p></div>'+
        '<div><h4>What we would do</h4><p>Stop if you want a change of pace. Not because it is on everybody’s map.</p></div>'+
      '</div>';
  }

  function renderHabitatNav(){
    habitatNav.innerHTML=data.habitats.map(function(x){
      return '<button class="my-habitat" data-slug="'+esc(x.slug)+'"><div class="my-habitat__top"><span class="my-habitat__name">'+esc(x.name)+'</span><span class="my-habitat__use">'+esc(x.strongest_use)+'</span></div><div class="my-habitat__meta">'+esc(x.role)+'</div></button>';
    }).join('');
    habitatNav.querySelectorAll('.my-habitat').forEach(function(b){
      b.addEventListener('click',function(){renderHabitat(getHabitat(b.dataset.slug));});
    });
    renderHabitat(getHabitat('groundwater-forest'));
  }

  function renderSeason(s){
    document.querySelectorAll('.my-season-tabs button').forEach(function(b){b.classList.toggle('active',b.dataset.key===s.key);});
    seasonPanel.innerHTML=
      '<div class="my-season-panel__left"><span class="my-season__label">'+esc(s.months)+'</span><h3>'+esc(s.ecology)+'</h3></div>'+
      '<div class="my-season-panel__right"><span class="my-season__label">Our advice</span><p>'+esc(s.planning_note)+'</p><p style="margin-top:1.2rem">Flamingo presence, shoreline conditions and visibility change with water levels; tree-climbing lions are never a guaranteed feature.</p></div>';
  }

  function renderSeasons(){
    seasonTabs.innerHTML=data.seasonal_calendar.map(function(s){return '<button data-key="'+esc(s.key)+'">'+esc(s.months)+'</button>';}).join('');
    seasonTabs.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){renderSeason(data.seasonal_calendar.find(function(s){return s.key===b.dataset.key;}));});
    });
    renderSeason(data.seasonal_calendar[2]);
  }

  function renderDepth(){
    depthGrid.innerHTML=data.stay_logic.map(function(s){
      return '<article class="my-depth-card"><span>'+esc(s.stance)+'</span><strong>'+esc(s.shape)+'</strong><p>'+esc(s.note)+'</p></article>';
    }).join('');
    activities.innerHTML=data.activities.map(function(a){
      return '<article><span class="my-kicker">'+esc(a.status)+'</span><strong>'+esc(a.name)+'</strong><p>'+esc(a.note)+'</p></article>';
    }).join('');
  }

  function renderRoutes(){
    routes.innerHTML=data.route_roles.map(function(r){
      return '<article class="my-route"><span class="my-kicker">'+esc(r.label)+'</span><h3>'+esc(r.label)+'</h3><p>'+esc(r.note)+'</p><ol>'+r.sequence.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol><small>'+esc(r.best_for.join(' · '))+'</small></article>';
    }).join('');
  }

  function recommendation(){
    if(!answers.time||!answers.priority||!answers.onward)return;
    var title='',copy='',href='#habitats',label='See the four places →';

    if(answers.time==='half'){
      if(answers.priority==='birding'||answers.priority==='rift'){
        title='Half a day, one thing.';
        copy='Choose the forest or the lake. Half a day is enough for one of them.';
      }else{
        title='Skip it this time.';
        copy='If you want animals and have half a day, give it to Tarangire or Ngorongoro.';
      }
    }else if(answers.time==='full'){
      title='One full day.';
      copy='Forest in the morning, lake in the afternoon, and nobody looking at a watch.';
    }else if(answers.time==='1'){
      title='Sleep nearby.';
      copy='Then you have time for Mto wa Mbu, the birds, the walk in the treetops, and a slow climb to the highlands next day.';
    }else{
      title='Two nights, but only for the valley.';
      copy='The park does not need two nights. The park, the town and the valley together might.';
    }

    if(answers.priority==='birding'){
      copy+=' For birds alone it is worth the stop.';
    }else if(answers.priority==='rift'){
      copy+=' You want to understand the Rift. Stand at the bottom of the wall and look up.';
    }else if(answers.priority==='culture'){
      copy+=' What you are after is in Mto wa Mbu as much as in the park, so leave the car for a few hours.';
    }

    if(answers.onward==='ngorongoro'){
      copy+=' Next comes Ngorongoro: from the hot valley floor to cold forest in one drive.';
      href='ngorongoro.html';label='Continue into Ngorongoro →';
    }else if(answers.onward==='tarangire'){
      copy+=' Tarangire comes next and has the space, so spend your time here on the forest and the lake.';
      href='tarangire.html';label='Continue into Tarangire →';
    }else if(answers.onward==='rift'){
      copy+=' You are going north, so this is the first page of the Rift.';
      href='great-rift.html';label='Continue into the Great Rift →';
    }

    result.innerHTML=
      '<span class="my-kicker">Our first answer</span>'+
      '<h3>'+esc(title)+'</h3>'+
      '<p>'+esc(copy)+'</p>'+
      '<p>Tree-climbing lions, flamingo concentrations and activity availability remain condition-dependent.</p>'+
      '<a href="'+href+'">'+esc(label)+'</a>';
  }

  document.querySelectorAll('.my-q').forEach(function(q){
    var key=q.dataset.k;
    q.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        answers[key]=b.dataset.v;
        q.querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===b);});
        recommendation();
      });
    });
  });

  fetch((document.documentElement.lang==='es'?'../':'')+'data/manyara.json',{cache:'no-store'})
    .then(function(r){if(!r.ok)throw new Error('Manyara data unavailable');return r.json();})
    .then(function(d){data=d;renderHabitatNav();renderSeasons();renderDepth();renderRoutes();})
    .catch(function(){if(habitatNav)habitatNav.innerHTML='<p style="padding:1rem">This part did not load. Refresh the page, or write to us and we will tell you.</p>';});
})();