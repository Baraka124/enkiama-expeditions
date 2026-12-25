/* Route line: choose a stop on the altitude profile; the photograph and note follow. */
(function(){
  var root=document.getElementById('routeLine');
  if(!root) return;
  var stops=[].slice.call(root.querySelectorAll('.rl-stop'));
  var photos=[].slice.call(root.querySelectorAll('.rl-photos img'));
  var notes=[].slice.call(root.querySelectorAll('.rl-notes li'));
  root.classList.add('rl-ready');
  function go(i,focus){
    [stops,photos,notes].forEach(function(set){set.forEach(function(el,n){el.classList.toggle('on',n===i);});});
    stops.forEach(function(b,n){b.setAttribute('aria-pressed',n===i?'true':'false');});
    if(focus) stops[i].focus();
  }
  stops.forEach(function(b,i){
    b.addEventListener('click',function(){go(i);});
    b.addEventListener('keydown',function(e){
      var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
      if(!d) return;
      e.preventDefault(); go((i+d+stops.length)%stops.length,true);
    });
  });
  /* the line travels by itself once, until someone takes over */
  var timer=0,touched=false;
  function stop(){touched=true;clearInterval(timer);}
  ['pointerdown','keydown'].forEach(function(t){root.addEventListener(t,stop);});
  if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    var at=0,play=new IntersectionObserver(function(en){
      clearInterval(timer);
      if(touched||!en[0].isIntersecting) return;
      timer=setInterval(function(){
        if(at>=stops.length-1){stop();play.disconnect();return;}
        go(++at);
      },2600);
    },{threshold:.55});
    play.observe(root.querySelector('.rl-stage'));
  }
  /* fetch the other photographs only once the section is near */
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(en){
      if(!en[0].isIntersecting) return;
      photos.forEach(function(p){p.loading='eager';}); io.disconnect();
    },{rootMargin:'600px 0px'});
    io.observe(root);
  }
})();
