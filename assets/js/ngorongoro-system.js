(function(){
  var data=null;
  var contextNav=document.getElementById('ngContextNav');
  var contextPanel=document.getElementById('ngContextPanel');
  var routes=document.getElementById('ngRoutes');
  var factors=document.getElementById('ngFactors');
  var journeys=document.getElementById('ngJourneys');
  var result=document.getElementById('ngResult');
  var answers={};

  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch];});}
  function getContext(slug){return data.contexts.find(function(x){return x.slug===slug;});}

  function renderContext(x){
    if(!x||!contextPanel)return;
    document.querySelectorAll('.ng-context').forEach(function(b){b.classList.toggle('active',b.dataset.slug===x.slug);});
    contextPanel.innerHTML=
      '<span class="ng-context__type">'+esc(x.role)+'</span>'+
      '<h3>'+esc(x.name)+'</h3>'+
      '<p class="ng-context-panel__summary">'+esc(x.summary)+'</p>'+
      '<div class="ng-context-stats">'+
        '<div class="ng-context-stat"><span>Come for</span><strong>'+esc(x.strongest_use)+'</strong></div>'+
        '<div class="ng-context-stat"><span>Experience</span><strong>'+esc(x.experience)+'</strong></div>'+
        '<div class="ng-context-stat"><span>Good to know</span><strong>'+esc(x.planning)+'</strong></div>'+
      '</div>'+
      '<div class="ng-context-grid">'+
        '<div><h4>What lives here</h4><p>'+esc(x.wildlife)+'</p></div>'+
        '<div><h4>What you give up</h4><p>'+esc(x.tradeoff)+'</p></div>'+
        '<div><h4>Best for</h4><p>'+esc(x.best_for.join(' · '))+'</p></div>'+
        '<div><h4>What we would do</h4><p>Add it only if you want it for itself. More Ngorongoro is not better Ngorongoro.</p></div>'+
      '</div>';
  }

  function renderContextNav(){
    contextNav.innerHTML=data.contexts.map(function(x){
      return '<button class="ng-context" data-slug="'+esc(x.slug)+'"><div class="ng-context__top"><span class="ng-context__name">'+esc(x.name)+'</span><span class="ng-context__use">'+esc(x.strongest_use)+'</span></div><div class="ng-context__meta">'+esc(x.role)+'</div></button>';
    }).join('');
    contextNav.querySelectorAll('.ng-context').forEach(function(b){
      b.addEventListener('click',function(){renderContext(getContext(b.dataset.slug));});
    });
    renderContext(getContext('crater-floor'));
  }

  function renderRoutes(){
    routes.innerHTML=data.route_shapes.map(function(r){
      return '<article class="ng-route"><span class="ng-route__label">'+esc(r.minimum_shape)+'</span><h3>'+esc(r.label)+'</h3><p>'+esc(r.note)+'</p><ol>'+r.sequence.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol><small>'+esc(r.best_for.join(' · '))+'</small></article>';
    }).join('');
  }

  function renderFactors(){
    factors.innerHTML=data.planning_factors.map(function(f){
      return '<article class="ng-choice"><span class="ng-choice__label">'+esc(f.label)+'</span><strong>'+esc(f.label)+'</strong><p>'+esc(f.note)+'</p></article>';
    }).join('');
  }

  function renderJourneys(){
    journeys.innerHTML=data.operated_evidence.map(function(j){
      return '<a class="ng-journey" href="'+esc(j.href)+'"><span class="ng-journey__label">'+esc(j.label)+'</span><h3>'+esc(j.title)+'</h3><p>'+esc(j.insight)+'</p><small>See that journey →</small></a>';
    }).join('');
  }

  function recommendation(){
    if(!answers.time||!answers.priority||!answers.onward)return;
    var title='',copy='',href='#contexts',label='See the five places →';

    if(answers.time==='1'){
      title='One morning in the crater.';
      copy='With one night, go down once, early, and do it properly. Then move on without hurrying.';
      if(answers.priority!=='wildlife'){
        copy+=' You are curious about more than the crater. One night is not enough for that. Two would be.';
      }
    }else if(answers.time==='2'){
      if(answers.priority==='walking'){
        title='The crater, then a walk.';
        copy='One morning on the floor, one on foot at Olmoti or Empakaai, if access and rangers allow it that day.';
      }else if(answers.priority==='history'){
        title='The crater, then the footprints.';
        copy='One morning with lions, one at Olduvai with someone who can explain what you are looking at, if your road goes that way.';
      }else if(answers.priority==='culture'){
        title='The crater, and the people around it.';
        copy='Two nights leave time to meet people as well as animals. We arrange it with them, or we do not do it.';
      }else{
        title='One descent, then keep moving.';
        copy='Go down once, enjoy the rim, leave rested. We would rarely spend a second day on the floor.';
      }
    }else{
      if(answers.priority==='walking'){
        title='Stay up in the highlands.';
        copy='With three nights the walking becomes the reason, and the crater one good morning of it.';
      }else if(answers.priority==='history'){
        title='Animals, and very old bones.';
        copy='Three nights give Olduvai and Laetoli a day of their own, not twenty minutes by the road.';
      }else if(answers.priority==='culture'){
        title='Look at who lives here.';
        copy='People, cattle and wild animals share this land, and not always easily. Three nights let you see how.';
      }else{
        title='Do not repeat the crater.';
        copy='With three nights we would add the rim and the highlands, or give a night to the next place.';
      }
    }

    if(answers.onward==='serengeti'){
      copy+=' You go on to the Serengeti, so keep moving west and do not turn back.';
      href='serengeti.html';label='Continue into Serengeti →';
    }else if(answers.onward==='rift'){
      copy+=' You are heading north, so Empakaai and the road down to Natron make more sense than going back the way you came.';
      href='great-rift.html';label='Continue into the Great Rift →';
    }else if(answers.onward==='south'){
      copy+=' You are heading south, so Karatu, Manyara or Tarangire will serve you better than going deeper into the hills.';
      href='manyara.html';label='Continue toward Lake Manyara →';
    }

    result.innerHTML=
      '<span class="ng-kicker">Our first answer</span>'+
      '<h3>'+esc(title)+'</h3>'+
      '<p>'+esc(copy)+'</p>'+
      '<p>Current NCAA access, ranger and site rules should still be checked close to travel.</p>'+
      '<a href="'+href+'">'+esc(label)+'</a>';
  }

  document.querySelectorAll('.ng-q').forEach(function(q){
    var key=q.dataset.k;
    q.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        answers[key]=b.dataset.v;
        q.querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===b);});
        recommendation();
      });
    });
  });

  fetch((document.documentElement.lang==='es'?'../':'')+'data/ngorongoro.json',{cache:'no-store'})
    .then(function(r){if(!r.ok)throw new Error('Ngorongoro data unavailable');return r.json();})
    .then(function(d){data=d;renderContextNav();renderRoutes();renderFactors();renderJourneys();})
    .catch(function(){if(contextNav)contextNav.innerHTML='<p style="padding:1rem">This part did not load. Refresh the page, or write to us and we will tell you.</p>';});
})();