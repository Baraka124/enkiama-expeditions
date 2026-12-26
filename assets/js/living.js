/* Living photographs. The picture is a real one; the light, the lamps and the extra cloud are ours, and the page says so. */
(function(){
  'use strict';
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var HEAD='precision highp float;varying vec2 v;uniform sampler2D p;uniform vec2 box,pan;uniform float t,k;'+
    'float h(vec2 a){return fract(sin(dot(a,vec2(41.3,289.1)))*43758.55);}'+
    'float n(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
    'float fbm(vec2 a){float s=0.,w=.5;for(int i=0;i<5;i++){s+=w*n(a);a=a*2.03+7.1;w*=.5;}return s;}';
  var SCENES={
    /* cloud falls over the wall: the photographed cloud is carried down its own slope, and a wetter wind adds more of it */
    cloud:HEAD+'void main(){vec2 u=pan+v*box;'+
      'float band=smoothstep(.33,.44,u.y)*(1.-smoothstep(.66,.76,u.y));float a=fract(t*.045),b=fract(t*.045+.5);vec2 dir=vec2(.012+.02*(n(u*5.)-.5),.075);'+
      'vec3 A=texture2D(p,u-dir*band*(a-.5)).rgb,B=texture2D(p,u-dir*band*(b-.5)).rgb;vec3 c=mix(A,B,abs(a*2.-1.));'+
      'vec2 q=vec2(u.x*4.2+.25*sin(u.y*9.),u.y*5.-t*.085);float f=fbm(q+fbm(q*1.7)),w=fbm(vec2(u.x*15.,u.y*4.-t*.16));'+
      'float front=mix(.44,.85,k)+(f-.5)*.34+(w-.5)*.12;float m=smoothstep(front+.02,front-.2,u.y)*smoothstep(.36,.5,u.y)*smoothstep(0.,.12,k);'+
      'vec3 cl=mix(vec3(.66,.69,.72),vec3(.94,.94,.935),smoothstep(.3,.75,f*.7+w*.3));c=mix(c,cl,m*.95);'+
      'c*=mix(1.,.88,k*smoothstep(.6,1.,u.y));gl_FragColor=vec4(c,1.);}',
    /* clear water: rings travel out from where it was touched; k is not used */
    water:HEAD+'uniform vec4 R[8];void main(){vec2 u=pan+v*box;float m=smoothstep(.47,.53,u.y)*(1.-smoothstep(.30,.24,u.x)*(1.-smoothstep(.66,.74,u.y)));float far=mix(3.2,1.,smoothstep(.47,.95,u.y));'+
      'vec2 g=vec2(n(vec2(u.x*26.,u.y*60.*far-t*.7))-.5,n(vec2(u.x*22.+9.,u.y*52.*far+t*.6))-.5)*.0035;float hi=0.;'+
      'for(int i=0;i<8;i++){vec2 d=(u-R[i].xy)*vec2(1.5,2.6);float r=length(d),a=t-R[i].z,q=r-a*.13;float w=R[i].w*exp(-q*q*900.)*exp(-a*.75)*step(0.,a);float s=sin(q*150.)*w;g+=normalize(d+1e-4)*s*.012;hi+=s;}'+
      'vec3 c=texture2D(p,u+g*m).rgb;c+=m*max(hi,0.)*vec3(.16,.22,.22);gl_FragColor=vec4(c,1.);}',
    /* one night at the edge of the crater: k is hours after 23:00 */
    night:HEAD+'uniform vec3 L[11];void main(){vec2 u=pan+v*box;vec3 c=texture2D(p,u).rgb;float day=smoothstep(6.5,7.95,k),first=smoothstep(5.7,7.,k);'+
      'float hz=exp(-pow((u.y-.41)/.085,2.));float g=dot(c,vec3(.3,.59,.11));float s=length((u-vec2(.63,.17))*vec2(1.5,1.));'+
      'float flat_=mix(min(g,.72),.5,smoothstep(.34,.04,s));vec3 dark=vec3(.075,.105,.17)*(.25+1.25*flat_);'+
      'float sky=1.-smoothstep(.33,.4,u.y);vec2 sp=u*vec2(210.,140.);vec2 cell=floor(sp);float st=fract(sin(dot(cell,vec2(127.1,311.7))+cell.x*cell.y*.137)*43758.5453);float tw=.75+.25*sin(t*2.+st*90.);dark+=sky*step(.986,st)*(.35+.65*h(cell+5.))*smoothstep(.3,.04,length(fract(sp)-.3-.4*vec2(h(cell+3.),h(cell+9.))))*tw*vec3(.8,.85,1.)*smoothstep(.62,.3,flat_)*(1.-first);'+
      'vec3 dawn=dark*1.35+hz*vec3(.75,.33,.12)*(.55+.45*g)*exp(-pow((u.x-.63)/.5,2.))+vec3(.03,.05,.1)*g;'+
      'vec3 o=mix(mix(dark,dawn,first),c,day);'+
      'for(int i=0;i<11;i++){vec2 d=(u-L[i].xy)*vec2(1.5,1.);float r=dot(d,d),z=L[i].z*(1.-day);o+=z*(vec3(1.,.9,.7)*exp(-r*90000.)*1.5+vec3(1.,.72,.38)*(exp(-r*5200.)*.42+exp(-r*620.)*.13*(.3+g)));}'+
      'gl_FragColor=vec4(o,1.);}'};
  /* where the walkers in the photograph really are; they arrive one by one */
  var WALK=[[.971,.700],[.940,.694],[.791,.700],[.741,.696],[.731,.694],[.679,.695],[.547,.668],[.535,.665],[.511,.670],[.473,.659],[.390,.618]];
  function scene(root){
    var img=root.querySelector('img'),cv=root.querySelector('canvas'),range=root.querySelector('input'),kind=root.dataset.living,items=[].slice.call(root.querySelectorAll('.lv-list li')),clock=root.querySelector('.lv-clock');
    img.style.objectPosition=(+root.dataset.x||.5)*100+'% '+(+root.dataset.y||.5)*100+'%';
    var gl,U={},R=[],next=0,at=range?+range.value:0,seen=false,raf=0,t0=0,time=8,last=0,ready=false;
    function words(){if(!range)return;
      var m=+range.value;range.style.setProperty('--p',(m-range.min)/(range.max-range.min)*100+'%');
      var now=0;items.forEach(function(li,i){if(m>=+li.dataset.from)now=i;});items.forEach(function(li,i){li.classList.toggle('now',i===now);});
      if(clock){var a=(23*60+m)%1440,s=('0'+Math.floor(a/60)).slice(-2)+':'+('0'+a%60).slice(-2);clock.textContent=s;range.setAttribute('aria-valuetext',s);}
      else if(items[now])range.setAttribute('aria-valuetext',items[now].querySelector('h3').textContent);
    }
    function size(){var r=cv.getBoundingClientRect(),d=Math.min(1.5,devicePixelRatio||1);cv.width=Math.max(2,Math.round(r.width*d));cv.height=Math.max(2,Math.round(r.height*d));if(!ready)return;
      gl.viewport(0,0,cv.width,cv.height);var A=img.naturalWidth/img.naturalHeight,B=r.width/r.height,w=B>A?1:B/A,hh=B>A?A/B:1;gl.uniform2f(U.box,w,hh);gl.uniform2f(U.pan,(1-w)*(+root.dataset.x||.5),(1-hh)*(+root.dataset.y||.5));draw();}
    function draw(){if(!ready)return;gl.uniform1f(U.t,time);gl.uniform1f(U.k,kind==='night'?at/60:at/100);if(kind==='water'){var q=[],j;for(j=0;j<8;j++)q=q.concat(R[j]||[0,0,-99,0]);gl.uniform4fv(U.R,new Float32Array(q));}
      if(kind==='night'){var L=[],i;for(i=0;i<11;i++){var s=30+i*33,z=Math.max(0,Math.min(1,(at-(330-s))/40));L.push(WALK[i][0]+.0012*Math.sin(time*.9+i*2),WALK[i][1]-.016+.0011*Math.sin(time*1.7+i),z);}gl.uniform3fv(U.L,new Float32Array(L));}
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
    function run(now){raf=0;var dt=Math.min(.05,(now-last)/1000);last=now;time+=dt;if(range)at+=(+range.value-at)*(1-Math.exp(-dt*6));draw();if(seen&&!calm&&!document.hidden)raf=requestAnimationFrame(run);}
    function wake(){if(calm){if(range)at=+range.value;draw();}else if(!raf&&seen){last=performance.now();raf=requestAnimationFrame(run);}}
    if(range)range.addEventListener('input',function(){words();wake();});
    if(kind==='water'){
      var touch=function(x,y,a){R[next++%8]=[x,y,time,a];if(calm){time+=.9;draw();time-=.9;}},lastX=0,lastY=0;
      var at2=function(e,a,gap){var r=cv.getBoundingClientRect(),A=img.naturalWidth/img.naturalHeight,B=r.width/r.height,w=B>A?1:B/A,h=B>A?A/B:1,x=(1-w)*(+root.dataset.x||.5)+(e.clientX-r.left)/r.width*w,y=(1-h)*(+root.dataset.y||.5)+(e.clientY-r.top)/r.height*h;if(y<.48||Math.hypot(x-lastX,y-lastY)<gap)return;lastX=x;lastY=y;touch(x,y,a);};
      cv.addEventListener('pointermove',function(e){if(!calm)at2(e,.45,.035);});cv.addEventListener('pointerdown',function(e){at2(e,1,0);});
      root.querySelector('button').addEventListener('click',function(){touch(.42+.4*Math.random(),.62+.25*Math.random(),1.3);wake();});
      window.EnkiamaWater=function(){return R.length;};
    }document.addEventListener('visibilitychange',wake);
    function start(){
      gl=cv.getContext('webgl',{alpha:false,antialias:false});if(!gl)return;
      function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s;}
      var P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,SCENES[kind]));gl.linkProgram(P);
      if(!gl.getProgramParameter(P,gl.LINK_STATUS))return;gl.useProgram(P);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]].forEach(function(q){gl.texParameteri(gl.TEXTURE_2D,q[0],q[1]);});
      try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);}catch(e){return;}
      ['box','pan','t','k','L','R'].forEach(function(q){U[q]=gl.getUniformLocation(P,q);});ready=true;cv.addEventListener('webglcontextlost',function(e){e.preventDefault();ready=false;cv.style.display='none';});
      size();addEventListener('resize',size);
    }
    root.classList.add('on');words();cv.style.display='';
    new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen&&!gl){var go=function(){start();if(!ready)cv.style.display='none';wake();};if(img.complete&&img.naturalWidth)go();else img.addEventListener('load',go,{once:true});}else wake();},{rootMargin:'200px'}).observe(root);
  }
  [].forEach.call(document.querySelectorAll('[data-living]'),scene);
  /* places by name: choose one, see it */
  [].forEach.call(document.querySelectorAll('.dp'),function(box){
    var b=[].slice.call(box.querySelectorAll('.dp-names button')),f=[].slice.call(box.querySelectorAll('.dp-pic'));
    function go(i){b.forEach(function(x,j){x.setAttribute('aria-pressed',String(i===j));});f.forEach(function(x,j){x.classList.toggle('now',i===j);});}
    box.classList.add('on');b.forEach(function(x,i){x.addEventListener('click',function(){go(i);});if(matchMedia('(hover:hover)').matches)x.addEventListener('pointerenter',function(){go(i);});});go(0);
  });
})();
