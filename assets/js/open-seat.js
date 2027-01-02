/* A journey with a free place, told in one drawing: the true heights of its nights as a line, those who are going standing on it,
   and the places that are free as empty outlines. The page people open and every picture the desk makes are drawn here, so they always say the same.
   It knows places, nights and dates. It is never given a name, a price or a lodge. */
(function(){
  'use strict';
  var INK='#0f1712',GREEN='#12211a',DEEP='#1c3325',BONE='#fbf3e2',SAND='#e6cf9f',CREAM='#f4eddf',P=window.EnkiamaPlaces;
  var HIGH={arusha:1400,moshi:890,tarangire:1100,manyara:960,'mto-wa-mbu':960,selela:1050,ngorongoro:2300,'great-rift':610,serengeti:1500,'serengeti-north':1550,ruaha:1000,nyerere:100,mahale:775,stonetown:5,zanzibar:3,nungwi:3,kilimanjaro:3800};
  function clamp(v,a,b){return v<a?a:v>b?b:v;}function ease(a,b,t){t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t);}
  function add(d,n){var t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10);}
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
  var W1={en:['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'],es:['ninguna','una','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce']};
  /* one valley is an invitation: in public it has no name */
  function called(k,l){return k==='selela'?(l==='es'?'el valle masái':'the Maasai valley'):P[k][l];}
  function hush(t,l){return String(t).replace(/Selela/g,l==='es'?'el valle masái':'the Maasai valley').replace(/^./,function(c){return c.toUpperCase();});}
  function word(n,l){return W1[l][n]||String(n);}
  function day(d,l,o){return new Date(d+'T12:00:00Z').toLocaleDateString(l==='es'?'es-ES':'en-GB',Object.assign({timeZone:'UTC',day:'numeric',month:'long'},o||{}));}

  /* j: a row of open_journeys; N: data/kilimanjaro-nights.json or null. What is known about it, in one language. */
  function know(j,l,N){
    var es=l==='es',pg=j.page||{},S=(pg.stops||[]).filter(function(s){return P[s[0]];}),days=[],i,n=j.travellers||0,free=j.places==null?0:j.places,r=pg.climb&&N&&N.routes.filter(function(x){return x.slug===pg.climb;})[0]||null,hi=r&&window.EnkiamaHighBed?window.EnkiamaHighBed(r):-1,used={};
    S.forEach(function(s,a){
      var k=s[0];
      if(k==='kilimanjaro'&&r){r.nights.forEach(function(x,b){if(b===hi+1)days.push({k:k,title:es?'La cumbre.':'The top.',words:es?'Salís antes de medianoche y llegáis arriba con la luz. Luego, a bajar, mucho, para dormir más abajo.':'You start before midnight and reach the top with the light. Then down, a long way, to sleep lower.',h:x[1],peak:5895});else days.push({k:k,title:x[0]+'.',words:x[2],h:x[1]});});return;}
      for(i=0;i<s[1];i++){var w=P[k].d[l][used[k]?1:0];used[k]=1;days.push({k:k,title:hush(w[0],l),words:hush(w[1],l),h:HIGH[k]||1000,fly:!i&&!!s[2]});}
    });
    var last=S.length?S[S.length-1][0]:'arusha',h=P.home.d[l][0];days.push({k:last,title:h[0],words:h[1],h:HIGH[last]||1000,home:true});
    var from=j.starts_on||null,len=days.length,to=from?add(from,len-1):null,peak=days.findIndex(function(d){return d.peak;}),seen=[],names=[];S.forEach(function(s){var t=called(s[0],l);if(seen.indexOf(t)<0){seen.push(t);names.push(t);}});
    /* the day nobody forgets: the summit, or the middle of the longest stay */
    var best=peak,a0=0;if(best<0){var m=0;S.forEach(function(s){if(s[1]>m||s[1]===m&&s[0]==='serengeti'){m=s[1];best=a0+Math.floor(s[1]/2);}a0+=s[1];});best=Math.max(0,best);}
    var T=function(a,b){return es?b:a;},K=days[best]||{},where=peak>=0?T('on top of Kilimanjaro','en lo más alto del Kilimanjaro'):T('in ','en ')+(P[K.k]?(es&&K.k==='serengeti'?'el Serengeti':es&&K.k==='ngorongoro'?'el Ngorongoro':called(K.k,l)):'Tanzania');
    if(!es&&K.k==='serengeti'&&peak<0)where='in the Serengeti';
    var who=n?cap(word(n,es?'es':'en'))+(n===1?T(' is going.',' persona va.'):T(' are going.',' van.')):T('Nobody has signed up yet.','Todavía no va nadie.');
    if(es&&n===1)who='Ya va una persona.';else if(es&&n)who='Ya van '+word(n,'es')+'.';
    var room=free>1?T('There is room for '+word(free,l)+' more.','Caben '+word(free,l)+' más.'):free===1?T('There is one place left.','Queda una plaza.'):T('It is full.','Está completo.');
    var dates=from?(from.slice(0,7)===to.slice(0,7)?T(day(from,l,{month:undefined})+' to '+day(to,l,{year:'numeric'}),'Del '+day(from,l,{month:undefined})+' al '+day(to,l,{year:'numeric'})):T(day(from,l)+' to '+day(to,l,{year:'numeric'}),'Del '+day(from,l)+' al '+day(to,l,{year:'numeric'}))):(j.season||'');
    return {lang:l,name:(pg[l]&&pg[l].name)||j.name||'',line:(pg[l]&&pg[l].line)||'',days:days,nights:len-1,len:len,from:from,to:to,dates:dates,names:names,route:r?r.name:'',n:n,free:free,who:who,room:room,best:best,bestDay:from?add(from,best):null,peak:peak,where:where,
      place:peak>=0?'Kilimanjaro'+(r?', '+r.name:''):names.join(', '),langs:j.languages||[],
      ask:from?T('What are you doing on '+day(add(from,best),l)+(peak>=0?' at sunrise?':'?'),'¿Qué haces el '+day(add(from,best),l)+(peak>=0?' al amanecer?':'?')):T('Have you got '+word(len,l)+' days?','¿Tienes '+word(len,l)+' días?'),
      reply:T('We will be '+where+'.','Nosotros estaremos '+where+'.')};
  }

  /* ── people ── built from joints, like a wooden figure, walking to the right. Feet at 0, a little under 190 tall */
  var POSE=[
    {hip:[0,-94],neck:[11,-150],head:[19,-168],f:[[21,-54],[16,-9],[31,-4]],b:[[-3,-50],[-27,-16],[-20,-3]],arm:[[24,-121],[43,-123]],pole:[[44,-132],[55,0]],hat:'brim',pack:1},
    {hip:[0,-92],neck:[8,-147],head:[14,-165],f:[[17,-50],[27,-10],[42,-7]],b:[[1,-49],[-20,-11],[-7,-3]],arm:[[2,-118],[19,-104]],pole:[[21,-112],[17,0]],hat:'cap',pack:1},
    {hip:[0,-95],neck:[10,-151],head:[17,-170],f:[[14,-51],[5,-8],[20,-3]],b:[[6,-52],[-17,-25],[-22,-10]],arm:[[24,-124],[36,-106]],pole:[[38,-116],[43,0]],hat:'tail',pack:.8},
    {hip:[0,-90],neck:[9,-143],head:[16,-161],f:[[22,-53],[24,-10],[39,-5]],b:[[-5,-49],[-31,-19],[-27,-5]],arm:[[-4,-116],[6,-96]],pole:null,hat:'beanie',pack:1}];
  function limb(g,a,b,r0,r1){var dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;g.beginPath();g.moveTo(a[0]+nx*r0,a[1]+ny*r0);g.lineTo(b[0]+nx*r1,b[1]+ny*r1);g.lineTo(b[0]-nx*r1,b[1]-ny*r1);g.lineTo(a[0]-nx*r0,a[1]-ny*r0);g.closePath();g.fill();[[a,r0],[b,r1]].forEach(function(c){g.beginPath();g.arc(c[0][0],c[0][1],c[1],0,7);g.fill();});}
  function body(g,k,climb,part){
    var p=POSE[k%4];g.lineCap=g.lineJoin='round';
    if(part!=='front'){limb(g,p.hip,p.b[0],8.4,6);limb(g,p.b[0],p.b[1],6,4);limb(g,p.b[1],p.b[2],4.2,3);}
    if(part==='back')return;
    limb(g,p.hip,p.f[0],9,6.6);limb(g,p.f[0],p.f[1],6.4,4.2);limb(g,p.f[1],p.f[2],4.6,3);
    limb(g,[p.hip[0]+1,p.hip[1]-4],[p.neck[0]-3,p.neck[1]+12],9.5,11);limb(g,[p.neck[0]-3,p.neck[1]+9],p.head,6,5);
    g.beginPath();g.ellipse(p.head[0],p.head[1],8.6,10.4,.18,0,7);g.fill();
    if(p.hat==='brim'){g.beginPath();g.ellipse(p.head[0]-.5,p.head[1]-5.5,18,2.8,.10,0,7);g.fill();g.beginPath();g.ellipse(p.head[0]-1,p.head[1]-9,9.6,7.6,.1,Math.PI,0);g.fill();}
    if(p.hat==='cap'){g.beginPath();g.ellipse(p.head[0]-.6,p.head[1]-4.5,9.6,8.2,.1,Math.PI,0);g.fill();limb(g,[p.head[0]+5,p.head[1]-5],[p.head[0]+17,p.head[1]-3.4],1.8,1.2);}
    if(p.hat==='beanie'){g.beginPath();g.ellipse(p.head[0]-1,p.head[1]-3.5,10,10.6,.12,Math.PI,0);g.fill();}
    if(p.hat==='tail'){g.beginPath();g.ellipse(p.head[0]-1,p.head[1]-2,9.6,10,0,Math.PI,0);g.fill();limb(g,[p.head[0]-8,p.head[1]-3],[p.head[0]-17,p.head[1]+13],4.2,1.6);}
    var q=(climb?1:.72)*p.pack,cx=p.neck[0]-19,cy=p.neck[1]+27;g.save();g.translate(cx,cy);g.rotate(.18);g.beginPath();var w=12.5*q,h=27*q,r=9*q;g.moveTo(-w+r,-h);g.arcTo(w,-h,w,h,r);g.arcTo(w,h,-w,h,r);g.arcTo(-w,h,-w,-h,r);g.arcTo(-w,-h,w,-h,r);g.closePath();g.fill();if(climb){limb(g,[-w*.8,-h-4],[w*.8,-h-4],4.4,4.4);}g.restore();
    limb(g,[p.neck[0]-1,p.neck[1]+11],p.arm[0],5.6,4.4);limb(g,p.arm[0],p.arm[1],4.4,3.4);
    if(climb&&p.pole){g.lineWidth=2;g.strokeStyle=g.fillStyle;g.beginPath();g.moveTo(p.pole[0][0],p.pole[0][1]);g.lineTo(p.pole[1][0],p.pole[1][1]);g.stroke();}
  }
  function sheet(w,h){var c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;}
  var KEPT=new Map();
  function walker(g,x,y,h,kind,o){
    var s=h/186,q=s*(o.dpr||1),m=10,w=130,H=206,key=[kind%4,h.toFixed(2),o.full>0?o.colour:'-'+o.line,!!o.climb,o.dpr||1,o.weight||0].join(),c=KEPT.get(key);if(!c){c=draft();if(KEPT.size>160)KEPT.clear();KEPT.set(key,c);}
    g.save();g.globalAlpha=o.full>0?o.full:o.empty;g.drawImage(c,x-(m+62)*s,y-(m+194)*s,(w+m*2)*s,(H+m*2)*s);g.restore();
    function draft(){var c=sheet((w+m*2)*q,(H+m*2)*q),t=c.getContext('2d');t.scale(q,q);t.translate(m+62,m+194);
    if(o.full>0){t.fillStyle=o.colour;body(t,kind,o.climb);}
    else{
      /* an empty place is the edge of somebody: the figure made a little larger, with the figure taken out, in short strokes */
      var f=sheet(c.width,c.height),u=f.getContext('2d');u.scale(q,q);u.translate(m+62,m+194);u.fillStyle=o.line;body(u,kind,o.climb);
      var d=(o.weight||2.6)*(o.dpr||1);t.setTransform(1,0,0,1,0,0);for(var a=0;a<20;a++)t.drawImage(f,Math.cos(a*.31416)*d,Math.sin(a*.31416)*d);t.globalCompositeOperation='destination-out';t.drawImage(f,0,0);
      /* too small for strokes to read as a person: then the edge stays whole */
      var gap=Math.max(7,17*s)*(o.dpr||1);if(s>=.52){t.lineWidth=gap*.34;t.beginPath();for(var k=-c.height;k<c.width+c.height;k+=gap){t.moveTo(k,0);t.lineTo(k+c.height*.62,c.height);}t.stroke();}t.globalCompositeOperation='source-over';
    }
    return c;}
  }
  /* ── the line ── heights of the nights, the summit as a point of its own */
  function profile(K,x,w,top,bottom){
    var pts=[];K.days.forEach(function(d,i){if(d.peak)pts.push([i-.45,d.peak]);if(!d.home||i===0)pts.push([i,d.h]);});if(pts.length<2)pts=[[0,1000],[1,1200]];
    var lo=Infinity,hi=-Infinity;pts.forEach(function(p){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1]);});var a=pts[0][0],b=pts[pts.length-1][0],span=Math.max(hi-lo,600);
    var q=pts.map(function(p){return [x+(p[0]-a)/(b-a||1)*w,bottom-(p[1]-lo)/span*(bottom-top),p[1]];});q.unshift([Math.min(-20,x-w*.25),q[0][1]+(bottom-top)*.04,0]);q.push([x+w*1.25,q[q.length-1][1]+(bottom-top)*.12,0]);return q;
  }
  function yAt(q,x){for(var i=1;i<q.length;i++)if(x<=q[i][0]){var k=(x-q[i-1][0])/(q[i][0]-q[i-1][0]||1);k=k*k*(3-2*k)*.35+k*.65;return q[i-1][1]+(q[i][1]-q[i-1][1])*k;}return q[q.length-1][1];}
  function trace(g,q,step){var x0=q[0][0],x1=q[q.length-1][0];g.moveTo(x0,yAt(q,x0));for(var x=x0+step;x<=x1;x+=step)g.lineTo(x,yAt(q,x));}
  function fit(g,text,width,height,most,least,lead){for(var z=most;;z-=2){g.font='400 '+z+'px Fraunces';var L=[];String(text).split('\n').forEach(function(part){var l='';part.split(/\s+/).forEach(function(w){var t=l?l+' '+w:w;if(l&&g.measureText(t).width>width){L.push(l);l=w;}else l=t;});L.push(l);});if(z<=least||(L.length*z*(lead||1.02)<=height&&L.every(function(l){return g.measureText(l).width<=width;})))return {size:z,lines:L,lead:z*(lead||1.02)};}}
  function say(g,f,x,y,colour,alpha){g.save();if(alpha!=null)g.globalAlpha=alpha;g.fillStyle=colour;g.font='400 '+f.size+'px Fraunces';if('letterSpacing' in g)g.letterSpacing=(-f.size*.032).toFixed(1)+'px';f.lines.forEach(function(l,i){g.fillText(l,x-f.size*.03,y+f.size*.78+i*f.lead);});g.restore();return y+f.lines.length*f.lead;}
  function small(g,t,x,y,z,colour,right,font){g.font='400 '+z+'px '+(font||'"Instrument Sans"');g.fillStyle=colour;g.textAlign=right?'right':'left';g.fillText(t,x,y);g.textAlign='left';}
  function cover(g,im,x,y,w,h,ax,ay,zoom){var s=Math.max(w/im.naturalWidth,h/im.naturalHeight)*(zoom||1),sw=w/s,sh=h/s;g.drawImage(im,(im.naturalWidth-sw)*ax,(im.naturalHeight-sh)*ay,sw,sh,x,y,w,h);}

  /* the land and its people, across a width. t: 0 nobody yet, 1 everybody in place */
  function land(g,K,W,base,h,o){
    o=o||{};var t=o.t==null?1:o.t,q=profile(K,o.x==null?W*.07:o.x,o.w||W*.86,base-h,base),figure=o.figure||h*.42;
    g.save();g.beginPath();trace(g,q,6);g.lineTo(q[q.length-1][0],o.floor);g.lineTo(q[0][0],o.floor);g.closePath();g.fillStyle=o.ground||GREEN;g.fill();g.beginPath();trace(g,q,6);g.strokeStyle=o.edge||SAND;g.lineWidth=o.weight||3;g.lineJoin='round';g.stroke();
    var all=Math.min(14,K.n+K.free),x0=o.from||W*.11,x1=o.to||W*.60,px=K.peak>=0?q.reduce(function(a,b){return b[1]<a[1]?b:a;})[0]-figure*.22:9e9,gap;x1=Math.min(x1,px);gap=all>1?Math.min((x1-x0)/(all-1),figure*.62):0;if(px<9e9)x0=Math.max(x0,x1-gap*(all-1));
    for(var i=all-1;i>=0;i--){var go=i>=K.free,at=go?ease(i*.0+ (all-1-i)*.05,(all-1-i)*.05+.5,t):1,x=x0+gap*i-(1-at)*W*.5,y=yAt(q,x)+figure*.012;
      if(go)walker(g,x,y,figure*(.95+(i*37%10)/100),i,{full:1,colour:o.solid||BONE,climb:K.peak>=0,dpr:o.dpr});
      else walker(g,x,y,figure*(.95+(i*37%10)/100),i,{empty:ease(.5+(K.free-1-i)*.06,.72+(K.free-1-i)*.06,t),line:o.hollow||SAND,weight:o.dash||2.6,climb:K.peak>=0,dpr:o.dpr});}
    g.restore();return q;
  }
  function mark(g,logo,x,y,w){if(logo)g.drawImage(logo,x,y,w,w*logo.height/logo.width);}

  /* the part of a photograph that must stay in sight, and how close */
  var EYE={'porters-kibo':[.45,0,1.42],'lengai-plain':[.42,.3,1],'two-lions':[.3,.5,1]};
  /* ── the pictures ── kind: ask, people, road, how ; W,H any size ; t for the film */
  function picture(g,kind,K,A,W,H,t){
    t=t==null?1:t;var wide=W/H>1.3,story=H/W>1.6,M=Math.round(W*(wide?.055:.078)),top=story?Math.round(H*.145):Math.round(Math.min(W,H)*.07),foot=story?Math.round(H*.205):Math.round(Math.min(W,H)*.072),u=Math.min(W,H*(wide?1.2:1))/1080,es=K.lang==='es',T=function(a,b){return es?b:a;},z=Math.round(33*Math.max(u,.62));g.textBaseline='alphabetic';
    if(kind==='ask'){
      g.fillStyle=SAND;g.fillRect(0,0,W,H);mark(g,A.dark||A.logo,M,top,Math.round(230*Math.max(u,.7)));
      var q0=H-foot-(wide?H*.10:H*.10),lh=wide?H*.34:H*(story?.19:.24),f=fit(g,K.ask,W-M*(wide?2:1.6),(q0-lh*(wide?.55:1.05))-(top+(wide?138:150)*u),wide?100:170*u,40,.98),y=say(g,f,M,top+(wide?138:140)*u,INK,ease(0,.18,t));
      land(g,K,W,q0,lh*.8,{floor:H,ground:GREEN,figure:lh*(wide?.52:.5),from:W*(wide?.52:.10),to:W*(wide?.94:.62),t:ease(.1,1,t),weight:4*u,dash:3*Math.max(u,.7),solid:INK,hollow:INK,edge:GREEN});
      small(g,K.reply,M,H-foot-(wide?0:z*1.5),z*1.06,BONE);if(!wide)small(g,A.address,M,H-foot,z,SAND);else small(g,A.address,W-M,H-foot,z,SAND,true);return;
    }
    if(kind==='people'){
      g.fillStyle=INK;g.fillRect(0,0,W,H);var E=EYE[A.id]||[.5,.4,1];cover(g,A.photo,0,0,W,H*(wide?1:.90),E[0],E[1],E[2]*(1+.06*(1-t)));
      var s=g.createLinearGradient(0,0,0,H*.62);s.addColorStop(0,'rgba(11,18,14,.74)');s.addColorStop(.62,'rgba(11,18,14,.34)');s.addColorStop(1,'rgba(11,18,14,0)');g.fillStyle=s;g.fillRect(0,0,W,H*.62);if(wide){s=g.createLinearGradient(0,0,W*.7,0);s.addColorStop(0,'rgba(11,18,14,.62)');s.addColorStop(1,'rgba(11,18,14,0)');g.fillStyle=s;g.fillRect(0,0,W,H);}
      mark(g,A.logo,M,top,Math.round(230*Math.max(u,.7)));var b=H-foot-(wide?H*.12:H*(story?.10:.125)),hh=wide?H*.34:H*.20;
      land(g,K,W,b,hh,{floor:H,figure:hh*(wide?.54:.66),from:W*(wide?.50:.11),to:W*(wide?.94:.66),t:t,weight:4*u,dash:3.2*Math.max(u,.7)});
      var f1=fit(g,K.who+'\n'+K.room,wide?W*.52:W-M*2,wide?H*.42:H*.30,wide?84:128*u,38,1),y1=say(g,f1,M,top+(wide?138:140)*u,BONE,ease(0,.15,t));
      small(g,K.place,M,H-foot-z*1.5,z*1.04,BONE);small(g,K.dates,M,H-foot,z*1.04,SAND);if(!story&&g.measureText(K.dates).width+M*2.4<W*.62)small(g,A.address,W-M,H-foot,z,BONE,true);else if(story)small(g,A.address,M,H-foot+z*1.5,z,BONE);else small(g,A.address,W-M,H-foot-z*3,z,BONE,true);return;
    }
    if(kind==='road'){
      g.fillStyle=GREEN;g.fillRect(0,0,W,H);mark(g,A.logo,M,top,Math.round(230*Math.max(u,.7)));
      var f2=fit(g,T(cap(word(K.len,'en'))+' days, and where you sleep.',cap(word(K.len,'es'))+' días, y dónde se duerme.'),wide?W*.4:W-M*2,wide?H*.4:H*.19,wide?66:104*u,34,1);say(g,f2,M,top+(wide?138:136)*u,BONE,ease(0,.15,t));
      var bx=wide?W*.46:M,bw=W-M-bx,y0=wide?top:top+(140*u)+f2.lines.length*f2.lead+46*u,y2=H-foot-(wide?0:z*2.1),rows=[],seenk='';
      K.days.forEach(function(d,i){if(d.home)return;if(K.route&&d.k==='kilimanjaro')rows.push([K.from?day(add(K.from,i),K.lang):T('Night ','Noche ')+(i+1),d.peak?T('The top, 5,895 m','La cumbre, 5.895 m'):d.title.replace('.',''),d]);else if(d.k!==seenk){var n=0;for(var e=i;e<K.days.length&&K.days[e].k===d.k&&!K.days[e].home;e++)n++;rows.push([K.from?day(add(K.from,i),K.lang):'',called(d.k,K.lang).replace(/^./,function(c){return c.toUpperCase();})+(n>1?', '+n+T(' nights',' noches'):''),d]);}seenk=d.k;});
      var rh=Math.min((y2-y0)/rows.length,120*u),fs=Math.min(rh*.5,54*Math.max(u,.6));rows.forEach(function(r,i){var ry=y0+i*rh,al=ease(.1+i*.05,.3+i*.05,t);g.globalAlpha=al;g.fillStyle='rgba(251,243,226,.26)';g.fillRect(bx,ry,bw,Math.max(1,1.6*u));small(g,r[1],bx,ry+rh*.66,fs,r[2].peak?SAND:BONE,false,'Fraunces');small(g,r[0],bx+bw,ry+rh*.66,Math.min(z,rh*.36),r[2].peak?SAND:'rgba(251,243,226,.86)',true);g.globalAlpha=1;});
      small(g,A.address,M,H-foot,z,SAND);return;
    }
    /* how it goes: the last picture of a carousel */
    g.fillStyle=CREAM;g.fillRect(0,0,W,H);mark(g,A.dark||A.logo,M,top,Math.round(230*Math.max(u,.7)));
    var f3=fit(g,T('First we talk.','Primero hablamos.'),wide?W*.4:W-M*2,H*.2,wide?84:136*u,40,1);say(g,f3,M,top+(wide?138:140)*u,INK);
    var L=T(['You ask for the details, by email.','We answer, usually within a day, with the plan and the price.','You speak with us, and then with those who are going. Anybody may say no.'],['Nos pides los detalles, por email.','Te contestamos, normalmente en un día, con el plan y el precio.','Hablas con nosotros, y después con quienes van. Cualquiera puede decir que no.']),cx=wide?W*.48:M,cy=wide?top:top+146*u+f3.lines.length*f3.lead+70*u;
    L.forEach(function(x,i){var ff=fit(g,x,W-M-cx,H,Math.round((wide?34:52)*Math.max(u,wide?1:.8)),20,1.24);g.fillStyle='rgba(15,23,18,.3)';g.fillRect(cx,cy,W-M-cx,Math.max(1,1.6*u));g.fillStyle=INK;g.font='400 '+ff.size+'px Fraunces';ff.lines.forEach(function(l,k){g.fillText(l,cx,cy+ff.size*1.25+k*ff.lead);});cy+=ff.lines.length*ff.lead+ff.size*.95;});
    small(g,A.address,M,H-foot,z*1.15,INK);
  }
  window.EnkSeat={know:know,called:called,land:land,walker:walker,picture:picture,profile:profile,yAt:yAt,fit:fit,add:add,day:day,ease:ease,word:word,colours:{INK:INK,GREEN:GREEN,BONE:BONE,SAND:SAND,CREAM:CREAM,DEEP:DEEP},HIGH:HIGH};
})();
