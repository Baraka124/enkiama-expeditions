/* guide.html: one journey for the guide who walks it. Read once with signal, it stays on this phone and opens without any.
   The key is the guide's own; it never opens the page of the travellers. Whatever is kept here goes away two weeks after they fly home, or when the desk closes it. */
(function(){
  'use strict';
  function $(i){return document.getElementById(i);}
  var E=window.Enkiama,PL=window.EnkiamaPlaces,BOX='enkiama.guide',key=new URLSearchParams(location.search).get('g')||'',look=location.hash==='#look',S=null,TZ='Africa/Dar_es_Salaam',sending=false,shell=false;
  function read(){try{return JSON.parse(localStorage.getItem(BOX));}catch(e){return null;}}
  function keep(){if(look)return true;try{localStorage.setItem(BOX,JSON.stringify(S));return true;}catch(e){return false;}}
  function forget(){S=null;try{localStorage.removeItem(BOX);}catch(e){}}
  function make(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function dot(s){s=String(s||'').trim();return !s||/[.!?…]$/.test(s)?s:s+'.';}
  function today(){return new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}   /* Tanzania's own date, wherever the phone thinks it is */
  function add(d,n){var t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10);}
  function apart(a,b){return Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/864e5);}
  function nice(d,o){return new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',Object.assign({timeZone:'UTC'},o||{weekday:'long',day:'numeric',month:'long'}));}
  function clock(t){return new Date(t).toLocaleString('en-GB',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',timeZone:TZ});}
  function ask(fn,a){return fetch(E.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:E.key,Authorization:'Bearer '+E.key,'Content-Type':'application/json'},body:JSON.stringify(a)}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});}
  /* sunrise and sunset from the date and the place, to the minute or two: no signal needed */
  function sun(p,d){
    var r=Math.PI/180,n=(Date.parse(d+'T09:00:00Z')-Date.UTC(2000,0,1,12))/864e5,g=(357.529+.98560028*n)*r,q=280.459+.98564736*n,l=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r,dec=Math.asin(Math.sin(e)*Math.sin(l)),ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l))/r,eq=((q-ra)%360+540)%360-180,h=Math.acos((Math.sin(-.833*r)-Math.sin(p.lat*r)*Math.sin(dec))/(Math.cos(p.lat*r)*Math.cos(dec)))/r,noon=12-p.lon/15-eq/15+3;
    function f(x){var m=Math.round(x*60);return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2);}return [f(noon-h/15),f(noon+h/15)];
  }
  function where(d){return d.home?'Going home':PL[d.place]?PL[d.place].en:d.title;}
  function words(b,d){
    if(d.yours){b.appendChild(make('p','yours',d.yours));}
    if(d.words)b.appendChild(make('p',d.yours?'theirs':'',(d.yours?'They have read: ':'')+d.words));
  }
  function facts(d,i){var u=make('dl');function r(a,b){if(!b)return;u.appendChild(make('dt','',a));u.appendChild(make('dd','',dot(b)));}r('Sleep',d.sleep);r('Meals',d.meals);if(S.d.from&&PL[d.place]){var s=sun(PL[d.place],add(S.d.from,i));r('Sun','up '+s[0]+', down '+s[1]);}return u;}
  function paint(){
    var d=S.d,D=d.days,n=d.from?apart(d.from,today()):-1,t=$('gToday'),now=n>=0&&n<D.length,i=now?n:n<0?0:D.length-1;t.textContent='';
    t.appendChild(make('p','w',now?'Today, '+nice(today())+'. Day '+(n+1)+' of '+D.length+'.':!d.from?'The dates are not fixed yet.':n<0?(n===-1?'Tomorrow, ':'In '+(-n)+' days, ')+nice(d.from)+'. This is the first day.':'This journey ended on '+nice(add(d.from,D.length-1))+'.'));
    if(n<D.length){t.appendChild(make('h1','',where(D[i])));t.appendChild(make('p','t',D[i].title));words(t,D[i]);t.appendChild(facts(D[i],i));
      if(D[i+1]){var x=make('div','n');x.appendChild(make('p','w',now?'Tomorrow':'The day after'));x.appendChild(make('p','t',where(D[i+1])+(D[i+1].fly?', by plane':'')+'. '+D[i+1].title));t.appendChild(x);}}
    else t.appendChild(make('h1','','Asante sana.'));
    $('gKnow').hidden=!d.note;$('gNote').textContent=d.note||'';$('gParty').textContent=dot(d.name+(d.party?', '+d.party:''));
    $('gPeople').textContent='';(d.people||[]).forEach(function(p){if(!p.name)return;var l=make('li');l.appendChild(make('strong','',p.name));if((p.from||1)>1||(p.to||D.length)<D.length)l.appendChild(make('span','','days '+(p.from||1)+' to '+(p.to||D.length)));$('gPeople').appendChild(l);});
    $('gWords').hidden=d.lang!=='es';if(d.lang==='es'&&!$('gPhrases').childElementCount)[['¿Cómo te encuentras?','How do you feel?'],['¿Te duele la cabeza?','Does your head hurt?'],['¿Has dormido bien?','Did you sleep well?'],['Bebe un poco de agua.','Drink a little water.'],['Vamos despacio.','We go slowly.'],['¿Quieres parar?','Do you want to stop?'],['Ahora bajamos.','Now we go down.'],['Estoy contigo.','I am with you.']].forEach(function(p){var b=make('div'),a=make('dt','',p[0]);a.lang='es';b.appendChild(a);b.appendChild(make('dd','',p[1]));$('gPhrases').appendChild(b);});
    var opened=[].map.call(document.querySelectorAll('#gDays details[open]'),function(e){return +e.dataset.i;});$('gDays').textContent='';
    D.forEach(function(x,j){var e=make('details',now&&j===n?'now':''),s=make('summary'),b=make('div');e.dataset.i=j;e.open=opened.indexOf(j)>=0;s.appendChild(make('b','',String(j+1)));s.appendChild(make('span','',x.title));s.appendChild(make('small','',(d.from?nice(add(d.from,j),{weekday:'short',day:'numeric',month:'short'})+', ':'')+where(x)+(x.fly?', by plane':'')));e.appendChild(s);words(b,x);if(x.sleep)b.appendChild(make('p','soft','Sleep: '+dot(x.sleep)));if(x.meals)b.appendChild(make('p','soft','Meals: '+dot(x.meals)));e.appendChild(b);$('gDays').appendChild(e);});
    $('gAnswers').textContent=d.who_answers||'Enkiama.';
    var last=Math.min(n,D.length-1);$('gTonight').hidden=n<0;if(n>=0){var c=$('gDayOf'),was=c.value;if(c.options.length!==last+1){c.textContent='';for(var k=last;k>=0;k--){var o=make('option','',(k===n?'Today, day ':'Day ')+(k+1)+', '+D[k].title);o.value=k+1;c.appendChild(o);}c.value=was&&+was<=last+1?was:last+1;line();}}
    state();$('gSay').hidden=true;$('gPage').hidden=false;document.title=(d.title||d.name)+', for the guide';
  }
  function line(){var k=$('gDayOf').value;$('gLine').value=k in S.wait?S.wait[k]:(S.d.notes||{})[k]||'';told();}
  function told(x){var k=$('gDayOf').value;$('gLineSay').textContent=x||(k in S.wait?'Kept on this phone. It goes by itself when there is signal.':(S.d.notes||{})[k]?'Enkiama has it. You can still change it.':'');}
  function state(){var w=Object.keys(S.wait).length;$('gState').textContent=S.off?'No signal. All of it is here.':w?'Sending your line.':'Up to date.';$('gSaved').textContent=look?'A preview. The guide sees this page with their own link.':shell?'Saved on this phone on '+clock(S.at)+', Tanzania time. It opens without signal from this same link.':'Keep it open a moment: it is being saved on this phone.';}
  function expired(d){return d.until&&apart(d.until,today())>14;}
  function say(h,w){$('gPage').hidden=true;$('gSay').hidden=false;$('gSay').querySelector('h1').textContent=h;$('gSay').querySelector('p').textContent=w;$('gState').textContent='';}
  var CLOSED=['This page is closed.','If you still need it, ask Enkiama for the link.'];

  /* what waits goes first, then the journey is read again: a line written on the mountain is never lost under an older one */
  function send(){
    var k=Object.keys(S.wait)[0];if(!k)return Promise.resolve();var w=S.wait[k];
    return ask('guide_says',{p_key:key,p_day:+k,p_body:w}).then(function(r){if(r&&r.why==='link')throw new Error('closed');if(S.wait[k]===w)delete S.wait[k];(S.d.notes=S.d.notes||{})[k]=w;if(!w)delete S.d.notes[k];if(r&&!r.ok)told('Enkiama could not take this line. Write it shorter, and send it again.');keep();return send();});
  }
  function fresh(){
    if(look||sending)return Promise.resolve();sending=true;
    return (S?send():Promise.resolve()).then(function(){return ask('get_guide',{p_key:key});}).then(function(d){
      if(!d||!d.days||!d.days.length){forget();say(CLOSED[0],CLOSED[1]);return;}
      S={key:key,d:d,at:Date.now(),wait:S?S.wait:{},off:false};keep();paint();if(!$('gTonight').hidden)told();
    }).catch(function(e){if(String(e.message)==='closed'){forget();say(CLOSED[0],CLOSED[1]);return;}if(S){S.off=true;state();}else say('There is no signal.','Open this link once where there is signal. After that it works anywhere.');}).then(function(){sending=false;});
  }
  $('gDayOf').addEventListener('change',line);
  $('gKeep').addEventListener('click',function(){var k=$('gDayOf').value,w=$('gLine').value.trim();if(!w&&!(S.d.notes||{})[k]&&!(k in S.wait)){told('Write a line first.');$('gLine').focus();return;}S.wait[k]=w;var ok=keep();told(ok?'':'This phone does not let the page keep it. Wait for signal before you close it.');if(look){told('A preview: nothing is sent.');delete S.wait[k];return;}fresh();});
  addEventListener('online',fresh);document.addEventListener('visibilitychange',function(){if(!document.hidden&&S){paint();fresh();}});setInterval(function(){if(S&&!document.hidden){var w=Object.keys(S.wait).length;if(S.off||w)fresh();else paint();}},60000);

  if(look){var l=null;try{l=JSON.parse(localStorage.getItem('enkiama.look.guide'));}catch(e){}if(l){S={d:l,at:Date.now(),wait:{},off:false};paint();return;}}
  var had=read();if(had&&expired(had.d)){forget();had=null;}
  if(had&&(!key||had.key===key)){key=had.key;S=had;S.wait=S.wait||{};paint();}
  if(!/^[0-9a-f]{32}$/.test(key)){say('This page needs its own link.','Enkiama sends it to the guide before each journey.');return;}
  if('serviceWorker' in navigator)navigator.serviceWorker.register('guide-sw.js',{scope:'guide'}).then(function(){return navigator.serviceWorker.ready;}).then(function(){shell=true;if(S)state();}).catch(function(){});
  fresh();
})();
