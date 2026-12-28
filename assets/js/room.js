/* Enkiama's own messages: one private page, opened by the key in its link. Nothing is shown as sent unless it was saved. */
(function(){
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;},root=document.querySelector('.rm');if(!root)return;
  var es=document.documentElement.lang==='es',key=((location.hash.match(/k=([a-f0-9]{32})/)||[])[1])||'',list=root.querySelector('ol'),form=root.querySelector('form'),area=form.querySelector('textarea'),say=form.querySelector('.rm-say'),go=form.querySelector('button'),seen=-1;
  function call(fn,args){return fetch(window.Enkiama.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:window.Enkiama.key,Authorization:'Bearer '+window.Enkiama.key,'Content-Type':'application/json'},body:JSON.stringify(args)}).then(function(r){if(!r.ok)throw new Error('no');return r.json();});}
  function when(t){return new Date(t).toLocaleString(es?'es':'en-GB',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});}
  function row(from,body,at,first){
    var li=document.createElement('li'),h=document.createElement('p'),b=document.createElement('p');li.className=from==='enkiama'?'is-enkiama':'is-you';h.className='rm-who';b.className='rm-body';
    h.textContent=(from==='enkiama'?'Enkiama':first?T('Your letter'):T('You'))+', '+when(at);b.textContent=body;li.append(h,b);return li;
  }
  function state(s){root.dataset.state=s;}
  function draw(d){
    if(!d){state('none');return;}
    state('open');if(d.messages.length===seen)return;
    var more=seen>=0&&d.messages.length>seen;seen=d.messages.length;list.textContent='';
    list.append(row('guest',d.letter.replace(/\n\nAnswer by:[^\n]*$/,''),d.since,true));d.messages.forEach(function(m){list.append(row(m.from,m.body,m.at));});
    root.querySelector('.rm-wait').hidden=!!d.messages.some(function(m){return m.from==='enkiama';});
    if(more)list.lastChild.scrollIntoView({block:'nearest'});
  }
  function load(){return call('read_room',{p_key:key}).then(draw).catch(function(){if(seen<0)state('off');});}
  /* the other language opens the same page */
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="messages.html"]');if(a&&key&&a.href.indexOf('#')<0)a.href+='#k='+key;},true);
  if(!key){state('none');return;}
  document.querySelector('.rm-copy').addEventListener('click',function(){var b=this;navigator.clipboard.writeText(location.href).then(function(){b.textContent=T('Copied');});});
  form.addEventListener('submit',function(e){
    e.preventDefault();var v=area.value.trim();if(go.disabled)return;
    if(v.length<2){say.textContent=T('Write something first.');area.focus();return;}
    go.disabled=true;say.textContent=T('Sending\u2026');
    call('write_room',{p_key:key,p_body:v}).then(function(r){
      if(r&&r.ok){area.value='';say.textContent=T('Sent.');return load();}
      say.textContent={links:T('Please send fewer links.'),many:T('That is a lot for one day. Write to us again tomorrow, or by email.'),words:T('Write something first.')}[r&&r.why]||T('This page is closed. Please write us a new letter.');
    }).catch(function(){say.textContent=T('It was not sent, and it is still here. Please try again.');}).then(function(){go.disabled=false;});
  });
  function start(){if(!window.Enkiama){setTimeout(start,120);return;}load();setInterval(function(){if(!document.hidden)load();},30000);document.addEventListener('visibilitychange',function(){if(!document.hidden)load();});}
  start();
})();
