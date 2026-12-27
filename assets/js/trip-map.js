/* Trip map: the country drawn like an old chart, and a car (or a small plane) that travels the route.
   Lakes, mountains and the Rift wall are drawn by hand at their real coordinates; outlines are approximate.
   The outline is read from the shared menu, so there is one border on the whole site. */
(function(root){
  'use strict';
  var T=function(s,v){return root.EnkT?root.EnkT(s,v):s;};
  var NS='http://www.w3.org/2000/svg',uid=0;
  function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
  function xy(s){return [(s.lon-29.2)*88*.994,(-.85-s.lat)*88];}
  function src(image){return (root.location&&/\/es\//.test(root.location.pathname)?'../':'')+'assets/images/trip/'+image+'.webp';}
  var calm=root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches;
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}

  /* a leg bends a little on the road and arcs in the air */
  function leg(a,b,air){
    var dx=b[0]-a[0],dy=b[1]-a[1],k=air?.2:.1;
    return 'M'+a+'Q'+((a[0]+b[0])/2+dy*k)+','+((a[1]+b[1])/2-dx*k)+' '+b;
  }

  function at(lon,lat){return [(lon-29.2)*88*.994,(-.85-lat)*88];}
  function soft(points,open){                                       /* a smooth line through lon, lat pairs */
    var P=points.map(function(q){return at(q[0],q[1]);}),n=P.length,d='';
    for(var i=0;i<(open?n-1:n);i++){var a=P[i],b=P[(i+1)%n],m=[((a[0]+b[0])/2).toFixed(1),((a[1]+b[1])/2).toFixed(1)];d+=i?'Q'+a[0].toFixed(1)+','+a[1].toFixed(1)+' '+m:'M'+m;}
    if(open)return d+'L'+P[n-1][0].toFixed(1)+','+P[n-1][1].toFixed(1);
    var c=P[0],e=P[1%n];return d+'Q'+c[0].toFixed(1)+','+c[1].toFixed(1)+' '+((c[0]+e[0])/2).toFixed(1)+','+((c[1]+e[1])/2).toFixed(1)+'Z';
  }
  var WATER=[
    [[31.6,-.7],[31.75,-1.5],[31.8,-2.2],[31.75,-2.65],[32.05,-2.5],[32.4,-2.6],[32.85,-2.6],[32.95,-2.35],[33.4,-2.2],[33.85,-2.2],[33.55,-1.95],[33.4,-1.8],[33.8,-1.5],[34.1,-.7]],
    [[28.8,-4.2],[29.62,-4.6],[29.72,-5.1],[29.82,-5.5],[29.75,-6.1],[30.2,-6.5],[30.52,-7.1],[30.8,-7.9],[31.25,-8.7],[29.8,-8.8],[28.6,-6]],
    [[33.9,-9.4],[34.12,-9.6],[34.5,-10],[34.66,-10.6],[34.62,-11.1],[34.98,-11.6],[34.2,-11.9],[33.7,-10]],
    [[31.65,-7.55],[31.95,-7.6],[32.3,-8],[32.65,-8.35],[32.4,-8.4],[32,-8.05]],
    [[34.8,-3.9],[34.95,-3.6],[35.3,-3.32],[35.36,-3.42],[35.15,-3.72],[34.95,-3.92]],
    [[35.95,-2.15],[36.08,-2.12],[36.13,-2.35],[36.08,-2.58],[35.97,-2.56],[35.95,-2.35]],
    [[35.76,-3.4],[35.86,-3.4],[35.89,-3.6],[35.85,-3.8],[35.76,-3.78],[35.74,-3.6]]];
  var NAMES=[['Lake Victoria',32.75,-1.75],['Lake Tanganyika',31.3,-6.1],['Lake Nyasa',35.55,-10.75],['Indian Ocean',40.3,-7.4]];
  function chart(g){
    WATER.forEach(function(w){el('path',{d:soft(w),class:'tm-water'},g);});
    /* volcanoes: short strokes running downhill, as an engraver would */
    [[37.355,-3.07,5,24,46],[36.75,-3.24,3,14,30],[35.915,-2.76,1.5,8,20],[35.58,-3.17,9.5,15,40]].forEach(function(v){
      var c=at(v[0],v[1]),d='';
      for(var i=0;i<v[4];i++){var a=i/v[4]*6.283,j=.72+.28*Math.abs(Math.sin(i*2.4)),r=v[2]+(i%2?1.5:0);d+='M'+(c[0]+Math.cos(a)*r).toFixed(1)+','+(c[1]+Math.sin(a)*r).toFixed(1)+'L'+(c[0]+Math.cos(a)*v[3]*j).toFixed(1)+','+(c[1]+Math.sin(a)*v[3]*j).toFixed(1);}
      el('path',{d:d,class:'tm-hach'},g);
      for(var d2='',i2=0;i2<v[4]*1.5&&v[3]>12;i2++){var a2=i2/(v[4]*1.5)*6.283,r2=v[3]*(.95+.18*Math.abs(Math.sin(i2*1.7)));d2+='M'+(c[0]+Math.cos(a2)*r2).toFixed(1)+','+(c[1]+Math.sin(a2)*r2).toFixed(1)+'L'+(c[0]+Math.cos(a2)*r2*1.13).toFixed(1)+','+(c[1]+Math.sin(a2)*r2*1.13).toFixed(1);}
      if(d2)el('path',{d:d2,class:'tm-hach thin'},g);
    });
    var snow=at(37.355,-3.07);el('path',{d:'M'+(snow[0]-4)+','+(snow[1]-1)+'q2,-4 5,-2.5t4,2t-2,4t-5,.5t-2,-4Z',class:'tm-snow'},g);
    /* the wall of the Rift */
    var wall=el('path',{d:soft([[35.86,-1.9],[35.84,-2.3],[35.78,-2.7],[35.76,-3.1],[35.68,-3.45],[35.62,-3.8],[35.45,-4.2],[35.3,-4.7]],true),class:'tm-hach'},g),n=wall.getTotalLength(),d='';
    for(var q=0;q<n;q+=4.2){var a=wall.getPointAtLength(q),b=wall.getPointAtLength(Math.min(n,q+1)),x=b.x-a.x,y=b.y-a.y,l=Math.hypot(x,y)||1;d+='M'+a.x.toFixed(1)+','+a.y.toFixed(1)+'l'+(y/l*6).toFixed(1)+','+(-x/l*6).toFixed(1);}
    el('path',{d:d,class:'tm-hach'},g);
    /* grass: the open plains, where there is little else to draw */
    var seed=5,t='';function rnd(){return (seed=seed*16807%2147483647)/2147483647;}
    [[34.8,-2.45,52,46,150],[36.05,-4.05,17,26,40],[34.8,-7.6,46,36,110],[37.9,-8.4,60,46,110]].forEach(function(p){var c=at(p[0],p[1]);for(var i=0;i<p[4];i++){var a=rnd()*6.283,r=Math.sqrt(rnd());t+='M'+(c[0]+Math.cos(a)*r*p[2]).toFixed(1)+','+(c[1]+Math.sin(a)*r*p[3]).toFixed(1)+'v-2.2';}});
    el('path',{d:t,class:'tm-grass'},g);
  }
  var CAR='M-13,3V-3.5L-9,-4 -6.5,-9H6L8.5,-4 13,-3V3H10.4A3.4,3.4 0 0 0 3.8,3H-3.4A3.4,3.4 0 0 0 -10,3ZM-4.8,-7.4 -6.6,-4H-1V-7.4ZM.6,-7.4V-4H6.7L5,-7.4ZM-6.7,1.2A2.5,2.5 0 1 1 -6.7,6.2 2.5,2.5 0 1 1 -6.7,1.2ZM7.1,1.2A2.5,2.5 0 1 1 7.1,6.2 2.5,2.5 0 1 1 7.1,1.2Z';
  var PLANE='M15,0C15,-1.6 12,-2.2 9,-2.2H4L-2,-13H-5.4L-2.4,-2.2H-9L-12,-6H-14.4L-12.8,0 -14.4,6H-12L-9,2.2H-2.4L-5.4,13H-2L4,2.2H9C12,2.2 15,1.6 15,0Z';

  function TripMap(host){
    var go={};
    var id='tm'+(++uid),border=document.getElementById('mnBorder').getAttribute('d');
    var svg=el('svg',{viewBox:'0 0 1000 968',class:'tm','aria-hidden':'true',focusable:'false'},host);
    var defs=el('defs',{},svg);
    el('path',{d:border},el('clipPath',{id:id+'c'},defs));
    var land=el('g',{'clip-path':'url(#'+id+'c)'},svg);
    el('rect',{width:1000,height:968,class:'tm-land'},land);
    chart(el('g',{class:'tm-chart'},land));
    var shots=el('g',{},land);
    el('rect',{width:1000,height:968,class:'tm-veil'},land);
    el('path',{d:border,class:'tm-edge'},svg);
    var names=el('g',{},svg);NAMES.forEach(function(n){var c=at(n[1],n[2]);el('text',{x:c[0],y:c[1],'text-anchor':'middle',class:'tm-name'},names).textContent=T(n[0]);});
    var lines=el('g',{},svg),pins=el('g',{},svg),ride=el('g',{class:'tm-ride'},svg);
    var rideBack=el('circle',{r:17,class:'tm-ride-back'},ride),rideShape=el('path',{'fill-rule':'evenodd'},ride);
    var view=[0,0,1000,968],camId=0,playId=0,images={},current=null;

    function frame(v){
      view=v;svg.setAttribute('viewBox',v.join(' '));
      var w=svg.clientWidth||600,h=svg.clientHeight||600;
      svg.style.setProperty('--u',Math.max(v[2]/w,v[3]/h));ride.style.setProperty('--u',Math.max(v[2]/w,v[3]/h));
    }
    function camera(to,ms){
      var my=++camId,from=view.slice(),t0=null;
      if(calm||!ms){frame(to);return;}
      requestAnimationFrame(function step(t){
        if(my!==camId)return;
        if(t0===null)t0=t;
        var p=ease(Math.min(1,(t-t0)/ms));
        frame(from.map(function(f,i){return f+(to[i]-f)*p;}));
        if(p<1)requestAnimationFrame(step);
      });
    }
    /* frame the route, but never so close that the country stops being a country */
    function fit(points,near){
      var X=points.map(function(p){return p[0];}),Y=points.map(function(p){return p[1];});
      var x0=Math.min.apply(0,X),x1=Math.max.apply(0,X),y0=Math.min.apply(0,Y),y1=Math.max.apply(0,Y);
      var s=Math.min(1000,Math.max(near||640,(x1-x0)+230,(y1-y0)+230)),cx=(x0+x1)/2,cy=(y0+y1)/2,h=s*.968;
      return [Math.max(-20,Math.min(1020-s,cx-s/2)),Math.max(-20,Math.min(988-h,cy-h/2)),s,h];
    }
    /* follow the traveller: keep these points inside the free part of the frame (left, top, right, bottom, as shares) */
    function near(points,room,least){
      var w=svg.clientWidth||600,h=svg.clientHeight||600,X=points.map(function(p){return p[0];}),Y=points.map(function(p){return p[1];});
      var x0=Math.min.apply(0,X),x1=Math.max.apply(0,X),y0=Math.min.apply(0,Y),y1=Math.max.apply(0,Y),fw=(room[2]-room[0]),fh=(room[3]-room[1]);
      var u=Math.max((x1-x0)/(w*fw),(y1-y0)/(h*fh),(least||0)/w);
      return [(x0+x1)/2-u*w*(room[0]+room[2])/2,(y0+y1)/2-u*h*(room[1]+room[3])/2,u*w,u*h];
    }
    function chartOnly(){current=null;for(var k in images)images[k].style.opacity=0;}
    function photo(image){
      if(!image||current===image)return;
      current=image;
      if(!images[image]){
        images[image]=el('image',{x:0,y:0,width:1000,height:968,preserveAspectRatio:'xMidYMid slice',class:'tm-shot',href:src(image)},shots);
        images[image].getBoundingClientRect();
      }
      shots.appendChild(images[image]);
      images[image].style.transition='none';images[image].style.opacity=0;images[image].getBoundingClientRect();
      images[image].style.transition='';images[image].style.opacity=1;
    }
    function draw(trip,o){
      o=o||{};
      var my=++playId,pts=trip.stops.map(xy);
      lines.textContent='';pins.textContent='';ride.classList.remove('on');chartOnly();
      var masks=[];
      for(var i=1;i<pts.length;i++){
        var air=trip.stops[i].move.mode==='air',d=leg(pts[i-1],pts[i],air),mid=id+'m'+my+'_'+i;
        var mask=el('mask',{id:mid,maskUnits:'userSpaceOnUse',x:-200,y:-200,width:1400,height:1400},lines);
        masks.push(el('path',{d:d,pathLength:1,class:'tm-mask'},mask));
        var g=el('g',{mask:'url(#'+mid+')'},lines);
        el('path',{d:d,class:'tm-case'},g);el('path',{d:d,class:'tm-line'+(air?' tm-air':'')},g);
      }
      var dots=pts.map(function(p,i){
        var g=el('g',{transform:'translate('+p+')',class:'tm-pin'},pins);
        el('circle',{class:'tm-ring'},g);el('circle',{class:'tm-dot'},g);el('text',{class:'tm-label','text-anchor':'middle'},g).textContent=trip.stops[i].name;return g;
      });
      function reach(i){
        dots.forEach(function(x,n){x.classList.toggle('here',n===i);if(n<=i)x.classList.add('in');});
        if(o.photos)photo(trip.stops[i].image);
        if(o.onStop)o.onStop(i);
      }
      var room=o.room||[.12,.14,.88,.86];
      go.to=function(i){playId++;ride.classList.remove('on');masks.forEach(function(m,n){m.style.strokeDashoffset=n<i?0:1;});dots.forEach(function(x,n){x.classList.toggle('in',n<=i);});reach(i);camera(near([pts[i]],room,300),1100);};
      go.all=function(){playId++;ride.classList.remove('on');masks.forEach(function(m){m.style.strokeDashoffset=0;});dots.forEach(function(x){x.classList.add('in');x.classList.remove('here');});camera(near(pts,o.end_room||room,420),1600);};
      /* by hand: p is a place on the route. 2.5 is half way between the third stop and the fourth; one past the last stop shows the whole route */
      go.at=function(p){
        var last=pts.length-1,i=Math.max(0,Math.min(last,Math.floor(p))),k=Math.max(0,Math.min(1,p-i)),a=near([pts[i]],room,o.least||300);
        masks.forEach(function(m,n){m.style.strokeDashoffset=1.01*(1-Math.max(0,Math.min(1,p-n)));});
        dots.forEach(function(x,n){x.classList.toggle('in',n<=p+.01);x.classList.toggle('here',Math.abs(n-p)<.03);});
        if(i===last){var all=near(pts,o.end_room||room,420);frame(a.map(function(v,n){return v+(all[n]-v)*k;}));ride.classList.remove('on');return;}
        var both=near([pts[i],pts[i+1]],room,260),b=near([pts[i+1]],room,o.least||300);
        frame(a.map(function(v,n){return v*(1-k)*(1-k)+2*both[n]*k*(1-k)+b[n]*k*k;}));
        ride.classList.toggle('on',k>.01&&k<.99);
        var m=masks[i],l=m.getTotalLength(),q=m.getPointAtLength(l*k),f=m.getPointAtLength(Math.max(0,l*k-1)),g=m.getPointAtLength(Math.min(l,l*k+1)),air=trip.stops[i+1].move.mode==='air';
        rideShape.setAttribute('d',air?PLANE:CAR);
        ride.setAttribute('transform','translate('+q.x+','+q.y+')');
        rideShape.setAttribute('transform',air?'rotate('+Math.atan2(g.y-f.y,g.x-f.x)*180/Math.PI+')':'scale('+(g.x<f.x?-1:1)+',1)');
      };
      if(o.hand){camId++;go.at(0);return;}
      if(o.follow&&!calm&&!o.still){
        var legs=masks.map(function(m){return m.getTotalLength();}),i=0,phase='wait',t1=null,first=near([pts[0]],room,300);
        camera(first,2200);
        requestAnimationFrame(function tick(t){
          if(my!==playId)return;
          if(t1===null)t1=t;
          var e=t-t1;
          if(phase==='wait'&&e>1700){phase='rest';t1=t;reach(0);}
          else if(phase==='rest'&&e>(o.rest||4200)){
            if(i===pts.length-1){if(o.onEnd)o.onEnd();go.all();return;}
            phase='go';t1=t;dots[i].classList.remove('here');
            var fly=trip.stops[i+1].move.mode==='air';rideShape.setAttribute('d',fly?PLANE:CAR);ride.classList.add('on');
            if(o.onLeave)o.onLeave(i+1);
            camera(near([pts[i],pts[i+1]],room,260),1500);
          }
          else if(phase==='go'){
            var air=trip.stops[i+1].move.mode==='air',ms=air?3400:2600,k=ease(Math.min(1,Math.max(0,e-500)/ms)),m=masks[i],q=m.getPointAtLength(legs[i]*k),r=m.getPointAtLength(Math.min(legs[i],legs[i]*k+1)),b=k<1?r:q,a0=m.getPointAtLength(Math.max(0,legs[i]*k-1));
            m.style.strokeDashoffset=1-k;
            var ang=Math.atan2(b.y-a0.y,b.x-a0.x)*180/Math.PI;
            ride.setAttribute('transform','translate('+q.x+','+q.y+')');
            rideShape.setAttribute('transform',air?'rotate('+ang+')':'scale('+(b.x<a0.x?-1:1)+',1)');
            if(k>=1){i++;phase='rest';t1=t;ride.classList.remove('on');reach(i);camera(near([pts[i]],room,300),1300);}
          }
          requestAnimationFrame(tick);
        });
        return;
      }
      camera(o.whole?[0,0,1000,968]:o.follow?near(pts,o.end_room||room,420):fit(pts,o.near),o.quick?900:o.follow?0:3200);
      if(calm||o.still){
        masks.forEach(function(m){m.style.strokeDashoffset=0;});
        dots.forEach(function(x){x.classList.add('in');});
        reach(o.end==null?0:o.end);if(o.onEnd)o.onEnd();return;
      }
      var per=o.quick?260:1150,rest=o.quick?40:650,t0=null,at=-1,wait=o.quick?150:900;
      requestAnimationFrame(function step(t){
        if(my!==playId)return;
        if(t0===null)t0=t;
        var e=t-t0-wait;
        if(e>=0&&at<0){at=0;reach(0);}
        masks.forEach(function(m,i){
          var p=Math.max(0,Math.min(1,(e-rest-i*(per+rest))/per));
          m.style.strokeDashoffset=1-ease(p);
          if(p>=1&&at<i+1){at=i+1;reach(at);}
        });
        if(at<pts.length-1)requestAnimationFrame(step);else if(o.onEnd)o.onEnd();
      });
    }
    function stop(){playId++;}
    root.addEventListener('resize',function(){frame(view);});
    frame(view);
    return {draw:draw,photo:photo,stop:stop,svg:svg,go:go,mark:function(i){[].forEach.call(pins.children,function(x,n){x.classList.toggle('here',n===i);});}};
  }
  TripMap.xy=xy;TripMap.src=src;TripMap.leg=leg;TripMap.calm=calm;
  root.EnkiamaTripMap=TripMap;
})(window);
