(function(){
  var data=null;
  var nav=document.getElementById('stLayerNav');
  var panel=document.getElementById('stLayerPanel');
  var timeGrid=document.getElementById('stTimeGrid');
  var modes=document.getElementById('stModes');
  var routes=document.getElementById('stRoutes');
  var result=document.getElementById('stResult');
  var answers={};

  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch];});}
  function getLayer(slug){return data.city_layers.find(function(x){return x.slug===slug;});}

  function renderLayer(x){
    if(!x||!panel)return;
    document.querySelectorAll('.st-layer').forEach(function(b){b.classList.toggle('active',b.dataset.slug===x.slug);});
    panel.innerHTML=
      '<span class="st-layer__type">'+esc(x.role)+'</span>'+
      '<h3>'+esc(x.name)+'</h3>'+
      '<p class="st-layer-panel__summary">'+esc(x.summary)+'</p>'+
      '<div class="st-layer-stats">'+
        '<div class="st-layer-stat"><span>Come for</span><strong>'+esc(x.strongest_use)+'</strong></div>'+
        '<div class="st-layer-stat"><span>What to notice</span><strong>'+esc(x.what_to_notice)+'</strong></div>'+
        '<div class="st-layer-stat"><span>Experience</span><strong>'+esc(x.experience)+'</strong></div>'+
      '</div>'+
      '<div class="st-layer-grid">'+
        '<div><h4>Best for</h4><p>'+esc(x.best_for.join(' · '))+'</p></div>'+
        '<div><h4>What you give up</h4><p>'+esc(x.tradeoff)+'</p></div>'+
        '<div><h4>Take a guide</h4><p>For the history, yes. Then say goodbye and get lost by yourself.</p></div>'+
        '<div><h4>What we would do</h4><p>Do not collect monuments. Choose one thing and follow it down the lanes.</p></div>'+
      '</div>';
  }

  function renderNav(){
    nav.innerHTML=data.city_layers.map(function(x){
      return '<button class="st-layer" data-slug="'+esc(x.slug)+'"><div class="st-layer__top"><span class="st-layer__name">'+esc(x.name)+'</span><span class="st-layer__use">'+esc(x.strongest_use)+'</span></div><div class="st-layer__meta">'+esc(x.role)+'</div></button>';
    }).join('');
    nav.querySelectorAll('.st-layer').forEach(function(b){b.addEventListener('click',function(){renderLayer(getLayer(b.dataset.slug));});});
    renderLayer(getLayer('urban-fabric'));
  }

  function renderTimeModes(){
    timeGrid.innerHTML=data.time_shapes.map(function(t){
      return '<article class="st-time-card"><span>'+esc(t.stance)+'</span><strong>'+esc(t.shape)+'</strong><p>'+esc(t.note)+'</p></article>';
    }).join('');
    modes.innerHTML=data.visit_modes.map(function(m){
      return '<article><span class="st-kicker">'+esc(m.status)+'</span><strong>'+esc(m.name)+'</strong><p>'+esc(m.note)+'</p></article>';
    }).join('');
  }

  function renderRoutes(){
    routes.innerHTML=data.route_shapes.map(function(r){
      return '<article class="st-route"><span class="st-kicker">'+esc(r.label)+'</span><h3>'+esc(r.label)+'</h3><p>'+esc(r.note)+'</p><ol>'+r.sequence.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol><small>'+esc(r.best_for.join(' · '))+'</small></article>';
    }).join('');
  }

  function recommendation(){
    if(!answers.time||!answers.interest||!answers.guide||!answers.onward)return;
    var title='',copy='',href='#layers',label='See the five Stone Towns →';

    if(answers.time==='hours'){
      title='A few hours, one story.';
      copy='Three or four hours are enough for one good walk with a guide. You will not have seen the town, and that is fine.';
    }else if(answers.time==='1'){
      title='One night.';
      copy='A walk with a guide, an evening by the sea, a morning on your own. Then the beach.';
    }else if(answers.time==='2'){
      title='Two nights.';
      copy='One day for the history. One for food, markets and wrong turns.';
    }else{
      title='Three nights, if you love cities.';
      copy='Stay longer for the buildings, the food, the photography or the archives. Not just to fill the week.';
    }

    if(answers.interest==='history'){
      copy+=' You asked for the history, so the guide will speak plainly about the slave trade as well as the cloves.';
    }else if(answers.interest==='architecture'){
      copy+=' Look at the doors, then ask who paid for them.';
    }else if(answers.interest==='food'){
      copy+=' Keep the evenings free. When the heat drops, everyone goes down to the sea.';
    }else{
      copy+=' An easy walk is enough if you mainly want the beach.';
    }

    if(answers.guide==='guided'){
      copy+=' Start with a guide, and keep a few hours with nobody talking.';
    }else if(answers.guide==='mix'){
      copy+=' Guide first, then alone. It is the right order.';
    }else{
      copy+=' Alone is lovely. You will walk past half of it without knowing.';
    }

    if(answers.onward==='north'){
      copy+=' Then north, where the tide troubles you least.';
      href='zanzibar.html#zones';label='Compare the north coast →';
    }else if(answers.onward==='east'){
      copy+=' Then east, from narrow lanes to a beach that goes on and on at low tide.';
      href='zanzibar.html#zones';label='Compare the east coast →';
    }else if(answers.onward==='depart'||answers.onward==='none'){
      copy+=' You have no beach after it, so give the town the time you would have given the sea.';
    }

    result.innerHTML=
      '<span class="st-kicker">Our first answer</span>'+
      '<h3>'+esc(title)+'</h3>'+
      '<p>'+esc(copy)+'</p>'+
      '<p>Major-site access and conservation work can change, so specific interiors should be checked close to travel rather than hard-coded into the itinerary.</p>'+
      '<a href="'+href+'">'+esc(label)+'</a>';
  }

  document.querySelectorAll('.st-q').forEach(function(q){
    var key=q.dataset.k;
    q.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        answers[key]=b.dataset.v;
        q.querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===b);});
        recommendation();
      });
    });
  });

  fetch((document.documentElement.lang==='es'?'../':'')+'data/stonetown.json',{cache:'no-store'})
    .then(function(r){if(!r.ok)throw new Error('Stone Town data unavailable');return r.json();})
    .then(function(d){data=d;renderNav();renderTimeModes();renderRoutes();})
    .catch(function(){if(nav)nav.innerHTML='<p style="padding:1rem">This part did not load. Refresh the page, or write to us and we will tell you.</p>';});
})();