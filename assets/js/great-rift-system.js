(function(){
  var data=null;
  var nodes=document.getElementById('rgNodes');
  var panel=document.getElementById('rgPanel');
  var routes=document.getElementById('rgRoutes');
  var factors=document.getElementById('rgFactors');
  var result=document.getElementById('rgResult');
  var answers={};

  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch];});}

  function renderNode(x){
    if(!x||!panel)return;
    document.querySelectorAll('.rg-node').forEach(function(b){b.classList.toggle('active',b.dataset.slug===x.slug);});
    var status=x.activity_status==='conditional'
      ? '<div><h4>Availability</h4><p>Conditional. Current volcanic, route and local safety conditions must be checked close to travel.</p></div>'
      : '<div><h4>Why stop</h4><p>'+esc(x.fit)+'</p></div>';
    panel.innerHTML=
      '<span class="rg-node__type">'+esc(x.role)+'</span>'+
      '<h3>'+esc(x.name)+'</h3>'+
      '<p class="rg-panel__summary">'+esc(x.summary)+'</p>'+
      '<div class="rg-panel__grid">'+
        '<div><h4>What it gives you</h4><p>'+esc(x.fit)+'</p></div>'+
        status+
      '</div>';
  }

  function renderNodes(){
    nodes.innerHTML=data.core_places.map(function(x){
      return '<button class="rg-node" data-slug="'+esc(x.slug)+'"><div class="rg-node__top"><span class="rg-node__name">'+esc(x.name)+'</span><span class="rg-node__role">'+esc(x.type)+'</span></div><span class="rg-node__type">'+esc(x.role)+'</span></button>';
    }).join('');
    nodes.querySelectorAll('.rg-node').forEach(function(b){
      b.addEventListener('click',function(){renderNode(data.core_places.find(function(x){return x.slug===b.dataset.slug;}));});
    });
    renderNode(data.core_places[0]);
  }

  function renderRoutes(){
    routes.innerHTML=data.journey_directions.map(function(r){
      return '<article class="rg-route"><span>'+esc(r.days)+'</span><h3>'+esc(r.label)+'</h3><p>'+esc(r.best_for.join(' · '))+'</p><ol>'+r.sequence.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol><small>Onward: '+esc(r.onward.join(' · '))+'</small></article>';
    }).join('');
  }

  function renderFactors(){
    factors.innerHTML=data.decision_factors.map(function(f){
      return '<article class="rg-choice"><span class="rg-choice__label">'+esc(f.label)+'</span><strong>'+esc(f.label)+'</strong><p>'+esc(f.note)+'</p></article>';
    }).join('');
  }

  function recommendation(){
    if(!answers.time||!answers.pull||!answers.comfort)return;
    var title,copy,href,label;
    if(answers.time==='one'){
      title='Not this time.';
      copy='With one day you would see the inside of a car. Leave Natron for a journey that has room for it.';
      href='compose.html';label='Look at the whole country →';
    }else if(answers.comfort==='avoid'&&answers.time!=='four'){
      title='Stay on the edge of it.';
      copy='You would like the place and hate the road. Ngorongoro, Manyara or the foothills of Kilimanjaro are kinder to your back.';
      href='ngorongoro.html';label='Explore the highlands instead →';
    }else if(answers.pull==='lengai'){
      title='Build around Natron, not only the climb.';
      copy='Lengai is an active volcano and may be closed to climbers when you arrive. Come for the lake and the valley, and take the climb as a gift if it is open.';
      href='#corridor';label='Read about Lengai →';
    }else if(answers.time==='four'){
      title='Yes. Give it four days.';
      copy='Time for Engaruka, for Natron and for the people who live between them, with the slow afternoons the heat asks for.';
      href='trip.html?slug=july-five-travellers-2026';label='See how Natron worked in July 2026 →';
    }else{
      title='Two or three days can work.';
      copy='Enough for the lake and one other stop, if the road is good that week. Do not try to see everything.';
      href='#corridor';label='See the four stops →';
    }
    result.innerHTML='<span class="rg-kicker">Our first answer</span><h3>'+esc(title)+'</h3><p>'+esc(copy)+'</p><a href="'+href+'">'+esc(label)+'</a>';
  }

  document.querySelectorAll('.rg-q').forEach(function(q){
    var key=q.dataset.k;
    q.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        answers[key]=b.dataset.v;
        q.querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===b);});
        recommendation();
      });
    });
  });

  fetch((document.documentElement.lang==='es'?'../':'')+'data/great-rift.json',{cache:'no-store'})
    .then(function(r){if(!r.ok)throw new Error('Great Rift data unavailable');return r.json();})
    .then(function(d){data=d;renderNodes();renderRoutes();renderFactors();})
    .catch(function(){
      if(nodes)nodes.innerHTML='<p style="padding:1rem">This part did not load. Refresh the page, or write to us and we will tell you.</p>';
    });
})();