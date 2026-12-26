/* journey.html: the private page of one journey. The key in the link asks the database for that booking and nothing else. */
(function(){
  'use strict';
  function $(i){return document.getElementById(i);}
  var q=new URLSearchParams(location.search),key=q.get('k')||q.get('t')||(location.hash.match(/k=([a-f0-9]+)/)||[])[1];
  var EXAMPLE={example:true,traveller_name:'An example',party_note:'invented, so that you can see how yours would look',journey_title:'Two old friends and a mountain',
    welcome_note:'You asked for one good walk, a lot of animals and no hurry. This is that.\n\nThe jacket is not a joke. We will speak before you fly.',itinerary_url:'your-journey.html#1117002',
    timeline:[{what:'We agreed the plan',when:'In writing, after two changes',done:true},{what:'The deposit is paid',when:'Your beds and guides are confirmed',done:true},{what:'Visa and insurance',when:'We go through both with you, line by line'},{what:'The balance',when:'By the date in your plan'},{what:'You fly',when:'Somebody is waiting with your name spelled correctly'}],
    practical:[{label:'Who meets you',detail:'The guide in your plan. You will have the name before you fly.'},{label:'The first night',detail:'Nothing to do. Dinner, and sleep.'},{label:'Pack',detail:'Quiet colours, a hat, binoculars. And the jacket.'}],
    documents:[{name:'Your plan, to print'},{name:'Insurance'},{name:'Packing list for your month'}]};
  function make(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e;}
  function safe(u){try{var a=new URL(u,location.href);return /^https?:$/.test(a.protocol)?a.href:'';}catch(e){return '';}}
  function date(d){return new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});}
  function list(v){return Array.isArray(v)?v:[];}
  function row(host,h,p,c){var li=make('li',c),d=make('div');li.appendChild(make('h3','',h));if(p)d.appendChild(typeof p==='string'?make('p','',p):p);li.appendChild(d);host.appendChild(li);}
  function picture(b){
    var t=(b.journey_title||'').toLowerCase(),f=/zanzibar|sea|coast|ocean/.test(t)?'zanzibar-gold':/kilimanjaro|mountain|climb|summit/.test(t)?'kibo-cloud':/serengeti|lion|migration/.test(t)?'acacia-sunrise':/elephant|tarangire/.test(t)?'elephant-cloud':'lengai-plain';
    $('jyPic').src='assets/images/album/'+f+'.webp';
  }
  function open(b){
    picture(b);$('jyTitle').textContent=b.journey_title||'Your journey';
    $('jyFor').textContent=(b.example?b.traveller_name+', ':'For '+b.traveller_name+(b.party_note?', ':''))+(b.party_note||'')+'.';
    var days=b.depart_date?Math.ceil((new Date(b.depart_date+'T00:00:00')-Date.now())/864e5):null,back=b.return_date?new Date(b.return_date+'T23:59:59')<Date.now():days!==null&&days<-30;
    $('jyDays').textContent=days===null?'':back?'Welcome home.':days>1?days+' days to go. You fly on '+date(b.depart_date)+'.':days===1?'You fly tomorrow.':days===0?'You fly today.':'You are there. Put this away.';
    if(b.welcome_note){$('jyNote').textContent=b.welcome_note;$('jyLetter').hidden=false;}
    var u=b.itinerary_url&&safe(b.itinerary_url);if(u){$('jyOpen').href=u;$('jyPlan').hidden=false;}
    var T=list(b.timeline),next=-1;T.forEach(function(t,i){if(!t.done&&next<0)next=i;row($('jySteps'),t.what||'',t.when||'',t.done?'done':i===next?'next':'');});
    if(T.length){$('jyPath').hidden=false;$('jyCount').textContent=next<0?'Everything is done.':'Next: '+T[next].what.charAt(0).toLowerCase()+T[next].what.slice(1)+'.';}
    list(b.practical).forEach(function(p){row($('jyFacts'),p.label||'',p.detail||'');$('jyKnow').hidden=false;});
    list(b.documents).forEach(function(d){var h=d.url&&safe(d.url),p=make('p');if(h){var a=make('a','','Open');a.href=h;a.target='_blank';a.rel='noopener';a.setAttribute('aria-label','Open '+(d.name||'document'));p.appendChild(a);}else p.textContent='We will put it here when it is ready.';row($('jyDocs'),d.name||'Document',p);$('jyPapers').hidden=false;});
    try{$('jyNow').textContent='It is '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Africa/Dar_es_Salaam'})+' in Tanzania. You can write at any hour.';}catch(e){}
    $('loading').hidden=$('notfound').hidden=true;$('content').hidden=false;scrollTo(0,0);
  }
  function lost(){$('loading').hidden=true;$('notfound').hidden=false;}
  function start(){
    if(location.hash==='#example'){open(EXAMPLE);return;}
    if(!key||!window.Enkiama){lost();return;}
    window.Enkiama.rpc('get_booking',{p_token:key}).then(function(r){var b=Array.isArray(r)?r[0]:r;if(b&&b.traveller_name)open(b);else lost();}).catch(lost);
  }
  addEventListener('hashchange',function(){if(location.hash==='#example'&&$('content').hidden)open(EXAMPLE);});
  start();
})();
