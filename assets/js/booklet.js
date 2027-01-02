/* booklet.html: the plan of one journey as a small book. The same private key as its page, and nothing leaves this device.
   Pages are made here, one after another, each block in the first page where it fits. */
(function(){
  'use strict';
  function $(i){return document.getElementById(i);}
  var q=new URLSearchParams(location.search),key=q.get('k')||'',PL=window.EnkiamaPlaces,es=false,B,P,N=null,BORDER='',host=$('bkPages'),priced=false,KEEP={},face='';
  var L=function(a,b){return es?b:a;};
  function make(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function list(v){return Array.isArray(v)?v:[];}
  function dot(s){s=String(s).trim();return /[.!?…]$/.test(s)?s:s+'.';}
  function low(s){return s.charAt(0).toLowerCase()+s.slice(1);}
  function day(d,o){return new Date(d+'T12:00:00').toLocaleDateString(es?'es-ES':'en-GB',o||{day:'numeric',month:'long',year:'numeric'});}
  function span(a,b){var s=a.slice(0,7)===b.slice(0,7),y=a.slice(0,4)===b.slice(0,4),x=day(a,s?{day:'numeric'}:y?{day:'numeric',month:'long'}:null);return L(x+' to ','Del '+x+' al ')+day(b)+'.';}
  function money(n){return new Intl.NumberFormat(es?'es-ES':'en-GB',{style:'currency',currency:P.currency||'EUR',minimumFractionDigits:n%1?2:0,maximumFractionDigits:2,useGrouping:'always'}).format(n);}
  function num(n){return new Intl.NumberFormat(es?'es-ES':'en-GB',{useGrouping:'always'}).format(n);}
  function src(n){return /^[a-z0-9-]+$/.test(n||'')?'assets/images/album/'+n+'.webp':'';}
  function photo(n,c){var f=make('div',c||'ph'),m=make('img');m.alt='';m.src=src(n)||src('lengai-plain');f.appendChild(m);return f;}
  /* a printer keeps a JPEG as it is, and blows up a WebP to ten times its weight: so the file stays light enough to send */
  function light(){return Promise.all([].map.call(host.querySelectorAll('.ph img, .pic img'),function(m){return (m.decode?m.decode():Promise.resolve()).then(function(){if(/^blob:/.test(m.src))return;if(KEEP[m.src]){m.src=KEEP[m.src];return;}var w=Math.min(1600,m.naturalWidth),c=make('canvas'),from=m.src;c.width=w;c.height=Math.round(w*m.naturalHeight/m.naturalWidth);c.getContext('2d').drawImage(m,0,0,c.width,c.height);return new Promise(function(ok){c.toBlob(function(b){if(b)m.src=KEEP[from]=URL.createObjectURL(b);ok();},'image/jpeg',.88);}).then(function(){return m.decode&&m.decode();});}).catch(function(){});}));}
  function page(c){var p=make('section','pg'+(c?' '+c:''));host.appendChild(p);return p;}
  function text(c){var p=page(c),b=make('div','in');p.appendChild(b);return b;}
  function over(b){return b.scrollHeight>b.clientHeight+1;}

  /* put a block where it fits; a block longer than a page goes on in the next one, sentence by sentence */
  function flow(b,block,next){
    b.appendChild(block);if(!over(b))return b;
    block.remove();if(b.childElementCount&&b.lastElementChild.getBoundingClientRect().bottom-b.getBoundingClientRect().top>b.getBoundingClientRect().height*.3){b=next();b.appendChild(block);if(!over(b))return b;block.remove();}
    var parts=[].slice.call(block.children),into=make('div',block.className);b.appendChild(into);
    while(parts.length){
      var x=parts.shift();into.appendChild(x);if(!over(b))continue;
      var words=x.tagName==='P'||x.tagName==='BLOCKQUOTE'?x.textContent.match(/[^.!?…]+[.!?…]*\s*/g)||[]:[];x.remove();
      if(words.length>1){var fit=x.cloneNode(false),rest=[];into.appendChild(fit);while(words.length){fit.textContent+=words[0];if(over(b)){fit.textContent=fit.textContent.slice(0,-words[0].length);rest=words.slice();break;}words.shift();}
        if(!fit.textContent.trim())fit.remove();if(rest.length){var y=x.cloneNode(false);y.textContent=rest.join('');x=y;}else continue;}
      b=next();into=make('div',block.className);b.appendChild(into);into.appendChild(x);if(over(b)&&!words.length)continue;if(over(b)){x.remove();parts.unshift(x);}
    }
    return b;
  }
  function title(b,t){var h=make('h2','',t);b.parentNode.classList.add('sec');b.appendChild(h);}

  function cover(D){
    var p=page('cover'),first=D.filter(function(d){return d.place==='serengeti'||d.place==='kilimanjaro';})[0]||D.filter(function(d){return d.img&&d.place!=='arusha';})[0];
    face=first?first.place==='serengeti'?'acacia-sunrise':first.place==='kilimanjaro'?'kibo-cloud':first.img:'lengai-plain';p.appendChild(photo(face));
    var l=make('img','logo');l.src='assets/logo-footer.png';l.alt='Enkiama Tanzania';p.appendChild(l);
    var t=make('div','tt'),n=B.journey_title||L('Your journey','Vuestro viaje');t.appendChild(make('h1',n.length>26?'long':'',n));t.appendChild(make('p','',(B.example?'':L('For ','Para '))+B.traveller_name+(B.depart_date?'.\n':'')+(B.depart_date&&B.return_date?span(B.depart_date,B.return_date):'')));t.lastChild.style.whiteSpace='pre-line';p.appendChild(t);
  }
  function letter(){
    var n=P.note||B.welcome_note;if(!n)return;var b=text('letter'),x=make('div');title(b,L('A letter from Baraka.','Una carta de Baraka.'));
    n.split(/\n+/).filter(Boolean).concat('Baraka').forEach(function(s){x.appendChild(make('p','',s));});flow(b,x,function(){return text('letter');});
  }
  function map(D){
    var S=[],M=window.EnkiamaTripMap;D.forEach(function(d){var p=PL[d.place];if(p&&!d.home&&(!S.length||S[S.length-1].k!==d.place))S.push({k:d.place,p:p,fly:!!d.fly});});if(!M||!BORDER||S.length<2)return;
    var p=page('map'),pts=S.map(function(s){return M.xy(s.p);}),NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 1000 968');
    function el(t,o){var e=document.createElementNS(NS,t);for(var k in o)e.setAttribute(k,o[k]);s.appendChild(e);return e;}
    el('path',{d:BORDER,fill:'#1c3325',stroke:'#e6cf9f','stroke-width':2.5,'stroke-opacity':.7});
    for(var i=1;i<pts.length;i++)el('path',{d:M.leg(pts[i-1],pts[i],S[i].fly),fill:'none',stroke:'#fffaf0','stroke-width':6,'stroke-linecap':'round','stroke-dasharray':S[i].fly?'1 15':'none'});
    pts.forEach(function(a){el('circle',{cx:a[0],cy:a[1],r:10,fill:'#e6cf9f',stroke:'#12211a','stroke-width':4});});
    p.appendChild(make('h2','',L('The way you go.','Por dónde vais.')));p.appendChild(s);var o=make('ol');S.forEach(function(x,i){o.appendChild(make('li','',(i+1)+'. '+(es?x.p.es:x.p.en)));});p.appendChild(o);
  }
  function days(D){
    var i=0;while(i<D.length){
      var k=D[i].place,j=i;while(j<D.length&&D[j].place===k&&!D[j].home===!D[i].home)j++;
      var pl=PL[k],b,name=D[i].home?L('Home','A casa'):pl?(es?pl.es:pl.en):D[i].title,all0=D.slice(i,j).map(function(d){return d.img;}).concat(pl?pl.img:[]).filter(Boolean),pic=all0.filter(function(x){return x!==face;})[0]||all0[0],pictures=D.slice(i,j).map(function(d){return d.img;}).concat(pl?pl.img:[]).filter(function(x,n,a){return x&&x!==pic&&a.indexOf(x)===n;});
      if(D[i].home&&b0){b=b0;}else{var o=page('open'),f=photo(pic);f.appendChild(make('h2','',name));o.appendChild(f);b=make('div','in');o.appendChild(b);}
      for(var n=i;n<j;n++)b=flow(b,one(D[n],n),function(){return text();});
      /* a page that ends early is finished with a photograph */
      var used=b.lastElementChild?b.lastElementChild.getBoundingClientRect().bottom-b.getBoundingClientRect().top:0,all=b.getBoundingClientRect().height;
      if(!b.parentNode.classList.contains('open')&&pictures.length&&used/all<.62&&!(D[j]&&D[j].home)){var ph=make('div'),im=make('img');im.alt='';im.src=src(pictures[0]);ph.appendChild(im);ph.style.cssText='position:absolute;left:0;right:0;bottom:0;height:'+((1-used/all)*178-4).toFixed(1)+'mm';var no=b.parentNode;no.appendChild(ph);no.classList.add('pic');}
      var b0=b;i=j;
    }
  }
  function one(d,n){
    var x=make('div','day'),w=L('Day ','Día ')+(n+1);if(B.depart_date){var t=new Date(B.depart_date+'T12:00:00');t.setDate(t.getDate()+n);w+=', '+t.toLocaleDateString(es?'es-ES':'en-GB',{weekday:'long',day:'numeric',month:'long'});}
    x.appendChild(make('p','when',w+(d.mark?'. '+d.mark:'')));x.appendChild(make('h3',String(d.title||'').length>34?'long':'',d.title||''));
    String(d.words||'').split(/\n+/).filter(Boolean).forEach(function(s){x.appendChild(make('p','',s));});
    var s=[];if(d.sleep)s.push(L('You sleep: ','Dormís: ')+dot(d.sleep));if(d.meals)s.push(L('Meals: ','Comidas: ')+dot(low(d.meals)));s.forEach(function(y){x.appendChild(make('p','soft',y));});
    [d.top,d.note].filter(Boolean).forEach(function(y){x.appendChild(make('blockquote','word',y));});return x;
  }
  /* the nights on the mountain, drawn at their true heights */
  function heights(D){
    var c=window.EnkiamaClimb(D),r=c&&c.route&&N&&N.routes.filter(function(x){return x.slug===c.route;})[0];if(!r||r.nights.length!==c.n)return;
    var hi=EnkiamaHighBed(r),pts=[];r.nights.forEach(function(n,i){pts.push([n[0],n[1]]);if(i===hi)pts.push(['Uhuru',5895,1]);});
    var b=text('hts'),W=480,H=250,X=function(i){return 14+i*(W-28)/(pts.length-1);},Y=function(m){return H-8-(m-2400)/(5895-2400)*(H-34);},NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg');title(b,L('Your nights on the mountain.','Vuestras noches en la montaña.'));
    s.setAttribute('viewBox','0 0 '+W+' '+H);function el(t,o,x){var e=document.createElementNS(NS,t);for(var k in o)e.setAttribute(k,o[k]);if(x)e.textContent=x;s.appendChild(e);}
    var line='M'+pts.map(function(p,i){return X(i).toFixed(1)+' '+Y(p[1]).toFixed(1);}).join(' L');el('path',{d:line+' L'+X(pts.length-1)+' '+H+' L'+X(0)+' '+H+'Z',fill:'#e9dfc8'});el('path',{d:line,fill:'none',stroke:'#1c3325','stroke-width':2.4,'stroke-linejoin':'round'});pts.forEach(function(p,i){el('circle',{cx:X(i),cy:Y(p[1]),r:p[2]?6:4.5,fill:p[2]?'#b8924f':'#1c3325'});});
    b.appendChild(s);var u=make('ul','nn');pts.forEach(function(p){var l=make('li');l.appendChild(make(p[2]?'b':'span','',p[2]?L('The top, Uhuru Peak','La cumbre, pico Uhuru'):p[0]));l.appendChild(make('span','',num(p[1])+' m'));u.appendChild(l);});b.appendChild(u);
  }
  function rows(a){var u=make('ul','rows');a.forEach(function(x){var l=make('li',Array.isArray(x)?'r2':'');if(Array.isArray(x))x.forEach(function(y){l.appendChild(make('span','',y));});else l.textContent=x;u.appendChild(l);});return u;}
  function care(){
    var b=text(),next=function(){return text();},x=make('div');title(b,L('Who looks after you.','Quién cuida de vosotros.'));if(P.guide)x.appendChild(make('p','',P.guide));if(P.who_answers)x.appendChild(make('p','',P.who_answers));[].forEach.call(x.children,function(p){p.style.cssText='font:400 12.5pt/1.45 Fraunces,serif;margin-bottom:3mm';});b=flow(b,x,next);
    [[L('Included','Incluido'),P.included],[L('Not included','No incluido'),P.not_included]].forEach(function(y){if(!list(y[1]).length)return;var d=make('div');d.appendChild(make('h3','sub',y[0]));[].slice.call(rows(y[1]).children).forEach(function(l){var p=make('p','',l.textContent);p.style.cssText='padding:1.8mm 0;border-top:.3mm solid rgba(15,23,18,.25)';d.appendChild(p);});b=flow(b,d,next);});
  }
  function price(){
    if(!priced||P.prices==='hidden'||!(+P.price))return;var b=text(),H=list(P.people);title(b,L('What it costs.','Lo que cuesta.'));b.appendChild(make('p','big',money(+P.price)));var p=make('p','',P.price_for?L('For ','Para ')+dot(P.price_for):L('For everything in this booklet.','Por todo lo que hay en este cuaderno.'));p.style.margin='3mm 0 8mm';b.appendChild(p);
    if(H.length)b.appendChild(rows(H.map(function(h){return [h.name,money(h.lines.reduce(function(n,l){return n+ +l.amount;},0))];})));
    else b.appendChild(rows([[L('The deposit, which confirms the journey','La señal, que confirma el viaje'),money(+P.deposit)],[L('The rest, by ','El resto, antes del ')+day(P.balance_due),money(P.price-P.deposit)]]));
    if(P.if_plans_change){b.appendChild(make('h3','sub',L('If plans change','Si cambian los planes')));b=flow(b,(function(){var d=make('div');d.appendChild(make('p','',P.if_plans_change));return d;})(),function(){return text();});}
  }
  function notes(n){var p=page('sec'),b=make('div','in');p.appendChild(b);if(!n)b.appendChild(make('h2','',L('For your notes.','Para vuestras notas.')));var l=make('div','lines');if(n)l.style.top='15mm';p.appendChild(l);}
  function back(){var p=page('back');p.appendChild(make('p','q',L('Keep a corner of the bag empty. You always bring something home.','Dejad un rincón de la bolsa vacío. Siempre se vuelve con algo.')));var b=make('div','bt'),l=make('img','logo');l.src='assets/logo-footer.png';l.alt='';b.appendChild(l);b.appendChild(make('p','','Enkiama Expeditions, Tanzania'));b.appendChild(make('p','','enkiama.com'));p.appendChild(b);}

  function draw(){
    var D=list(P.days);host.textContent='';host.hidden=false;host.style.setProperty('--z',1);
    cover(D);letter();map(D);days(D);heights(D);care();price();
    notes(0);var n=1;while((host.childElementCount+1)%4)notes(n++);back();      /* a multiple of four, so that a printer can fold it */
    [].forEach.call(host.children,function(p,i){if(i&&!p.classList.contains('back')&&!p.classList.contains('pic')&&!p.classList.contains('map'))p.appendChild(make('p','no',String(i+1)));});
    size();light().then(function(){document.documentElement.dataset.ready=host.childElementCount;});
  }
  function size(){var w=document.documentElement.clientWidth,one=w<900,z=one?(w-24)/559.4:Math.min(1.25,(w-80)/1118.8);host.classList.toggle('one',one);host.style.setProperty('--z',Math.max(.3,z).toFixed(4));}
  function script(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src='assets/js/'+u+'.js';s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
  function open(b,p){
    B=b;P=p;es=p.lang==='es';if(es)document.documentElement.lang='es';document.title=(b.journey_title||L('Your journey','Vuestro viaje'))+', Enkiama';
    if(es){$('bkBack').textContent='Volver a vuestra página';$('bkSave').textContent='Guardarlo en PDF o imprimirlo';$('bkPriceBox').lastElementChild.textContent='Con el precio';}
    $('bkHow').textContent=L('In the window that opens, choose “Save as PDF”. On paper, choose “booklet” and two sides.','En la ventana que se abre, elegid «Guardar como PDF». En papel, elegid «folleto» y dos caras.');
    $('bkBack').href='journey.html'+(key?'?k='+encodeURIComponent(key):location.hash);$('bkPriceBox').hidden=p.prices==='hidden'||!(+p.price);
    return Promise.all([script('trip-map').catch(function(){}),fetch('data/kilimanjaro-nights.json').then(function(r){return r.json();}).then(function(n){N=n;}).catch(function(){}),fetch('journey.html').then(function(r){return r.text();}).then(function(h){BORDER=(h.match(/id="mnBorder" d="([^"]+)"/)||[])[1]||'';}).catch(function(){}),document.fonts.load('400 30px Fraunces'),document.fonts.load('400 14px "Instrument Sans"')]).then(function(){$('bkSay').hidden=true;$('bkBar').hidden=false;draw();});
  }
  function say(h,w){$('bkSay').querySelector('h1').textContent=h;$('bkSay').querySelector('p').textContent=w;}
  function ask(fn){var E=window.Enkiama;return fetch(E.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:E.key,Authorization:'Bearer '+E.key,'Content-Type':'application/json'},body:JSON.stringify({p_token:key})}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();});}
  $('bkPrice').addEventListener('change',function(){priced=this.checked;draw();});
  $('bkSave').addEventListener('click',function(){light().then(function(){print();});});
  addEventListener('resize',size);
  if(location.hash==='#look'||location.hash==='#example'){var l=null;try{l=JSON.parse(localStorage.getItem('enkiama.look'));}catch(e){}if(location.hash==='#example')l=window.EnkBookletExample||null;if(l&&l.proposal){open(l.booking,l.proposal);return;}}
  if(key.length<32){say('This booklet needs its own link.','It is on the page of your journey. Open that page, and look for “A booklet to keep”.');return;}
  Promise.all([ask('get_booking'),ask('get_proposal')]).then(function(r){var b=Array.isArray(r[0])?r[0][0]:r[0];if(b&&r[1]&&list(r[1].days).length)return open(b,r[1]);say('This booklet is not ready yet.','When your plan is ready, it will be here.');}).catch(function(){say('We could not open it just now.','Check the connection, and load this page again.');});
})();
