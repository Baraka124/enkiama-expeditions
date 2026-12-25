/* Films on the pages about us: load when reached, silent, one button, nothing moves for those who asked for calm. */
(function(){
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches||(navigator.connection&&navigator.connection.saveData);
  [].forEach.call(document.querySelectorAll('.hs-film'),function(f){
    var v=f.querySelector('video'),b=f.querySelector('button'),on=!calm,near=false;
    function run(){if(on&&near){if(!v.src)v.src=v.dataset.src;var p=v.play();if(p&&p.catch)p.catch(function(){});}else v.pause();b.textContent=on?'Pause':'Play';}
    b.hidden=false;b.addEventListener('click',function(){on=!on;near=true;run();});
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){near=e[0].isIntersecting;run();},{threshold:.2}).observe(v);run();
  });
})();
