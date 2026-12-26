/* parks.html: two questions, one honest answer, and the runner-up. */
(function(){
  var out=document.getElementById('pkResults'),data,answer={};
  if(!out)return;
  function row(x,first){return '<li><h3><a href="'+x.href+'">'+x.name+'</a></h3><div><p>'+(first?'<strong>What we would choose.</strong> ':'')+x.why+'</p></div></li>';}
  function draw(){
    if(!data)return;
    var list=data.destinations,nights=answer.nights===undefined?null:+answer.nights,note='';
    if(answer.priority||nights!==null){
      var match=list.filter(function(x){return !answer.priority||x.traits.indexOf(answer.priority)>-1;});
      var fit=match.filter(function(x){return nights===null||x.min_nights<=nights;});
      if(!fit.length){note='<p>That needs at least '+Math.min.apply(null,match.map(function(x){return x.min_nights;}))+' nights. If you can find them, go here.</p>';fit=match;}
      list=fit;
    }
    out.innerHTML=note+'<ul class="hs-rows">'+list.map(function(x,i){return row(x,i===0&&list.length<data.destinations.length);}).join('')+'</ul>';
  }
  [].forEach.call(document.querySelectorAll('.pk-q'),function(q){
    q.addEventListener('click',function(e){
      var b=e.target.closest('button');if(!b)return;
      var on=b.getAttribute('aria-pressed')!=='true';
      [].forEach.call(q.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',String(on&&x===b));});
      if(on)answer[q.dataset.k]=b.dataset.v;else delete answer[q.dataset.k];
      draw();
    });
  });
  fetch('data/parks.json').then(function(r){return r.json();}).then(function(d){data=d;draw();}).catch(function(){out.innerHTML='';});
})();
