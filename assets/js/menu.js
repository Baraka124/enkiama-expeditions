/* Menu: the country is the menu. Its outline is a window, its names stand around it with a line to each place,
   and moving across the land changes the view. On a phone the names go by under a finger.
   Opening, closing and the focus trap live in each page's header script. */
(function(){
  var menu=document.getElementById('ehOverlay');
  if(!menu||!menu.classList.contains('mn')) return;
  var all=function(q){return [].slice.call(menu.querySelectorAll(q));};
  var pins=all('.mn-pin'),imgs=all('.mn-img'),links=all('.mn-places a'),svg=menu.querySelector('.mn-map svg'),map=menu.querySelector('.mn-map'),row=menu.querySelector('.mn-places ul'),lead=menu.querySelector('.mn-lead');
  var name=document.getElementById('mnName'),line=document.getElementById('mnLine'),idle={name:name.textContent,line:line.textContent},now=null;
  var wide=window.matchMedia('(min-width:1101px)'),calm=window.matchMedia('(prefers-reduced-motion:reduce)');
  var AT={},KEY={};
  pins.forEach(function(p){var k=p.getAttribute('data-place'),t=p.getAttribute('transform').match(/[\d.]+/g);AT[k]=[+t[0],+t[1]];KEY[k]=p;});

  /* photographs are fetched only when asked for */
  function load(img){var src=img.getAttribute('data-href');if(src){img.setAttribute('href',src);img.removeAttribute('data-href');}}
  function show(key){
    now=key;var pin=KEY[key];
    pins.forEach(function(p){p.classList.toggle('on',p===pin);});
    imgs.forEach(function(i){var on=i.getAttribute('data-img')===(key||'default');if(on)load(i);i.classList.toggle('on',on);});
    links.forEach(function(a){a.classList.toggle('on',a.getAttribute('data-place')===key);});
    [].forEach.call(lead.children,function(g){g.classList.toggle('on',g.getAttribute('data-k')===key);});
    name.textContent=pin?pin.getAttribute('data-name'):idle.name;line.textContent=pin?pin.getAttribute('data-line'):idle.line;
  }

  /* where the names stand: up the Kenyan border like steps, along the coast, and below the south and the west */
  var STEPS=['serengeti','ngorongoro','great-rift','kilimanjaro','arusha','manyara','tarangire'],UP={serengeti:1,ngorongoro:1,'great-rift':1,kilimanjaro:1};
  function border(y){return y<190?420+1.71*y:745+(y-190)*1.05;}
  function stand(){
    var li={};links.forEach(function(a){li[a.getAttribute('data-place')]=a.parentNode;});lead.textContent='';
    if(!wide.matches){links.forEach(function(a){a.parentNode.style.transform='';});return;}
    var b=svg.getBoundingClientRect(),m=map.getBoundingClientRect(),k=b.width/1000,step=Math.max(45,30/k),low=300+(step-45)*4.2,put={};
    if(!k)return;
    STEPS.forEach(function(s,i){var y=low-(6-i)*step;put[s]=[Math.max(border(y)+46,AT[s][0]+44),y];});
    put.zanzibar=[966,Math.max(low+step,Math.min(430,449-step/2))];put.stonetown=[966,put.zanzibar[1]+step];put.nyerere=[966,Math.max(632,put.stonetown[1]+step)];put.ruaha=[396,816];put.mahale=[24,655];
    Object.keys(put).forEach(function(s){
      var a=AT[s],q=put[s],d,x=q[0]-9,e=li[s];
      if(s==='ruaha')d='V'+q[1]+'H'+(q[0]+9);else if(s==='mahale')d='V'+(q[1]-22);
      else if(UP[s])d='V'+q[1].toFixed(1)+'H'+x.toFixed(1);
      else d='L'+(a[0]+Math.abs(q[1]-a[1])).toFixed(1)+' '+q[1].toFixed(1)+'H'+x.toFixed(1);
      var g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('data-k',s);
      ['u','o'].forEach(function(c){var p=document.createElementNS(g.namespaceURI,'path');p.setAttribute('class',c);p.setAttribute('d','M'+a[0]+' '+a[1]+d);g.appendChild(p);});lead.appendChild(g);
      var X=b.left-m.left+q[0]*k,Y=b.top-m.top+q[1]*k,w=e.offsetWidth,h=e.offsetHeight;if(s==='ruaha')X-=w;if(s==='mahale')X=Math.min(X,b.left-m.left+122*k-w);
      e.style.transform='translate('+X.toFixed(1)+'px,'+(Y-h/2).toFixed(1)+'px)';
    });
    show(now);
  }

  /* a name, or the land nearest to the pointer */
  function near(e){
    var b=svg.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*1000,y=(e.clientY-b.top)/b.height*968,best=null,d=1e9;
    for(var s in AT){var q=Math.pow(AT[s][0]-x,2)+Math.pow(AT[s][1]-y,2);if(q<d){d=q;best=s;}}
    return d<230*230?best:null;
  }
  links.forEach(function(a){var key=a.getAttribute('data-place');['mouseenter','focus'].forEach(function(t){a.addEventListener(t,function(){if(wide.matches)show(key);});});});
  var wait=0;
  svg.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||!wide.matches)return;var s=near(e);clearTimeout(wait);if(s&&s!==now)wait=setTimeout(function(){show(s);},70);});
  svg.addEventListener('click',function(e){
    var s=near(e);if(!s)return;
    if(wide.matches){var a=menu.querySelector('.mn-places a[data-place="'+s+'"]');if(a)location.href=a.href;}else bring(s);
  });

  /* the phone: the name in the middle is the place in the picture */
  function bring(s,still){var a=menu.querySelector('.mn-places a[data-place="'+s+'"]');if(a)row.scrollTo({left:a.offsetLeft-row.offsetLeft-(row.clientWidth-a.offsetWidth)/2,behavior:still||calm.matches?'instant':'smooth'});}
  function middle(){var c=row.getBoundingClientRect().left+row.clientWidth/2,best=null,d=1e9;links.forEach(function(a){var r=a.getBoundingClientRect(),q=Math.abs(r.left+r.width/2-c);if(q<d){d=q;best=a.getAttribute('data-place');}});return best;}
  row.addEventListener('scroll',function(){if(wide.matches)return;clearTimeout(wait);wait=setTimeout(function(){var s=middle();if(s!==now)show(s);},60);},{passive:true});
  var sx=0,sy=0;
  svg.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
  svg.addEventListener('touchend',function(e){var t=e.changedTouches[0],dx=t.clientX-sx;if(wide.matches||Math.abs(dx)<40||Math.abs(t.clientY-sy)>Math.abs(dx))return;var k=links.map(function(a){return a.getAttribute('data-place');}),i=k.indexOf(now)+(dx<0?1:-1);if(k[i])bring(k[i]);},{passive:true});

  var here=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'');
  all('a[href$=".html"]').forEach(function(a){if(a.getAttribute('href')===here+'.html')a.setAttribute('aria-current','page');});
  var wasOpen=false;
  new MutationObserver(function(){
    var isOpen=menu.classList.contains('open');
    if(isOpen===wasOpen)return;
    wasOpen=isOpen;
    if(!isOpen)return;
    show(KEY[here]?here:null);menu.scrollTop=0;stand();
    if(!wide.matches){var s=KEY[here]?here:'kilimanjaro';bring(s,true);show(s);}
  }).observe(menu,{attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',function(){if(wasOpen)stand();});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(wasOpen)stand();});
})();
