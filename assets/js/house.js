/* Films on the pages about us: load when reached, silent, one button, nothing moves for those who asked for calm. */
(function(){
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches||(navigator.connection&&navigator.connection.saveData);
  [].forEach.call(document.querySelectorAll('.hs-film,.tg-film'),function(f){
    var v=f.querySelector('video'),b=f.querySelector('button'),on=!calm,near=false;
    function run(){if(on&&near){if(!v.src)v.src=v.dataset.src;var p=v.play();if(p&&p.catch)p.catch(function(){});}else v.pause();b.textContent=on?T('Pause'):T('Play');}
    b.hidden=false;b.addEventListener('click',function(){on=!on;near=true;run();});
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){near=e[0].isIntersecting;run();},{threshold:.2}).observe(v);run();
  });
})();
