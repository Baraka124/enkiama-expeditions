/* The album: choose a place, put it in order of light, open one. Without this script every picture is still a link. */
(function(){
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};
  var wall=document.querySelector('.al-wall');if(!wall)return;
  var all=[].slice.call(document.querySelectorAll('.al-wall li')),first=all.slice(),box=document.querySelector('.al-one'),pic=box.querySelector('img'),say=box.querySelector('.al-say'),by=box.querySelector('.al-by'),go=box.querySelector('.al-place'),ask=box.querySelector('.al-ask');
  var count=document.querySelector('.al-count'),light=document.querySelector('.al-light'),now=null,lit=false,base=ask.getAttribute('data-talk-topic');
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function shown(){return [].slice.call(document.querySelectorAll('.al-wall li')).filter(function(li){return !li.hidden;});}
  function move(change){
    if(calm){change();return;}
    var a=new Map();all.forEach(function(li){if(!li.hidden)a.set(li,li.getBoundingClientRect());});change();
    all.forEach(function(li){if(li.hidden||!li.animate)return;var b=li.getBoundingClientRect(),o=a.get(li);if(b.top>innerHeight*1.5||b.bottom<-innerHeight)return;
      li.animate(o?[{transform:'translate('+(o.left-b.left)+'px,'+(o.top-b.top)+'px)'},{transform:'none'}]:[{opacity:0},{opacity:1}],{duration:650,easing:'cubic-bezier(.2,.8,.2,1)'});});
  }
  function tell(){var n=shown().length;count.textContent=T('{n} photographs',{n:n});}
  [].forEach.call(document.querySelectorAll('.al-how input'),function(r){r.addEventListener('change',function(){move(function(){all.forEach(function(li){li.hidden=r.value!=='all'&&li.dataset.g!==r.value;});
    var s=document.querySelector('.al-small');s.hidden=![].some.call(document.querySelectorAll('.al-wall--small li'),function(li){return !li.hidden;});});tell();});});
  light.addEventListener('click',function(){lit=!lit;light.textContent=lit?light.dataset.back:light.dataset.go;
    var big=first.filter(function(li){return !li.closest('.al-wall--small');});if(lit)big=big.slice().sort(function(a,b){return a.dataset.light-b.dataset.light;});move(function(){big.forEach(function(li){wall.appendChild(li);});});});
  function show(li){
    now=li;var a=li.querySelector('a'),i=li.querySelector('img'),d=a.dataset.size.split('x');
    pic.removeAttribute('src');pic.width=d[0];pic.height=d[1];pic.alt=i.alt;pic.src=a.getAttribute('href');say.textContent=i.alt;by.innerHTML=li.querySelector('template').innerHTML;
    go.href=a.dataset.page;ask.setAttribute('data-talk-topic',base.trim()+' “'+i.alt+'” ');
    var L=shown(),n=L[(L.indexOf(li)+1)%L.length].querySelector('a');new Image().src=n.getAttribute('href');
  }
  function step(k){var L=shown();show(L[(L.indexOf(now)+k+L.length)%L.length]);}
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.al-wall a');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||!box.showModal)return;e.preventDefault();show(a.parentNode);box.showModal();});
  box.querySelector('.al-prev').addEventListener('click',function(){step(-1);});box.querySelector('.al-next').addEventListener('click',function(){step(1);});
  box.querySelector('.al-close').addEventListener('click',function(){box.close();});ask.addEventListener('click',function(){box.close();},true);
  box.addEventListener('close',function(){if(now)now.querySelector('a').focus({preventScroll:false});});
  box.addEventListener('keydown',function(e){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);});
  var x0=null;box.addEventListener('pointerdown',function(e){x0=e.target.closest('figure')?e.clientX:null;});box.addEventListener('pointerup',function(e){if(x0===null)return;var dx=e.clientX-x0;x0=null;if(Math.abs(dx)>50)step(dx<0?1:-1);});
  tell();
})();
