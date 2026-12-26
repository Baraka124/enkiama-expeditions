/* Who would be with you: the list follows what you choose, and so does the message. */
(function(){
  var box=document.querySelector('.tm-pick');if(!box)return;
  var opts=[].slice.call(box.querySelectorAll('input')),ask=box.querySelector('.hs-btn'),base=ask.getAttribute('data-talk-topic');
  function draw(){
    var on=opts.filter(function(o){return o.checked;}),keys=on.map(function(o){return o.value;});
    [].forEach.call(box.querySelectorAll('.tm-with li[data-for]'),function(li){li.hidden=keys.indexOf(li.dataset.for)<0;});
    ask.setAttribute('data-talk-topic',on.length?base.trim()+' '+on.map(function(o){return o.nextElementSibling.textContent.trim();}).join(', ')+'. ':'');
  }
  box.addEventListener('change',draw);draw();
})();
