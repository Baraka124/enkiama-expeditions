/* Menu: the country's outline is the window; choosing a place changes the view.
   Opening, closing and the focus trap live in each page's header script. */
(function(){
  var menu=document.getElementById('ehOverlay');
  if(!menu||!menu.classList.contains('mn')) return;
  var pins=[].slice.call(menu.querySelectorAll('.mn-pin'));
  var imgs=[].slice.call(menu.querySelectorAll('.mn-img'));
  var name=document.getElementById('mnName'), line=document.getElementById('mnLine');
  var idle={name:name.textContent,line:line.textContent};
  var wide=window.matchMedia('(min-width:901px)');

  /* photographs are fetched only when asked for: the first on opening, the rest on preview */
  function load(img){
    var src=img.getAttribute('data-href');
    if(src){ img.setAttribute('href',src); img.removeAttribute('data-href'); }
  }
  function show(key){
    var pin=null;
    pins.forEach(function(p){ var on=p.getAttribute('data-place')===key; p.classList.toggle('on',on); if(on) pin=p; });
    imgs.forEach(function(i){
      var on=i.getAttribute('data-img')===(key||'default');
      if(on) load(i);
      i.classList.toggle('on',on);
    });
    name.textContent=pin?pin.getAttribute('data-name'):idle.name;
    line.textContent=pin?pin.getAttribute('data-line'):idle.line;
  }
  menu.querySelectorAll('a[data-place]').forEach(function(a){
    var key=a.getAttribute('data-place');
    ['mouseenter','focus'].forEach(function(e){ a.addEventListener(e,function(){ if(wide.matches) show(key); }); });
  });
  pins.forEach(function(p){
    var key=p.getAttribute('data-place');
    p.addEventListener('mouseenter',function(){ show(key); });
    p.addEventListener('click',function(){ var a=menu.querySelector('a[data-place="'+key+'"]');if(a) location.href=a.href; });
  });

  var here=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'');
  menu.querySelectorAll('a[href$=".html"]').forEach(function(a){
    if(a.getAttribute('href')===here+'.html') a.setAttribute('aria-current','page');
  });
  var wasOpen=false;
  new MutationObserver(function(){
    var isOpen=menu.classList.contains('open');
    if(isOpen===wasOpen) return;
    wasOpen=isOpen;
    if(!isOpen) return;
    var start=pins.some(function(p){return p.getAttribute('data-place')===here;})?here:null;
    show(start); menu.scrollTop=0;
  }).observe(menu,{attributes:true,attributeFilter:['class']});
})();
