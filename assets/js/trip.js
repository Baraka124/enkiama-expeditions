/* trip.html: one real journey, told in order. Names are always left out. */
(function(){
  var $=function(id){return document.getElementById(id);},slug=new URLSearchParams(location.search).get('slug')||'';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function fail(){$('tripError').hidden=false;$('tripTitle').textContent='Not this one.';}
  function img(m){return '<img src="'+esc(m.src)+'" alt="'+esc(m.alt||'')+'" style="object-position:'+esc(m.focal_point||'50% 50%')+'" loading="lazy">';}
  function chapter(c,i){
    var m=c.media||{};['primary','secondary'].forEach(function(k){if(m[k]&&m[k].source_type==='unconfirmed')m[k]=null;}); /* only photographs we can stand behind */
    if(!m.primary){m.primary=m.secondary;m.secondary=null;}
    var two=m.secondary&&m.secondary.src!==(m.primary||{}).src;
    return '<article class="tr-ch'+(i%2?' hs-dark':'')+'" id="chapter-'+(i+1)+'">'
      +(m.primary?'<div class="tr-pics'+(two?' tr-two':'')+'">'+img(m.primary)+(two?img(m.secondary):'')+'</div>':'')
      +'<div class="tr-text"><div><p class="tr-when">'+esc(c.day_label||'')+'</p><h2>'+esc(c.place||'')+'</h2></div>'
      +'<div><h3>'+esc(c.title||'')+'</h3><p>'+esc(c.narrative||'')+'</p>'+(c.fact?'<p class="tr-fact">'+esc(c.fact)+'</p>':'')+'</div></div></article>';
  }
  function render(j){
    var h=(j.hero_media&&j.hero_media.primary)||{src:j.hero_image||'assets/images/hero-dawn.webp'};
    document.title=j.title+': Enkiama';
    $('tripHero').src=h.src;$('tripHero').alt=h.alt||'';$('tripHero').style.objectPosition=h.focal_point||'50% 50%';
    $('tripTitle').textContent=j.title;
    $('tripSubtitle').textContent=[j.subtitle,j.period_label].filter(Boolean).join('. ')+'.';
    $('tripWho').textContent=[j.party_label,/\d|week|night|day/i.test(j.duration_label||'')?j.duration_label:''].filter(Boolean).join(', ').replace(/, (\w)/g,function(_,c){return ', '+c.toLowerCase();})+'.';
    $('tripSummary').textContent=j.summary||'';$('tripWhy').textContent=j.why_it_worked||'';
    $('tripRoute').innerHTML=(j.route||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('');
    $('tripChapters').innerHTML=(j.chapters||[]).map(chapter).join('');
    $('tripAsk').setAttribute('data-talk-topic','We read \u201c'+j.title+'\u201d. We would keep');
    $('trip').hidden=false;
    window.EnkiamaJourneys.related(j.slug,2).then(function(L){
      if(!L.length)return;
      $('relatedGrid').innerHTML=L.map(function(x){return '<li><h3><a href="trip.html?slug='+encodeURIComponent(x.slug)+'">'+esc(x.title)+'</a></h3><div><p>'+esc(x.summary||x.subtitle||'')+'</p></div></li>';}).join('');
      $('relatedWrap').hidden=false;
    });
  }
  if(!slug||!window.EnkiamaJourneys){fail();return;}
  window.EnkiamaJourneys.getBySlug(slug).then(function(j){if(j)render(j);else fail();}).catch(fail);
})();
