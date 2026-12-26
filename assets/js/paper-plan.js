/* How Enkiama puts a journey together, night by night. No page here, only the rules:
   - Kilimanjaro airport first. Land in the morning and a short outing fits the same day; land in the
     evening and the first day is dinner and bed.
   - One to three days around Moshi and Arusha, Moshi first, and the last bed always in Arusha, where the road west begins.
   - The mountain is seven days by Machame: six nights up, a day to prepare (two after an evening arrival), and a bed in
     Arusha on the way down. Whoever does not climb stays low, or lands on the day the climbers come down.
   - Tarangire before the crater, the crater before the Serengeti. Where the last Serengeti nights go depends on the month.
   - Lake Natron is reached from the northern Serengeti, so it is offered only when the journey goes there.
   - Zanzibar last: Stone Town first, then the beach. Without it, one night in Arusha before the flight home. */
(function(){
  'use strict';
  var TRIP={coffee:['m',1],springs:['m',0],chala:['m',0],city:['a',1],duluti:['a',1],giraffes:['a',0]};
  var ORDER=['coffee','springs','chala','duluti','giraffes','city'];
  /* where the herds usually are, by month */
  var HERDS=['south','south','south','central','central','west','north','north','north','north','central','south'];
  function trips(v){return ORDER.filter(function(t){return v.trips.indexOf(t)>-1;}).slice(0,3);}
  function climbers(v){return v.climb==='all'?v.people:Math.min(+v.climb||0,v.people);}
  function month(v,skip){return new Date(v.t+108e5+(skip||0)*864e5).getUTCMonth();}
  function stops(v){
    var up=climbers(v),rest=v.people-up,late=v.late&&v.people>1,T=trips(v),M=T.filter(function(t){return TRIP[t][0]==='m';}),A=T.filter(function(t){return TRIP[t][0]==='a';}),L=[],at=0;
    function add(id,n,o){var s={id:id,n:n,at:at};for(var k in o)s[k]=o[k];L.push(s);at+=n;return s;}
    if(up){
      var first=v.arr==='pm'?2:1,low=first+7,with_=rest&&!late;
      add('moshi',first,{who:rest?'up':'',land:1});add('mountain',6,{who:rest?'up':''});
      if(with_){at=0;var m=low-1-A.length;add('moshi',m,{who:'low',land:1,trips:M});if(A.length)add('arusha',A.length,{who:'low',trips:A});}
      at=low-1;add('arusha',1,{meet:1,late:rest&&late});
    }else{
      /* one outing a day; a light one can share the day you land, if you land in the morning */
      var days=T.length-(T.length&&v.arr==='am'&&TRIP[T[0]][1]?1:0),n=Math.max(days+1,M.length?2:1),a=Math.max(1,A.length&&M.length?A.length:1);
      if(M.length){a=Math.min(a,n-1);add('moshi',n-a,{land:1,trips:M});add('arusha',a,{trips:A,late:late});}
      else add('arusha',n,{land:1,trips:A,late:late});
    }
    var wild=at;
    var herd=HERDS[month(v,at+3)];
    if(v.parks==='short')add('karatu',2);
    else if(v.parks==='serengeti'){add('karatu',2);add('central',2,{main:1});}
    else{add('mto',1);if(herd==='north'||herd==='west'){add('central',1,{dawn:1});add(herd,2,{main:1});}else add(herd,3,{dawn:1,main:1});}
    var north=v.parks==='herds'&&herd==='north';
    if(v.back==='natron'&&north)add('natron',1);
    if(v.back!=='fly'){add('selela',1,{after:v.back==='natron'&&north});add('escarp',1);}
    var end=at;
    if(v.end==='sea'){add('town',1);add('coast',2);}else if(v.end==='town')add('town',2);else add('last',1);
    return {stops:L,total:at,low:wild,wild:end-wild,endAt:end,north:north,herd:herd,up:up,rest:rest,late:late,early:v.early&&v.people>1,trips:T};
  }
  /* nights beyond the shortest version go where they do most good */
  function plan(v){
    var p=stops(v),x=v.nights-p.total,by={},i=0;p.stops.forEach(function(s){by[s.main?'main':s.id]=s;});
    var order=v.end==='sea'?['main','coast','coast','main','coast']:['main','main','town','main'];
    order=order.filter(function(k){return by[k];});if(!order.length)order=[by.karatu?'karatu':'last'];
    p.min=p.total;p.fits=x>=0;
    while(x>0){var s=by[order[i++%order.length]];s.n++;x--;p.stops.forEach(function(q){if(q.at>s.at)q.at++;});if(s.at<p.endAt){p.endAt++;p.wild++;}p.total++;}
    p.stops.forEach(function(s){if(p.early&&!p.out&&(v.end!=='home'?s.at+s.n===p.endAt:s.id==='karatu'||s.id==='mto'))p.out=s;if(v.cake&&!p.cake&&(s.id==='selela'||(v.back==='fly'&&(s.main||(v.parks==='short'&&s.id==='karatu')))))p.cake=s;});
    if(p.out)p.out.early=1;if(p.cake)p.cake.cake=1;
    return p;
  }
  function with_(v,o){var n={};for(var k in v)n[k]=v[k];for(k in o)n[k]=o[k];return n;}
  /* shorter than it needs: leave things out in the order that hurts least, and say what */
  function fit(v){
    var out=[],n=with_(v,{});
    var steps=[['natron',function(){if(n.back==='natron'&&stops(n).north){n.back='villages';return 1;}}],['villages',function(){if(n.back!=='fly'){n.back='fly';return 1;}}],['trips',function(){if(!stops(n).up&&n.trips.length>1){n.trips=trips(n).slice(0,1);return 1;}}],['beach',function(){if(n.end==='sea'){n.end=n.nights-(stops(n).total-3)>1?'town':'home';return 1;}}],['mountain',function(){if(stops(n).up){n.climb='0';return 1;}}],['serengeti',function(){if(n.parks!=='short'){n.parks='short';return 1;}}],['town',function(){if(n.end==='town'){n.end='home';return 1;}}],['trips',function(){if(n.trips.length){n.trips=[];return 1;}}]];
    steps.forEach(function(s){if(stops(n).total>n.nights&&s[1]()&&out.indexOf(s[0])<0)out.push(s[0]);});
    n.out=out;return n;
  }
  window.EnkiamaPlan={plan:plan,stops:stops,fit:fit,trips:trips,climbers:climbers,TRIP:TRIP};
})();
