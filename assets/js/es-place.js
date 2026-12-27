/* Spanish for the pages whose simulations and choosers write their own words.
   The page carries window.EnkPlace (English to Spanish, put there by scripts/build_es.py from i18n/es.txt).
   Whatever a script writes, in the page or on a canvas, is said in Spanish before it is painted. */
(function(){
  'use strict';
  var D=window.EnkPlace||{},said=Object.create(null),last=new WeakMap(),MON=/^(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)$/;
  var parts=Object.keys(D).filter(function(k){return k.length>11||MON.test(D[k])||/^(You|Today)$/.test(k)===false&&/^, /.test(k);}).sort(function(a,b){return b.length-a.length;});
  var find=parts.length&&new RegExp('(^|[^A-Za-z])('+parts.map(function(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}).join('|')+')(?![A-Za-z])','g');
  function numbers(s){return s.replace(/(\d),(?=\d{3}\b)/g,'$1.').replace(/(\d)\.(\d{1,2})(?!\d)(?= ?(m|cm|km|kg|°|%|million|millones))/g,'$1,$2');}
  function say(raw){
    if(!raw||!/[A-Za-z]{2}|\d[,.]\d/.test(raw))return raw;
    if(raw in said)return said[raw];
    var m0,core=raw.trim().replace(/\s+/g,' '),head=raw.match(/^\s*/)[0],tail=raw.match(/\s*$/)[0],out;
    if(D[core]!==undefined){out=D[core];if(MON.test(out))out=out.charAt(0).toUpperCase()+out.slice(1);}
    else if(core.indexOf(' · ')>-1&&core.split(' · ').some(function(x){return D[x]!==undefined;}))out=core.split(' · ').map(function(x){return say(x);}).join(' · ');
    /* the few shapes that carry a number or a name inside */
    else if(/\.$/.test(core)&&D[core.slice(0,-1)]!==undefined)out=D[core.slice(0,-1)]+'.';
    else if((m0=core.match(/^Onward: (.+)$/)))out='Después: '+say(m0[1]);
    else if((m0=core.match(/^([\d,.]+) (million )?years(?:, opened by (.+))?$/)))out=(m0[2]?m0[1].replace(/\.0$/,'').replace('.',','):numbers(m0[1]))+(m0[2]?(m0[1]==='1'?' millón de':' millones de'):'')+' años'+(m0[3]?', '+numbers(m0[3])+' de grieta':'');
    else if((m0=core.match(/^(\d+), in (\d{4})$/)))out=m0[1]+', en '+m0[2];
    else if((m0=core.match(/^(\d+) days$/)))out=m0[1]+' días';
    else if((m0=core.match(/^(\d+)-day (.+)$/)))out=m0[2]+', en '+m0[1]+' días';
    else if((m0=core.match(/^Night (\d+) of (\d+)$/)))out='Noche '+m0[1]+' de '+m0[2];
    else if((m0=core.match(/^(\d+) of (\d+)$/)))out=m0[1]+' de '+m0[2];
    else if((m0=core.match(/^(See the whole|The whole|Full) (.+) route( →)?$/)))out=(m0[1]==='See the whole'?'Ver la ruta ':'La ruta ')+m0[2]+' entera'+(m0[3]||'');
    else if((m0=core.match(/^(.+) Route on Kilimanjaro — Enkiama$/)))out='Ruta '+m0[1]+' del Kilimanjaro: Enkiama';
    else if((m0=core.match(/^Night (\d+), (.+?), ([\d,]+) metres(.*)$/)))out='Noche '+m0[1]+', '+m0[2]+', '+numbers(m0[3])+' metros'+(m0[4]?say(m0[4]):'');
    else if((m0=core.match(/^([\d,]+) metres\. (.+)$/)))out=numbers(m0[1])+' metros. '+say(m0[2]);
    else if((m0=core.match(/^(.+) approach$/)))out=say(m0[1]);
    else if(/^\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)$/.test(core))out=core.replace(/[A-Z]\w+/,function(m){return {Jan:'ene',Feb:'feb',Mar:'mar',Apr:'abr',May:'may',Jun:'jun',Jul:'jul',Aug:'ago',Sep:'sep',Sept:'sep',Oct:'oct',Nov:'nov',Dec:'dic'}[m];});
    else out=numbers(find?core.replace(find,function(m,a,k){return a+D[k];}):core);
    out=out.replace(/^(Open|Review) (?=.*→$)/,'Ver ');
    if(Object.keys(said).length<4000)said[raw]=head+out+tail;
    return head+out+tail;
  }
  function text(n){
    if(last.get(n)===n.data||!n.parentNode||n.parentNode.closest&&n.parentNode.closest('[data-raw]')||/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName))return;
    var s=say(n.data);last.set(n,s);if(s!==n.data)n.data=s;
  }
  function label(e){['aria-label','aria-valuetext','title','alt'].forEach(function(a){var v=e.getAttribute(a),s;if(v&&(s=say(v))!==v)e.setAttribute(a,s);});}
  function all(n){
    if(n.nodeType===3)return text(n);if(n.nodeType!==1)return;
    label(n);var w=document.createTreeWalker(n,5);while(w.nextNode()){var x=w.currentNode;if(x.nodeType===3)text(x);else label(x);}
  }
  var eye=new MutationObserver(function(L){L.forEach(function(m){if(m.type==='childList')[].forEach.call(m.addedNodes,all);else if(m.type==='characterData')text(m.target);else label(m.target);});}),only=window.EnkPlaceRoot?[].slice.call(document.querySelectorAll(window.EnkPlaceRoot)):[document.querySelector('main')||document.body];
  only.forEach(function(n){eye.observe(n,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','aria-valuetext','title','alt']});if(window.EnkPlaceRoot)all(n);});
  var H=document.querySelector('title');if(H&&!window.EnkPlaceRoot)new MutationObserver(function(){var s=say(document.title);if(s!==document.title)document.title=s;}).observe(H,{childList:true,characterData:true,subtree:true});
  var C=!window.EnkPlaceRoot&&window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;
  if(C)['fillText','strokeText','measureText'].forEach(function(f){var o=C[f];C[f]=function(s){arguments[0]=say(String(s));return o.apply(this,arguments);};});
  window.EnkSay=say;
})();
