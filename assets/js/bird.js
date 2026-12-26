/* The bird speaks only when asked. The ink follows the film, at either speed. */
(function(){
  'use strict';
  var root=document.querySelector('.bd');if(!root)return;
  var v=root.querySelector('video'),call=root.querySelector('.bd-call'),raf=0;
  function ink(){raf=0;if(v.duration)call.style.setProperty('--at',(v.currentTime/v.duration*100)+'%');if(!v.paused&&!v.ended)raf=requestAnimationFrame(ink);}
  function stop(){root.classList.remove('on');call.style.setProperty('--at','100%');}
  function play(rate){v.pause();v.preservesPitch=v.webkitPreservesPitch=v.mozPreservesPitch=false;v.playbackRate=v.defaultPlaybackRate=rate;try{v.currentTime=0;}catch(e){}root.classList.add('on');call.style.setProperty('--at','0%');var p=v.play();if(p&&p.catch)p.catch(stop);}
  v.addEventListener('playing',function(){if(!raf)raf=requestAnimationFrame(ink);});v.addEventListener('ended',stop);
  [].forEach.call(root.querySelectorAll('[data-rate]'),function(b){b.addEventListener('click',function(){play(+b.dataset.rate);});});
  root.querySelector('.bd-pic').addEventListener('click',function(){if(!v.paused&&!v.ended){v.pause();stop();}else play(1);});
})();
