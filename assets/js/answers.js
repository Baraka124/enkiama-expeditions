/* machame-or-lemosho.html: one hand moves both climbs. tanzania-with-children.html: the age of the youngest.
   Every word is in the page; without this file everything is shown at once. */
(function(){
  'use strict';
  var hand=document.querySelector('.tw-hand');
  if(hand)(function(){
    var list=document.querySelector('.tw-days'),days=[].slice.call(list.children),dots=[].slice.call(document.querySelectorAll('.tw-draw i'));
    function show(){var k=+hand.value;days.forEach(function(d,i){d.classList.toggle('on',i===k);});dots.forEach(function(d){d.classList.toggle('on',+d.dataset.at===k);});hand.setAttribute('aria-valuetext',days[k].querySelector('h3').textContent);}
    list.classList.add('is-live');hand.hidden=false;hand.addEventListener('input',show);
    document.querySelector('.tw-draw').addEventListener('click',function(e){var r=e.currentTarget.getBoundingClientRect();hand.value=Math.round((e.clientX-r.left)/r.width*7.75-.25);show();});
    show();
  })();
  var age=document.getElementById('agAge');
  if(age)(function(){
    var list=document.querySelector('.ag'),out=document.querySelector('.ag-hand output');
    function show(){var a=+age.value;out.textContent=a;[].forEach.call(list.children,function(li){li.dataset.now=a>=+li.dataset.yes?'yes':a>=+li.dataset.ask?'ask':'no';});}
    list.classList.add('is-live');document.querySelector('.ag-hand').hidden=false;age.addEventListener('input',show);show();
  })();
})();
