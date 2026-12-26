(function(){
  var bar=document.getElementById('ehBar'),trg=document.getElementById('ehTrigger'),ov=document.getElementById('ehOverlay'),cl=document.getElementById('ehClose'),photo=document.getElementById('ehAsidePhoto');
  if(!bar||!trg||!ov) return;
  var lastFocus=null;
  function focusables(){return [].slice.call(ov.querySelectorAll('a[href],button')).filter(function(el){return el.tabIndex>=0&&el.offsetParent!==null&&!el.hasAttribute('disabled')&&el.getAttribute('aria-hidden')!=='true';});}
  function open(){
    ov.classList.add('open');document.body.classList.add('eh-locked');trg.setAttribute('aria-expanded','true');
    lastFocus=document.activeElement;
    if(photo&&!photo.dataset.tried){photo.dataset.tried=1;var img=new Image();img.onload=function(){photo.style.backgroundImage="url('/assets/images/hero-dawn.webp')";};img.src='/assets/images/hero-dawn.webp';}
    (function land(n){setTimeout(function(){if(!ov.classList.contains('open'))return;var f=focusables();if(f.length)f[0].focus();if(n&&!ov.contains(document.activeElement))land(n-1);},100);})(20);
  }
  function close(){ov.classList.remove('open');document.body.classList.remove('eh-locked');trg.setAttribute('aria-expanded','false');if(lastFocus)lastFocus.focus();}
  trg.addEventListener('click',open);cl.addEventListener('click',close);
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&ov.classList.contains('open'))close();
    // focus trap
    if(e.key==='Tab'&&ov.classList.contains('open')){
      var f=focusables();if(!f.length)return;var first=f[0],last=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    }
  });
  // active state
  var page=document.body.getAttribute('data-page');
  if(page){var a=ov.querySelector('.eh-nav a[data-nav="'+page+'"]');if(a)a.classList.add('eh-active');}
  // scroll condense
  var ticking=false;
  window.addEventListener('scroll',function(){if(!ticking){requestAnimationFrame(function(){bar.classList.toggle('scrolled',window.scrollY>40);ticking=false;});ticking=true;}},{passive:true});
})();
