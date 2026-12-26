/* Look: the nearest thing under the cursor says what it is. Taps and the keyboard get the same answers. */
(function(){
  'use strict';
  var root=document.querySelector('.lk');if(!root)return;
  var frame=root.querySelector('.lk-frame'),pan=root.querySelector('.lk-pan'),items=[].slice.call(root.querySelectorAll('.lk-points li')),say=root.querySelector('.lk-say');
  var name=root.querySelector('.lk-name'),text=root.querySelector('.lk-text'),now=null,held=false;
  function show(li){
    if(li===now)return;now=li;
    items.forEach(function(x){x.classList.toggle('here',x===li);x.firstChild.setAttribute('aria-pressed',String(x===li));});
    root.classList.toggle('on',!!li);
    name.textContent=li?li.querySelector('span').textContent:say.dataset.first;text.textContent=li?li.querySelector('p').textContent:'';
    if(li){frame.style.setProperty('--lx',li.style.getPropertyValue('--x'));frame.style.setProperty('--ly',li.style.getPropertyValue('--y'));}
  }
  function near(e){
    var r=frame.getBoundingClientRect(),best=null,d=Math.max(90,r.width*.12);
    items.forEach(function(li){var x=r.left+r.width*parseFloat(li.style.getPropertyValue('--x'))/100,y=r.top+r.height*parseFloat(li.style.getPropertyValue('--y'))/100,q=Math.hypot(e.clientX-x,e.clientY-y);if(q<d){d=q;best=li;}});
    return best;
  }
  frame.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){var n=near(e);if(n){held=false;show(n);}else if(!held)show(null);}});
  frame.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&!held)show(null);});
  frame.addEventListener('click',function(e){var b=e.target.closest('button'),li=b?b.parentNode:near(e);held=!!li;show(li);});
  items.forEach(function(li){li.firstChild.setAttribute('aria-pressed','false');li.firstChild.addEventListener('focus',function(){if(this.matches(':focus-visible')){held=true;show(li);}});});
  /* on a phone the picture is wider than the screen: begin in the middle, so it is clear there is more on both sides */
  function centre(){if(pan.scrollWidth>pan.clientWidth+4&&!centre.done){pan.scrollLeft=(pan.scrollWidth-pan.clientWidth)/2;centre.done=true;}}
  centre();addEventListener('load',centre);
})();
