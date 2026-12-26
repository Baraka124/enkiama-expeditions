/* care.html: choose what goes wrong, read what happens. Without the script every answer is simply shown. */
(function(){
  'use strict';
  var box=document.querySelector('.cr');if(!box)return;
  var say=box.querySelectorAll('[data-cr]');box.classList.add('on');
  var host=box.querySelector('.cr-say'),small=matchMedia('(max-width:860px)');
  /* on a phone the answer opens under its own line, where the eye already is */
  function show(){
    var on=box.querySelector('input:checked');
    say.forEach(function(d){d.hidden=d.getAttribute('data-cr')!==on.value;if(!d.hidden){if(small.matches)on.parentNode.insertAdjacentElement('afterend',d);else host.appendChild(d);}});
  }
  box.addEventListener('change',show);small.addEventListener('change',show);show();
})();
