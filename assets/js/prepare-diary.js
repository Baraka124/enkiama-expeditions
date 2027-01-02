/* The walks at home, beside what each day on the mountain asks. Everything stays on the device that wrote it.
   Metres uphill of each day are measured on the real trail: data/kilimanjaro-days.json. */
(function(){
  'use strict';
  var DAY=864e5,$=function(i){return document.getElementById(i);};
  /* one walk a month, a little more each time, and less in the last one: you arrive rested */
  var GOALS=[['The first step','5 to 7 km',150,'An easy path and gentle hills. Enjoy it, and do not force anything.'],['A little longer','8 to 10 km',250,'Stay out longer, and let the path go up.'],['The long slope','10 to 12 km',400,'A climb that does not stop. Find the pace at which you can still talk.'],
    ['Rough ground','12 to 14 km',500,'Stones and roots. Practise going down, with your sticks and your boots.'],['A whole day','14 to 16 km',700,'The longest one, with the bag you will carry.'],['The big one','',0,'A mountain day at your own level, higher up if you can do it safely.'],['Going quietly','10 to 12 km',400,'One last easy walk to check your boots and your bag. Then rest.']];
  /* "Ana, Luis y Tom" is three people */
  function split(s){var L=s.split(/\s*(?:,|&|\/|\sand\s|\sy\s|\se\s(?=[IÍHií]))\s*/i).map(function(x){return x.trim();}).filter(Boolean);return L.length>8?[s]:L.filter(function(x,i){return L.indexOf(x)===i;});}
  function iso(t){return new Date(t).toISOString().slice(0,10);}
  function clean(raw,names){
    var out={};names.forEach(function(n){out[n]=(raw&&Array.isArray(raw[n])?raw[n]:[]).filter(function(w){return w&&/^20\d\d-\d\d-\d\d$/.test(w.on)&&w.h>0&&w.h<=24&&w.up>=0&&w.up<=4000;}).slice(-400).map(function(w){return {on:w.on,h:+w.h,up:Math.round(w.up),at:String(w.at||'').slice(0,60)};}).sort(function(a,b){return a.on<b.on?1:-1;});});return out;
  }
  function goalOf(today,start){
    var a=new Date(today),b=new Date(start),left=(b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth();   /* whole months still between this one and the climb */
    return left>=GOALS.length?0:GOALS.length-1-Math.max(0,left);
  }
  window.EnkDiary=function(o){
    var T=o.T,num=o.num,names=split(o.names),key=o.key.replace('.prepare.','.walks.'),all,who=0,ok=true;
    if(o.start<=o.today)return;
    try{all=clean(JSON.parse(localStorage.getItem(key)||'{}'),names);}catch(e){all=clean({},names);}
    function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
    function keep(){try{localStorage.setItem(key,JSON.stringify(all));ok=true;}catch(e){ok=false;}}
    function hours(h){var m=Math.round(h*60),a=Math.floor(m/60),b=m%60;return a&&b?T('{h} h {m} min',{h:a,m:b}):a?T('{h} h',{h:a}):T('{m} min',{m:b});}
    var most=Math.max.apply(null,o.days.map(function(d){return d[1];})),top=0;o.days.forEach(function(d,i){if(d[1]&&i<o.nights.length&&o.nights[i][1]<(i?o.nights[i-1][1]:0)&&d[2]>1500&&!top)top=i;});
    function draw(){
      var W=all[names[who]],best=W.reduce(function(n,w){return Math.max(n,w.up);},0),B=$('ppBars'),P=$('ppPeople'),done=0,walks=0,asks;B.textContent=P.textContent='';
      P.hidden=names.length<2;names.forEach(function(n,i){var b=el('button','',n);b.type='button';b.setAttribute('data-raw','');b.setAttribute('aria-pressed',String(i===who));b.onclick=function(){who=i;draw();P.children[i].focus();};P.append(b);});
      o.days.forEach(function(d,i){
        var c=el('div','pp-bar'+(i===top?' top':'')),s=el('span','pp-tube'),f=el('i'),part=d[1]>=60?Math.min(1,best/d[1]):1,to=i<o.nights.length?o.nights[i][0]:T('the gate');
        if(d[1]>=60){walks++;if(part>=1)done++;}s.style.setProperty('--h',Math.max(3,d[1]/most*100)+'%');f.style.setProperty('--p',(d[1]>=60?part*100:0)+'%');s.append(f);
        c.append(s,el('b','',T('Day {n}',{n:i+1})),el('span','',i===top?T('The top, then down to {p}',{p:to}):T('To {p}',{p:to})),el('span','pp-up',d[1]>=60?T('{m} m up',{m:num(d[1])}):d[2]>=60?T('All the way down'):T('A short day')));B.append(c);});
      asks=o.days[top][1];
      $('ppBarSay').textContent=!W.length?T('Each column is a day on your route, as high as the metres you walk uphill. It fills with your biggest climb.'):
        (done===walks?T('Your biggest climb is {m} m. That is as much as any single day on your route.',{m:num(best)}):done?T(done===1?'Your biggest climb is {m} m: as much as one day on your route. The last night asks for {t} m.':'Your biggest climb is {m} m: as much as {n} days on your route. The last night asks for {t} m.',{m:num(best),n:done,t:num(asks)}):T('Your biggest climb is {m} m. The last night asks for {t} m. There is time.',{m:num(best),t:num(asks)}))+' '+T('On the mountain the days come one after another, and the air is thin.');
      var g=GOALS[goalOf(o.today,o.start)],mon=iso(o.today-((new Date(o.today).getUTCDay()+6)%7)*DAY),week=W.filter(function(w){return w.on>=mon&&w.on<=iso(o.today);}).reduce(function(n,w){return n+w.h;},0),month=iso(o.today).slice(0,7),hit=W.some(function(w){return w.on.slice(0,7)===month&&(g[2]?w.up>=g[2]:w.up>=700);});
      $('ppGoalName').textContent=T('This month: {g}',{g:T(g[0]).charAt(0).toLowerCase()+T(g[0]).slice(1)});$('ppGoal').textContent=g[1]?T('About {k}, and {m} m uphill',{k:T(g[1]),m:num(g[2])}):T('As far as is right for you');$('ppGoalSay').textContent=T(g[3])+(hit?' '+T('You have done it.'):'');
      $('ppWeek').textContent=week?T('This week you have walked {h}. Four hours is a good week, when you are ready for it.',{h:hours(week)}):T('Nothing written this week. Start with one or two short walks, and build up to about four hours a week.');
      $('ppKept').hidden=!W.length;$('ppKeptSay').textContent=W.length===1?T('One walk written down'):T('{n} walks written down',{n:W.length});
      var U=$('ppWalks');U.textContent='';W.forEach(function(w,i){var li=el('li'),d=el('span','',o.said(Date.parse(w.on+'T00:00:00Z'),{year:'numeric'})),b=el('button','pp-link',T('Remove'));d.setAttribute('data-raw','');b.type='button';b.setAttribute('aria-label',T('Remove the walk of {d}',{d:d.textContent}));b.onclick=function(){all[names[who]].splice(i,1);keep();draw();};li.append(d,el('span','',hours(w.h)+', '+T('{m} m up',{m:num(w.up)})+(w.at?', '+w.at:'')),b);U.append(li);});
      if(!ok)$('ppWalkMsg').textContent=T('This browser does not remember. Keep a copy before you close the page.');
    }
    var D=$('ppWalkOn');D.max=iso(o.today);D.value=iso(o.today);
    $('ppWalk').onsubmit=function(e){e.preventDefault();var h=parseFloat($('ppWalkTime').value),up=parseFloat($('ppWalkUp').value||'0'),m=$('ppWalkMsg');m.textContent='';
      if(!/^20\d\d-\d\d-\d\d$/.test(D.value)||D.value>iso(o.today)){m.textContent=T('Choose a day that has already happened.');D.focus();return;}
      if(!(h>0&&h<=24)){m.textContent=T('Write how many hours you walked.');$('ppWalkTime').focus();return;}
      if(!(up>=0&&up<=4000)){m.textContent=T('Write the metres uphill, from 0 to 4,000.');$('ppWalkUp').focus();return;}
      all[names[who]].push({on:D.value,h:h,up:up,at:$('ppWalkAt').value.trim()});all=clean(all,names);keep();m.textContent=T('Written down.');$('ppWalkTime').value=$('ppWalkUp').value=$('ppWalkAt').value='';draw();};
    $('ppSave').onclick=function(){var a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({enkiama:'walks',walks:all},null,1)],{type:'application/json'}));a.download='enkiama-walks.json';document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},2000);};
    $('ppLoad').onclick=function(){$('ppFile').click();};
    $('ppFile').onchange=function(){var f=this.files[0],m=$('ppWalkMsg'),me=this;if(!f)return;(f.size>1e6?Promise.reject():f.text()).then(function(t){var x=JSON.parse(t);if(!x||x.enkiama!=='walks')throw 0;var add=clean(x.walks,names),n=0;
        names.forEach(function(w){add[w].forEach(function(a){if(!all[w].some(function(b){return JSON.stringify(a)===JSON.stringify(b);})){all[w].push(a);n++;}});});all=clean(all,names);keep();draw();m.textContent=n?T('{n} walks added from the copy.',{n:n}):T('Everything in that copy is already here.');})
      .catch(function(){m.textContent=T('That file is not a copy of this diary.');}).then(function(){me.value='';});};
    $('ppDiary').hidden=false;draw();
  };
  window.EnkDiary.split=split;window.EnkDiary.goal=goalOf;
})();
