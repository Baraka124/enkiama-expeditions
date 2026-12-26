/* practical.html: six things to do before the flight, remembered on this device only. */
(function(){
  'use strict';
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;},KEY='enkiama.ready';
  var box=[].slice.call(document.querySelectorAll('.pr-list input')),say=document.getElementById('prCount'),done=[];
  if(!box.length||!say)return;
  try{done=JSON.parse(localStorage.getItem(KEY)||'[]');}catch(e){}
  if(!Array.isArray(done))done=[];
  box.forEach(function(b){b.checked=done.indexOf(b.value)>-1;b.addEventListener('change',show);});
  function show(){
    done=box.filter(function(b){return b.checked;}).map(function(b){return b.value;});
    try{localStorage.setItem(KEY,JSON.stringify(done));}catch(e){}
    var n=done.length;
    say.textContent=!n?T('Six things, and we help with all of them.'):n===box.length?T('All done. Did you really pack the jacket?'):n===1?T('One is done, five to go.'):T('{n} are done, {m} to go.',{n:n,m:box.length-n});
  }
  if(done.length)show();
})();
