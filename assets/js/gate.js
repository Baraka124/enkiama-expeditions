/* The founder at Mweka Gate: nothing is loaded until somebody asks to hear him. */
(function(){
  var f=document.querySelector('.ki-gate figure');if(!f)return;
  var v=f.querySelector('video'),b=f.querySelector('button');v.controls=false;b.hidden=false;
  b.addEventListener('click',function(){b.hidden=true;v.controls=true;v.src=v.dataset.src;var p=v.play();if(p&&p.catch)p.catch(function(){});v.focus();});
})();
