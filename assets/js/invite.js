/* An invitation that lives in its own link. Nothing is stored; everything in the link is treated as plain text. */
(function(){
  'use strict';
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};
  var card=document.getElementById('ivCard');if(!card)return;
  var es=document.documentElement.lang==='es',base=es?'../':'';
  var WHEN=[T('in July or August {y}'),T('in September or October {y}'),T('in December {y}'),T('in January or February {y}'),T('in {y}, whenever we can agree')];
  var LONG=[T('About a week'),T('About ten days'),T('About two weeks'),T('About three weeks')];
  var WHAT=[T('the animals'),T('the top of Kilimanjaro'),T('Kilimanjaro from below'),T('the Maasai valley'),T('Zanzibar')];
  var PICS=[['elephants-walking.webp',T('A line of elephants crossing dry grassland')],['places/kilimanjaro-1100.webp',T('Kilimanjaro above the clouds')],['places/kilimanjaro-1100.webp',T('Kilimanjaro above the clouds')],['enkiama-guests-road.webp',T('Enkiama guests walking down a dirt road')],['places/zanzibar-1100.webp',T('Boats off Zanzibar at sunset')]];
  function clean(s,n){return String(s==null?'':s).replace(/[\u0000-\u0009\u000b-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/https?:\/\/\S*|www\.\S*/gi,'').trim().slice(0,n);}
  function mid(g){return es?g.replace(/^(Los|Las|El|La)\b/,function(x){return x.toLowerCase();}):g.replace(/^The\b/,'the');}
  function whole(v,a,b,d){v=Math.round(+v);return v>=a&&v<=b?v:d;}
  function tidy(a){var y=new Date().getFullYear();return {g:clean(a[1],44),b:clean(a[2],28),w:whole(a[3],0,4,0),y:whole(a[4],2026,y+6,y+1),l:whole(a[5],0,3,2),k:whole(a[6],1,31,17),n:whole(a[7],1,40,1),m:whole(a[8],1,40,1),t:clean(a[9],280)};}
  function pack(d){var s=JSON.stringify([1,d.g,d.b,d.w,d.y,d.l,d.k,d.n,d.m,d.t]),b='';new TextEncoder().encode(s).forEach(function(c){b+=String.fromCharCode(c);});return btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
  function unpack(h){try{var b=atob(h.replace(/-/g,'+').replace(/_/g,'/')),a=JSON.parse(new TextDecoder().decode(Uint8Array.from(b,function(c){return c.charCodeAt(0);})));return Array.isArray(a)&&a[0]===1&&clean(a[1],44)?tidy(a):null;}catch(e){return null;}}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function list(k){var L=WHAT.filter(function(_,i){return k>>i&1;});return L.length<2?L.join(''):L.slice(0,-1).join(', ')+T(' and ')+L[L.length-1];}
  function paint(d,live){
    var first=0;while(first<4&&!(d.k>>first&1))first++;
    card.textContent='';var p=el('div','iv-pic'),im=el('img');im.src=base+'assets/images/'+PICS[first][0];im.alt=PICS[first][1];p.append(im);
    var b=el('div','iv-in');b.append(el('p','iv-lead',T('Come to Tanzania with {g}.',{g:mid(d.g)})));
    b.append(el('p','iv-line',T('{l}, {w}. For {k}.',{l:LONG[d.l],w:WHEN[d.w].replace('{y}',d.y),k:list(d.k)})));
    b.append(el('p','iv-line',(d.n===1?T('One person is going.'):T('{n} people are going.',{n:d.n}))+' '+(d.m===1?T('There is room for one more.'):T('There is room for {m} more.',{m:d.m}))));
    if(d.t)b.append(el('p','iv-words',d.t));if(d.b)b.append(el('p','iv-by',d.b));
    var f=el('div','iv-foot');f.append(el('p','',T('Written by the organiser. Enkiama Expeditions plans the journey and speaks to each person before anything is agreed.')));
    if(live){var a=el('a','',T('I might come'));a.href='begin.html';a.setAttribute('data-talk','');a.setAttribute('data-talk-topic',T('I have an invitation to travel with {g}{b}. I might come. ',{g:mid(d.g),b:d.b?' ('+d.b+')':''}));f.append(a);}
    b.append(f);card.append(p,b);
  }
  var form=document.querySelector('.iv-form');
  if(!form){
    var d=unpack(location.hash.slice(1));addEventListener('hashchange',function(){location.reload();});
    if(d){paint(d,true);document.title=T('Come to Tanzania with {g}.',{g:mid(d.g)});}
    else{document.querySelector('.iv-read').hidden=true;document.querySelector('.iv-full').hidden=true;document.querySelector('.iv-empty').hidden=false;}
    return;
  }
  var E=form.elements,note=document.querySelector('.iv-note'),see=document.querySelector('.iv-see'),y=new Date().getFullYear()+(new Date().getMonth()>8?1:0),i;
  for(i=0;i<3;i++)E.year.append(new Option(y+i,y+i));
  function read(){var k=0;[].forEach.call(E.what,function(c){if(c.checked)k|=1<<c.value;});return tidy([1,E.group.value||E.group.placeholder,E.by.value,E.when.value,E.year.value,E.long.value,k||1,E.n.value,E.m.value,E.words.value]);}
  function link(d){return (window.EnkAddress||String)(new URL('invite.html',location.href).href.split('#')[0])+'#'+pack(d);}
  function show(){var d=read();paint(d,false);see.href=link(d);note.textContent='';}
  function ready(){if(clean(E.group.value,44))return true;note.textContent=T('Give the group a name first. It goes in the headline.');E.group.focus();return false;}
  form.addEventListener('input',show);form.addEventListener('change',show);form.addEventListener('submit',function(e){e.preventDefault();});
  see.addEventListener('click',function(e){if(!ready())e.preventDefault();});
  document.querySelector('.iv-copy').addEventListener('click',function(){if(!ready())return;var l=link(read());
    (navigator.clipboard?navigator.clipboard.writeText(l):Promise.reject()).then(function(){note.textContent=T('Copied. Paste it wherever they will read it.');},function(){prompt(T('Copy this link'),l);});});
  document.querySelector('.iv-wa').addEventListener('click',function(){if(!ready())return;var d=read(),w=open('https://wa.me/?text='+encodeURIComponent(T('Come to Tanzania with {g}.',{g:mid(d.g)})+' '+link(d)),'_blank');if(w)try{w.opener=null;}catch(e){}});
  show();window.EnkiamaInvite={pack:pack,unpack:unpack};
})();
