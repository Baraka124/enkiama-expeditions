/* stories.html: the three real journeys on one map. The one you are reading is drawn; the others wait as thin lines you can press. */
(function(){
  var host=document.getElementById('stMap'),days=[].slice.call(document.querySelectorAll('[data-road]'));
  if(!host||!window.EnkiamaTripMap||!window.EnkiamaJourneys)return;
  Promise.all(days.map(function(d){return window.EnkiamaJourneys.getBySlug(d.getAttribute('data-road'));})).then(function(J){
    if(J.some(function(j){return !j;}))return;
    var M=window.EnkiamaTripMap,map=new M(host),NS='http://www.w3.org/2000/svg',now=-1,wait=0;
    var g=document.createElementNS(NS,'g'),lines=J.map(function(j,i){
      var p=j.stops.map(M.xy),d=p.slice(1).map(function(b,n){return M.leg(p[n],b,j.stops[n+1].move.mode==='air');}).join('');
      var hit=document.createElementNS(NS,'path'),line=document.createElementNS(NS,'path');
      hit.setAttribute('d',d);hit.setAttribute('class','st-hit');line.setAttribute('d',d);line.setAttribute('class','st-ghost');
      hit.addEventListener('click',function(){days[i].scrollIntoView({behavior:M.calm?'auto':'smooth'});});
      g.appendChild(hit);g.appendChild(line);return line;
    });
    map.svg.appendChild(g);
    function show(i){
      if(i===now)return;now=i;
      lines.forEach(function(l,n){l.classList.toggle('on',n===i);});
      map.draw({stops:J[i].stops},{near:430,end:J[i].stops.length-1});
    }
    function read(){
      var line=innerHeight*(innerWidth<=860?.7:.5),best=0;
      days.forEach(function(d,i){if(d.getBoundingClientRect().top<line)best=i;});
      if(best===now)return;clearTimeout(wait);wait=setTimeout(function(){show(best);},now<0?0:140);
    }
    /* the first road is drawn when the map can be seen */
    new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();read();addEventListener('scroll',read,{passive:true});}},{threshold:.25}).observe(host);
  }).catch(function(e){if(window.console)console.error(e);});
})();
