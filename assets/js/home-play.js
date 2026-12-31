/* Homepage, answering the hand: the light on the mountain follows the pointer, scenes look around,
   the route has a height at every point, and the sun can be taken and moved. Everything here is extra:
   without it, or with reduced motion, the page reads the same. */
(function(){
  'use strict';
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  /* follow a pointer smoothly and only while something moves */
  function follow(el,set){
    var tx=0,ty=0,x=0,y=0,run=false;
    function step(){x+=(tx-x)*.09;y+=(ty-y)*.09;set(x,y);if(Math.abs(tx-x)+Math.abs(ty-y)>.002)requestAnimationFrame(step);else run=false;}
    function go(){if(!run){run=true;requestAnimationFrame(step);}}
    el.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;var r=el.getBoundingClientRect();tx=clamp((e.clientX-r.left)/r.width*2-1,-1,1);ty=clamp((e.clientY-r.top)/r.height*2-1,-1,1);go();},{passive:true});
    el.addEventListener('pointerleave',function(){tx=0;ty=0;go();});
  }

  /* first screen: depth, and a sun behind the mountain that goes where you point */
  var home=document.getElementById('home');
  if(home&&fine&&!calm){
    home.classList.add('hk-alive');
    follow(home,function(x,y){home.style.setProperty('--px',x.toFixed(4));home.style.setProperty('--py',y.toFixed(4));});
  }

  /* five worlds: on a computer one is open and the others wait beside it; on a phone they slide */
  var stack=document.querySelector('.wd-stack');
  if(stack){
    var worlds=[].slice.call(stack.querySelectorAll('.wd')),wide=matchMedia('(min-width:861px)'),wait=0;
    if(fine&&!calm) worlds.forEach(function(w){w.classList.add('wd-look');follow(w,function(x,y){w.style.setProperty('--px',x.toFixed(4));w.style.setProperty('--py',y.toFixed(4));});});
    var opens=worlds.map(function(w){var b=document.createElement('button'),h=w.querySelector('h3');b.type='button';b.className='wd-open';b.textContent=h.firstChild.textContent.trim();w.appendChild(b);return b;});
    var open=function(i,focus){worlds.forEach(function(w,n){w.classList.toggle('on',n===i);});if(focus){var a=worlds[i].querySelector('.wd-go a');requestAnimationFrame(function(){a.focus({preventScroll:true});});}};
    opens.forEach(function(b,i){
      b.addEventListener('click',function(e){clearTimeout(wait);open(i,!e.detail);});
      /* passing over on the way elsewhere opens nothing: the hand has to stay */
      if(fine){b.addEventListener('pointerenter',function(){clearTimeout(wait);wait=setTimeout(function(){open(i);},220);});b.addEventListener('pointerleave',function(){clearTimeout(wait);});}
    });
    open(0);stack.classList.add('wd-live');
    var nav=document.createElement('nav');nav.className='wd-nav';nav.setAttribute('aria-label',T('The five worlds'));
    nav.innerHTML='<div>'+[T('Savannas'),T('Craters'),T('Rift Valley'),T('Culture'),T('Coast')].map(function(t,i){return '<a href="#'+worlds[i].id+'">'+t+'</a>';}).join('')+'</div>';
    stack.parentNode.insertBefore(nav,stack);
    var links=[].slice.call(nav.querySelectorAll('a')),q=false,edge=function(i){return worlds[i].offsetLeft-worlds[0].offsetLeft;};
    links.forEach(function(a,i){a.addEventListener('click',function(e){e.preventDefault();stack.scrollTo({left:edge(i),behavior:calm?'instant':'smooth'});});});
    var mark=function(){q=false;if(wide.matches)return;var x=stack.scrollLeft,n=0,last=x+stack.clientWidth>=stack.scrollWidth-4;worlds.forEach(function(w,i){if(Math.abs(edge(i)-x)<Math.abs(edge(n)-x))n=i;});if(last)n=worlds.length-1;links.forEach(function(a,i){if(i===n)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});};
    stack.addEventListener('scroll',function(){if(!q){q=true;requestAnimationFrame(mark);}},{passive:true});addEventListener('resize',mark);mark();
  }

  /* the route: slide along the land and read the height under you */
  var rl=document.querySelector('.rl-stage');
  if(rl){
    var ridge=rl.querySelector('.rl-ridge'),stops=[].slice.call(rl.querySelectorAll('.rl-stop'));
    var pts=(ridge.getAttribute('d').match(/-?[\d.]+,-?[\d.]+/g)||[]).map(function(p){return p.split(',').map(Number);});
    var here=document.createElement('div');here.className='rl-here';here.setAttribute('aria-hidden','true');here.innerHTML='<i></i><span></span>';rl.appendChild(here);
    var where=stops.map(function(s){return parseFloat(s.style.left);}),land=rl.querySelector('.rl-land'),held=false;
    var slide=function(e){
      var r=land.getBoundingClientRect(),u=clamp((e.clientX-r.left)/r.width*1000,0,999.9),i=1;
      while(i<pts.length-1&&pts[i][0]<u)i++;
      var a=pts[i-1],b=pts[i],y=a[1]+(b[1]-a[1])*((u-a[0])/((b[0]-a[0])||1));
      /* the drawing is to scale: summit 5,895 m at 16.70%, Lake Natron 610 m at 85.40% */
      var m=5895-(y/6-16.7)*(5895-610)/(85.4-16.7),box=rl.getBoundingClientRect(),x=e.clientX-box.left;
      here.style.transform='translate('+x+'px,'+(r.top-box.top+y/600*r.height)+'px)';
      here.lastChild.textContent=(Math.round(m/10)*10).toLocaleString('en-GB').replace(',',document.documentElement.lang==='es'?'.':',')+' m';
      here.classList.toggle('end',x>box.width-110);rl.classList.add('rl-sliding');
      if(held||e.pointerType!=='touch'){var n=0;where.forEach(function(w,k){if(Math.abs(w-u/10)<Math.abs(where[n]-u/10))n=k;});
        if(held&&!stops[n].classList.contains('on'))stops[n].click();}
    };
    rl.addEventListener('pointermove',slide,{passive:true});
    rl.addEventListener('pointerdown',function(e){if(e.target.closest('.rl-stop'))return;held=true;slide(e);});
    addEventListener('pointerup',function(){held=false;});addEventListener('pointercancel',function(){held=false;rl.classList.remove('rl-sliding');});
    rl.addEventListener('pointerleave',function(){held=false;rl.classList.remove('rl-sliding');});
  }

  /* one day: take the sun and move it */
  var day=document.getElementById('day');
  if(day&&!calm&&window.EnkiamaDay){
    var sun=day.querySelector('.dy-sun'),stage=day.querySelector('.dy-stage'),tip=document.createElement('span');
    tip.className='dy-tip';tip.textContent=T('Move the sun');sun.appendChild(tip);
    var grab=0,vw=function(n){return parseFloat(getComputedStyle(stage).getPropertyValue(n))*innerWidth/100;};
    sun.addEventListener('pointerdown',function(e){
      if(e.button)return;var r=sun.getBoundingClientRect();grab=e.clientX-(r.left+r.width/2);
      sun.setPointerCapture(e.pointerId);day.classList.add('dy-hold','dy-moved');e.preventDefault();
    });
    sun.addEventListener('pointermove',function(e){
      if(!sun.hasPointerCapture(e.pointerId))return;
      window.EnkiamaDay.at(clamp((e.clientX-grab-vw('--x0'))/(vw('--x1')-vw('--x0')),0,1));
    });
    ['pointerup','pointercancel'].forEach(function(t){sun.addEventListener(t,function(){day.classList.remove('dy-hold');});});
  }

  /* the year: slide a finger or the mouse along the months */
  var row=document.querySelector('.yr-months');
  if(row){
    var down=false,skip=false;
    row.addEventListener('pointerdown',function(e){if(!e.button)down=true;});
    addEventListener('pointerup',function(){down=false;});addEventListener('pointercancel',function(){down=false;});
    addEventListener('pointermove',function(e){
      if(!down)return;var b=document.elementFromPoint(e.clientX,e.clientY);b=b&&b.closest('.yr-months button');
      if(b&&b.getAttribute('aria-pressed')!=='true')b.click();
    },{passive:true});
  }

  /* one real morning: films load only when you reach them, and one button stops them all */
  var films=[].slice.call(document.querySelectorAll('.fr video')),stop=document.querySelector('.fr-stop');
  if(films.length&&stop){
    var play=!calm&&!(navigator.connection&&navigator.connection.saveData),near=[];
    var run=function(){films.forEach(function(v){
      if(play&&near.indexOf(v)>-1){if(!v.src)v.src=v.dataset.src;var p=v.play();if(p&&p.catch)p.catch(function(){});}else v.pause();});
      stop.textContent=play?T('Pause'):T('Play the films');};
    stop.hidden=false;stop.addEventListener('click',function(){play=!play;run();});
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(en){en.forEach(function(e){var k=near.indexOf(e.target);if(e.isIntersecting&&k<0)near.push(e.target);else if(!e.isIntersecting&&k>-1)near.splice(k,1);});run();},{threshold:.2});films.forEach(function(v){io.observe(v);});}
    else{near=films;run();}
    run();
  }
})();
