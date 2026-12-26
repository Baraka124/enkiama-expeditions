/* trip.html: one real journey, told in order. Names are always left out.
   The map stays beside the days; how far you have read is how far the car has driven. */
(function(){
  var $=function(id){return document.getElementById(id);},slug=new URLSearchParams(location.search).get('slug')||'';
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;},base=document.documentElement.lang==='es'?'../':'';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function fail(){$('tripError').hidden=false;$('tripTitle').textContent=T('Not this one.');}
  function pictures(L){
    if(!L||!L.length)return '';
    return '<div class="'+(L.length>1?'tr-two':'')+'">'+L.map(function(m){
      return '<figure><img src="'+esc(base+m.src)+'" alt="'+esc(m.alt)+'" style="object-position:'+esc(m.focus||'50% 50%')+'" loading="lazy" decoding="async">'+(m.caption?'<figcaption>'+esc(m.caption)+'</figcaption>':'')+'</figure>';
    }).join('')+'</div>';
  }
  function chapter(c,i){
    return '<article class="tr-ch" id="chapter-'+(i+1)+'">'+pictures(c.photos)
      +'<p class="tr-when">'+esc(c.day_label)+'</p><h2>'+esc(c.place)+'</h2><h3>'+esc(c.title)+'</h3><p>'+esc(c.narrative)+'</p>'+(c.fact?'<p class="tr-fact">'+esc(c.fact)+'</p>':'')+'</article>';
  }
  function road(j){
    if(!window.EnkiamaTripMap)return;
    var map=new window.EnkiamaTripMap($('tripMap')),days=[].slice.call(document.querySelectorAll('.tr-ch')),calm=window.EnkiamaTripMap.calm;
    var at=j.chapters.map(function(c){return c.stop==null?j.stops.length:c.stop;}),now=0,to=0,running=false;
    map.draw({stops:j.stops},{hand:true,room:[.16,.2,.84,.86],least:330});
    /* where the reader is: rest on each day, drive between two */
    function read(){
      var phone=innerWidth<=860,line=innerHeight*(phone?.66:.5);
      var y=days.map(function(d){var r=d.getBoundingClientRect();return r.top+Math.min(r.height,innerHeight)*(phone?.16:.5);}),n=days.length-1;
      if(line<=y[0])return at[0];
      for(var i=0;i<n;i++)if(line<y[i+1]){
        var k=Math.max(0,Math.min(1,((line-y[i])/(y[i+1]-y[i])-.22)/.56));
        if(calm)k=Math.round(k);
        return at[i]+(at[i+1]-at[i])*k;
      }
      return at[n];
    }
    function step(){
      now+=(to-now)*(calm?1:.14);
      if(Math.abs(to-now)<.002)now=to;
      map.go.at(now);
      if(now!==to)requestAnimationFrame(step);else running=false;
    }
    function go(){to=read();if(!running&&to!==now){running=true;requestAnimationFrame(step);}}
    addEventListener('scroll',go,{passive:true});
    addEventListener('resize',function(){map.go.at(now);go();});
    go();
  }
  function render(j){
    document.title=j.title+': Enkiama';
    $('tripHero').src=base+j.hero.src;$('tripHero').alt=j.hero.alt;$('tripHero').style.objectPosition=j.hero.focus;
    $('tripTitle').textContent=j.title;$('tripSubtitle').textContent=j.subtitle+'.';
    $('tripWho').textContent=j.party_label+'.';$('tripSummary').textContent=j.summary;$('tripWhy').textContent=j.why;
    $('tripRoute').innerHTML=j.chapters.map(function(c,i){return '<li><a href="#chapter-'+(i+1)+'">'+esc(c.place)+'</a></li>';}).join('');
    $('tripChapters').innerHTML=j.chapters.map(chapter).join('');
    $('tripAsk').setAttribute('data-talk-topic',T('We read \u201c{t}\u201d. We would keep',{t:j.title}));
    /* the same journey in the other language, and an address of its own */
    [].forEach.call(document.querySelectorAll('a.lang,a.eh-lang'),function(a){a.search=location.search;});
    var c=document.querySelector('link[rel=canonical]');if(c)c.href+='?slug='+encodeURIComponent(j.slug);
    $('trip').hidden=false;
    road(j);
    var a=/^#chapter-\d+$/.test(location.hash)&&document.getElementById(location.hash.slice(1));if(a)a.scrollIntoView();
    window.EnkiamaJourneys.related(j.slug,2).then(function(L){
      if(!L.length)return;
      $('relatedGrid').innerHTML=L.map(function(x){return '<li><h3><a href="trip.html?slug='+encodeURIComponent(x.slug)+'">'+esc(x.title)+'</a></h3><div><p>'+esc(x.summary)+'</p></div></li>';}).join('');
      $('relatedWrap').hidden=false;
    });
  }
  if(!slug||!window.EnkiamaJourneys){fail();return;}
  window.EnkiamaJourneys.getBySlug(slug).then(function(j){if(j)render(j);else fail();}).catch(function(e){if(window.console)console.error(e);fail();});
})();
