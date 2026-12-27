/* Compose: six taps write a letter, and the map answers each one. */
(function(){
  'use strict';
  /* words in the language of the page: Spanish comes from assets/js/es-trip.js */
  function tr(s,v){return window.EnkT?window.EnkT(s,v):v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;}
  var T=window.EnkiamaTrip,ORDER=['pull','time','month','pace','coast','who','names'];
  var $=function(q){return document.querySelector(q);},all=function(q){return [].slice.call(document.querySelectorAll(q));};
  var letter=$('#tcLetter'),stage=$('.tc-stage'),place=$('#tcPlace'),names=$('#tcNames');
  var map=window.EnkiamaTripMap($('#tcMap')),answers={},step='pull';
  /* what a hover shows, so a choice can be felt before it is made */
  var LOOK={spectacle:['../hero-serengeti','Serengeti'],stillness:['tarangire','Tarangire'],people:['kilimanjaro','Kilimanjaro foothills'],all:['ngorongoro','Ngorongoro'],yes:['zanzibar','Zanzibar'],no:['../hero-serengeti','Serengeti'],maybe:['stonetown','Stone Town']};
  function hasMonth(){return answers.month!==undefined;}
  function answered(k){return k==='month'?hasMonth():!!answers[k];}

  function write(){
    var l=T.letter(T.clean(answers));
    letter.textContent='';
    ORDER.forEach(function(k){
      if(k==='names'||!answered(k)) return;
      var p=l[k];
      if(k==='month'||k==='time') p=p.slice();
      if(k==='time'&&!hasMonth()) p[2]='.';
      letter.appendChild(document.createTextNode(p[0]));
      var b=document.createElement('button');b.type='button';b.textContent=p[1];b.setAttribute('aria-label',tr('Change: {w}',{w:p[1]}));
      b.addEventListener('click',function(){go(k,true);});
      letter.appendChild(b);
      letter.appendChild(document.createTextNode(p[2]+(k==='time'&&hasMonth()?'':' ')));
    });
    stage.classList.toggle('started',ORDER.some(function(k){return k!=='names'&&answered(k);}));
  }
  function label(t){place.textContent=t||'';place.classList.toggle('on',!!t);}
  function draw(){
    var trip=T.build(answers);
    map.draw(trip,{quick:true,whole:true,photos:false,onStop:function(i){label(trip.stops[i].short);},onEnd:function(){label(trip.stops.map(function(s){return s.short;}).join(', '));}});
    return trip;
  }
  function next(k){
    for(var i=0;i<ORDER.length;i++) if(ORDER[i]!=='names'&&!answered(ORDER[i])) return ORDER[i];
    return 'names';
  }
  function go(k,focus){
    step=k;
    all('.tc-step').forEach(function(s){s.classList.toggle('on',s.dataset.step===k);});
    all('.tc-opts button').forEach(function(b){b.setAttribute('aria-pressed',String(String(answers[b.dataset.k])===b.dataset.v&&answered(b.dataset.k)));});
    $('.tc-sign legend').textContent=answers.who==='solo'?tr('Sign it'):tr('Sign it, all of you');
    $('.tc-sign button').textContent=answers.who==='solo'?tr('See my journey'):tr('See our journey');
    names.placeholder=tr({couple:'Ana & Luis',family:'The Okello family',friends:'Marta, Joel & Inés',solo:'Your name'}[answers.who]||'');
    if(focus){
      var s=$('.tc-step.on'),t=s.querySelector('[aria-pressed="true"]')||s.querySelector('button,input');
      if(t) t.focus({preventScroll:true});
    }
  }
  function choose(b){
    var k=b.dataset.k;
    answers[k]=k==='month'?+b.dataset.v:b.dataset.v;
    write();draw();
    if(LOOK[b.dataset.v]) map.photo(LOOK[b.dataset.v][0]);
    go(next(k),true);
  }
  all('.tc-opts button').forEach(function(b){
    b.addEventListener('click',function(){choose(b);});
    var look=LOOK[b.dataset.v];
    if(look) b.addEventListener('mouseenter',function(){map.photo(look[0]);if(!stage.classList.contains('started'))label(tr(look[1]));});
  });

  function save(trip){
    if(!window.EnkiamaJourneyDraft) return;
    var a=trip.answers,L={pull:{stillness:'Space & quiet',spectacle:'Wildlife',people:'People & culture',all:'Broad first journey'},time:{short:'~1 week',mid:'~10 days',long:'2+ weeks'},pace:{slow:'Slow',balanced:'Balanced',full:'Active'},coast:{yes:'Coast: yes',no:'Mainland only',maybe:'Coast open'},who:{couple:'Two travellers',family:'Family',friends:'Friends',solo:'Solo'}};
    window.EnkiamaJourneyDraft.write({source:'compose',preferences:{pull:a.pull,time:a.time,season:a.month?String(a.month):'unsure',pace:a.pace,coast:a.coast,who:a.who},
      labels:{pull:L.pull[a.pull],time:L.time[a.time],season:a.month?T.MONTHS[a.month-1]:'Timing open',pace:L.pace[a.pace],coast:L.coast[a.coast],who:L.who[a.who]},
      route:trip.stops.map(function(s){return s.name;}),message:trip.sentence});
  }
  $('#tcForm').addEventListener('submit',function(e){
    e.preventDefault();
    var open=next();
    if(open!=='names'){go(open,true);return;}
    answers.names=names.value;
    save(T.build(answers));
    location.href='your-journey.html#'+T.encode(answers);
  });

  /* come back with a letter already written, or with an interest carried from another page */
  var back=T.decode(location.hash),interest=new URLSearchParams(location.search).get('interest');
  if(back){answers=back;names.value=back.names;write();draw();go('names');}
  else if(T.WORDS.pull[interest]){answers.pull=interest;write();draw();go('time');}
  map.photo('../hero-serengeti');
})();
