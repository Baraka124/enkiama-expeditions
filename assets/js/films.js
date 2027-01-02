/* Films on the place pages load when reached, play silently, and stop with one button. Nothing moves for those who asked for calm. */
(function(){
  'use strict';
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches||(navigator.connection&&navigator.connection.saveData);
  [].forEach.call(document.querySelectorAll('.fm'),function(root){
    var V=[].slice.call(root.querySelectorAll('video')),b=root.querySelector('button'),on=!calm;
    function run(v){if(on&&v.near){if(!v.getAttribute('src'))v.src=v.dataset.src;var p=v.play();if(p&&p.catch)p.catch(function(){});}else v.pause();}
    function all(){V.forEach(run);b.textContent=document.documentElement.lang==='es'?(on?'Pausa':'Reproducir'):(on?'Pause':'Play');}
    var io=new IntersectionObserver(function(e){e.forEach(function(x){x.target.near=x.isIntersecting;run(x.target);});},{threshold:.2});
    V.forEach(function(v){io.observe(v);});b.hidden=false;b.addEventListener('click',function(){on=!on;all();});all();
  });
})();
