/* One journey runs through the home page: the sentence at the top, the land, and the month all speak of the same one. */
(function(){
  'use strict';
  var P=document.getElementById('hkPull'),W=document.getElementById('hkTime'),M=document.getElementById('hkMonth');if(!P||!W||!M)return;
  function tell(){mirror();dispatchEvent(new CustomEvent('enkiama:trip',{detail:{pull:P.value,time:W.value,month:parseInt(M.value,16)}}));}
  function label(s){s.previousElementSibling.textContent=s.options[s.selectedIndex].text;}
  /* somebody who kept a journey begins from that one */
  try{var k=JSON.parse(localStorage.getItem('enkiama.kept')||'null'),c=k&&/^1([0-3])([0-2])([0-9a-c])/.exec(k.code||'');if(c){P.value=c[1];W.value=c[2];M.value=c[3];[P,W,M].forEach(label);}}catch(e){}
  /* the same three words stand again beside the land */
  var L=['ldPull','ldTime','ldMonth'].map(function(i){return document.getElementById(i);});
  function mirror(){[P,W,M].forEach(function(s,i){if(L[i]&&L[i].value!==s.value){L[i].value=s.value;}if(L[i])label(L[i]);});}
  L.forEach(function(s,i){if(s)s.addEventListener('change',function(){var t=[P,W,M][i];t.value=s.value;label(t);tell();});});
  [P,W,M].forEach(function(s){s.addEventListener('change',tell);});
  addEventListener('enkiama:month',function(e){M.value=e.detail.toString(16);label(M);tell();});
  addEventListener('pageshow',function(e){if(e.persisted)tell();});
  tell();
})();
