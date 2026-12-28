/* A letter from somebody who is back. Private unless they say otherwise; nothing is shown as sent unless it was saved. */
(function(){
  var T=window.EnkT||function(s){return s;},f=document.getElementById('bForm');if(!f)return;
  function $(i){return document.getElementById(i);}
  var L=window.EnkiamaLetter,check=L.mail($('bMail')),a=$('bLetter'),b=$('bSend'),say=$('bSay'),KEY='enkiama.barua';
  try{a.value=sessionStorage.getItem(KEY)||'';}catch(e){}
  function look(){a.style.height='auto';a.style.height=a.scrollHeight+'px';try{sessionStorage.setItem(KEY,a.value);}catch(e){}}
  a.addEventListener('input',look);look();
  (function hp(n){if(window.Enkiama&&window.Enkiama.honeypot)window.Enkiama.honeypot(f);else if(n)setTimeout(function(){hp(n-1);},250);})(20);
  f.insertBefore(L.step(1,T('You are writing. Nothing is sent yet.')),f.firstChild);
  function done(){f.hidden=true;$('bThanks').hidden=false;$('bThanks').querySelector('p').focus();try{sessionStorage.removeItem(KEY);}catch(e){}}
  f.addEventListener('submit',function(e){
    e.preventDefault();if(b.disabled)return;
    if(a.value.trim().length<15){say.textContent=T('A sentence or two is enough, but we need that much.');a.focus();return;}
    var bad=check();if(bad)return L.tell(say,bad);
    if(window.Enkiama&&window.Enkiama.isBot&&window.Enkiama.isBot(f))return done();
    say.textContent='';
    L.review(f,{letter:a.value.trim(),rows:[[T('From'),[$('bName').value.trim(),$('bMail').value.trim()].filter(Boolean).join(', ')],[T('Where it happened'),$('bPlace').value.trim()],[T('May we print it?'),$('bYes').checked?T('Yes, with your first name'):T('No, it stays private')]],
      send:function(){return window.Enkiama.insert('letters',{letter:a.value.trim(),contact:$('bMail').value.trim(),name:$('bName').value.trim()||null,place:$('bPlace').value.trim()||null,consent_to_publish:$('bYes').checked});},done:done});
  });
})();
