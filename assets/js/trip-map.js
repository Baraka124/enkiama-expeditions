/* Trip map: the country as a window, with a route that draws itself across it.
   The outline is read from the shared menu, so there is one border on the whole site. */
(function(root){
  'use strict';
  var NS='http://www.w3.org/2000/svg',uid=0;
  function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
  function xy(s){return [(s.lon-29.2)*88*.994,(-.85-s.lat)*88];}
  function src(image){return 'assets/images/trip/'+image+'.webp';}
  var calm=root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches;
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}

  /* a leg bends a little on the road and arcs in the air */
  function leg(a,b,air){
    var dx=b[0]-a[0],dy=b[1]-a[1],k=air?.2:.1;
    return 'M'+a+'Q'+((a[0]+b[0])/2+dy*k)+','+((a[1]+b[1])/2-dx*k)+' '+b;
  }

  function TripMap(host){
    var id='tm'+(++uid),border=document.getElementById('mnBorder').getAttribute('d');
    var svg=el('svg',{viewBox:'0 0 1000 968',class:'tm','aria-hidden':'true',focusable:'false'},host);
    var defs=el('defs',{},svg);
    el('path',{d:border},el('clipPath',{id:id+'c'},defs));
    var land=el('g',{'clip-path':'url(#'+id+'c)'},svg);
    el('rect',{width:1000,height:968,class:'tm-land'},land);
    var shots=el('g',{},land);
    el('rect',{width:1000,height:968,class:'tm-veil'},land);
    el('path',{d:border,class:'tm-edge'},svg);
    var lines=el('g',{},svg),pins=el('g',{},svg);
    var view=[0,0,1000,968],camId=0,playId=0,images={},current=null;

    function frame(v){
      view=v;svg.setAttribute('viewBox',v.join(' '));
      var w=svg.clientWidth||600,h=svg.clientHeight||600;
      svg.style.setProperty('--u',Math.max(v[2]/w,v[3]/h));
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
      lines.textContent='';pins.textContent='';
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
        el('circle',{class:'tm-ring'},g);el('circle',{class:'tm-dot'},g);return g;
      });
      function reach(i){
        dots.forEach(function(x,n){x.classList.toggle('here',n===i);if(n<=i)x.classList.add('in');});
        if(o.photos!==false)photo(trip.stops[i].image);
        if(o.onStop)o.onStop(i);
      }
      camera(o.whole?[0,0,1000,968]:fit(pts,o.near),o.quick?900:3200);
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
    return {draw:draw,photo:photo,stop:stop,svg:svg,mark:function(i){[].forEach.call(pins.children,function(x,n){x.classList.toggle('here',n===i);});}};
  }
  TripMap.xy=xy;TripMap.src=src;TripMap.leg=leg;TripMap.calm=calm;
  root.EnkiamaTripMap=TripMap;
})(window);
