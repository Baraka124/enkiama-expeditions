/* The animals: ring the ones you dream of, and the page says where to go and starts the letter. */
(function(){
  var T=window.EnkT||function(s,v){return v?s.replace(/\{(\w+)\}/g,function(_,k){return v[k];}):s;};
  var bar=document.querySelector('.an-say');if(!bar)return;
  var line=bar.querySelector('b'),more=bar.querySelector('span'),ask=bar.querySelector('a'),boxes=[].slice.call(document.querySelectorAll('.an-one input'));
  var NAME={serengeti:T('the Serengeti'),ngorongoro:T('Ngorongoro'),ruaha:T('Ruaha'),arusha:T('Arusha'),tarangire:T('Tarangire'),nyerere:T('Nyerere'),manyara:T('Lake Manyara'),mahale:T('Mahale'),zanzibar:T('Zanzibar'),'great-rift':T('the Great Rift'),kilimanjaro:T('Kilimanjaro')};
  /* the order in which a journey meets them */
  var ROAD=['kilimanjaro','arusha','tarangire','manyara','ngorongoro','serengeti','great-rift','ruaha','nyerere','mahale','zanzibar'],FAR={ruaha:1,nyerere:1,mahale:1,zanzibar:1};
  function list(a){a=a.slice();var z=a.pop();return a.length?a.join(', ')+T(' and ')+z:z||'';}
  /* the fewest places that hold everything chosen */
  function places(rows){
    var left=rows.slice(),out=[];
    while(left.length){var best=null,n=0;ROAD.forEach(function(p){var c=left.filter(function(r){return r.places.indexOf(p)>-1;}).length;if(c>n){n=c;best=p;}});if(!best)break;out.push(best);left=left.filter(function(r){return r.places.indexOf(best)<0;});}
    return out.sort(function(a,b){return ROAD.indexOf(a)-ROAD.indexOf(b);});
  }
  function look(){
    var rows=boxes.filter(function(b){return b.checked;}).map(function(b){var o=b.closest('.an-one'),n=o.querySelector('.an-name b').textContent;return {name:n,low:/^(African|Nile|Zanzibar)/.test(n)?n:n.charAt(0).toLowerCase()+n.slice(1),places:o.dataset.places.split(' ')};});
    bar.hidden=!rows.length;if(!rows.length)return;
    var at=places(rows),where=list(at.map(function(p){return NAME[p];})),far=at.filter(function(p){return FAR[p];});
    line.textContent=((rows.length>5?T('{n} animals.',{n:rows.length}):list(rows.map(function(r,i){return i?r.low:r.name;}))+'.')+' '+(at.length>1?T('For these we would go to {p}.',{p:where}):T('For this we would go to {p}.',{p:where}))).replace(' a el ',' al ');
    more.textContent=at.length>4?T('That is two journeys. We would tell you which to take first.'):far.length?T('Part of the way is by small plane.'):T('All of it fits in one journey, by road.');
    if(at.length===1&&at[0]==='zanzibar')more.textContent=T('And there is a beach.');
    ask.setAttribute('data-talk-topic',T('We would like to see: {a}. Your page says {p}. We are ',{a:list(rows.map(function(r){return r.low;})),p:where}));
  }
  boxes.forEach(function(b){b.addEventListener('change',look);});look();
})();
