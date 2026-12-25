/* Four places, four true things to move with your hand.
     air    Kilimanjaro   air pressure with height (West 1996, for high mountains near the tropics)
     light  Ngorongoro    where the rim's shadow falls, from the sun's position today and a 610 m wall
     herds  Serengeti     1,300 dots, each a thousand wildebeest, in the places they usually are that month
     tide   Zanzibar      seven tides driven by the moon and the sun, checked against published tables
   Every scene has a normal slider, so keyboard, touch and screen readers get the same answers. */
(function(){
  'use strict';
  var root=document.querySelector('.sm');if(!root)return;
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,R=Math.PI/180;
  var cv=root.querySelector('canvas'),g=cv.getContext('2d'),range=root.querySelector('input[type=range]');
  var big=root.querySelector('.sm-big'),facts=root.querySelector('.sm-facts'),say=root.querySelector('.sm-say');
  var W=0,H=0,phone=false,spoken='';
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function mix(a,b,k){return a+(b-a)*k;}
  function rgb(a,b,k){return 'rgb('+a.map(function(v,i){return Math.round(mix(v,b[i],k));}).join(' ')+')';}
  function two(n){return ('0'+n).slice(-2);}
  function clock(m){m=((Math.round(m)%1440)+1440)%1440;return two(Math.floor(m/60))+':'+two(m%60);}
  function seeded(s){return function(){s=s*16807%2147483647;return s/2147483647;};}
  function tell(t){if(t!==spoken){spoken=t;say.textContent=t;}}
  function show(b,f){big.textContent=b;facts.innerHTML='';f.forEach(function(x){var d=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=x[0];dd.textContent=x[1];d.appendChild(dt);d.appendChild(dd);facts.appendChild(d);});}
  /* sun height and direction; good to a small fraction of a degree. t = ms since 1970 */
  function sun(t,lat,lon){
    var n=t/864e5-10957.5,L=(280.46+.9856474*n)*R,a=(357.528+.9856003*n)*R,l=L+(1.915*Math.sin(a)+.02*Math.sin(2*a))*R,e=(23.439-4e-7*n)*R;
    var ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),dec=Math.asin(Math.sin(e)*Math.sin(l)),st=(280.46062+360.98564737*n+lon)*R,h=st-ra,p=lat*R;
    var alt=Math.asin(Math.sin(p)*Math.sin(dec)+Math.cos(p)*Math.cos(dec)*Math.cos(h));
    return {alt:alt/R,east:Math.sin(h)<0,ra:ra,st:st};
  }
  function moonAge(t){return ((t/864e5-10962.7597)/29.530588%1+1)%1;}
  /* start of today in Tanzania (UTC+3) */
  var today=Math.floor((Date.now()+108e5)/864e5)*864e5-108e5;
  var MON=['January','February','March','April','May','June','July','August','September','October','November','December'];

  var scenes={
    air:function(){
      var photo=root.querySelector('.sm-photo'),dots=[],r=seeded(11),i,j;
      /* one breath: a hundred places, spread evenly in a circle */
      for(i=0;i<100;i++){var q=Math.sqrt((i+.5)/100),t=i*2.399963;dots.push([Math.cos(t)*q,Math.sin(t)*q,i]);}
      var order=dots.map(function(d){return [r(),d];}).sort(function(a,b){return a[0]-b[0];}).map(function(x){return x[1];});
      order.forEach(function(d,n){d[2]=n;});
      var say4=[[2800,'Rainforest. You will want to walk faster. Do not.'],[4000,'The trees stop here. The hurry should have stopped earlier.'],[5000,'Alpine desert. Strong sun, freezing nights, slow conversations.'],[9999,'Rock, ice and about half the air there is at the sea. Nobody can sell you more. We can only sell you time.']];
      return {live:true,draw:function(h,now){
        var km=h/1000,torr=Math.exp(6.63268-.1112*km-.00149*km*km),pc=torr/760*100;
        var boil=1730.63/(8.07131-Math.log(torr)/Math.LN10)-233.426;
        var at=mix(94,41,Math.pow((h-1800)/4095,.8));if(phone)photo.style.transform='translateY('+(-(photo.offsetHeight-H)*at/100).toFixed(1)+'px)';else{photo.style.transform='';photo.style.objectPosition='50% '+at.toFixed(2)+'%';}
        g.clearRect(0,0,W,H);
        var s=phone?W*.36:Math.min(H*.3,W*.17),x=phone?W*.5:W*.73,y=phone?H*.35:H*.37,br=calm?1:1+.045*Math.sin(now/1000*2*Math.PI/4.4);
        dots.forEach(function(d){
          var on=clamp(pc-d[2],0,1),rad=s*.062;g.beginPath();g.arc(x+d[0]*s*br,y+d[1]*s*br,rad,0,7);
          g.lineWidth=1.2;g.strokeStyle='rgba(251,243,226,.5)';g.stroke();
          if(on>0){g.globalAlpha=on;g.fillStyle='#fbf3e2';g.fill();g.globalAlpha=1;}
        });
        g.fillStyle='#fbf3e2';g.textAlign='center';g.font='400 17px "Instrument Sans"';g.shadowColor='rgba(10,20,16,.9)';g.shadowBlur=12;g.fillText('One breath here, against one at the sea',x,y+s*1.05+36);g.shadowBlur=0;
        show(h.toLocaleString('en-GB')+' m',[['Air, against sea level',Math.round(pc)+'%'],['Water boils at',Math.round(boil)+'\u00b0C']]);
        for(var k=0;k<4;k++)if(h<say4[k][0]){tell(say4[k][1]);break;}
        return h.toLocaleString('en-GB')+' metres, '+Math.round(pc)+' percent of the air at sea level';
      }};
    },

    light:function(){
      var WIDE=19,WALL=.61,tufts=[],r=seeded(5);for(var i=0;i<900;i++){var a=r()*6.283,q=Math.sqrt(r());tufts.push([Math.cos(a)*q,Math.sin(a)*q,r()]);}
      return {draw:function(m){
        var s=sun(today+m*6e4,-3.17,35.58),alt=s.alt,L=alt>.05?WALL/Math.tan(alt*R):999,k=clamp((alt+8)/16,0,1);
        var hz=H*(phone?.3:.34),grd=g.createLinearGradient(0,0,0,hz*1.2);
        grd.addColorStop(0,rgb([10,20,28],[92,140,150],k));grd.addColorStop(1,alt<8?rgb([70,54,48],[238,178,112],clamp((alt+7)/9,0,1)):rgb([238,178,112],[222,214,184],clamp((alt-8)/25,0,1)));
        g.fillStyle=grd;g.fillRect(0,0,W,H);
        var rx=phone?W*.56:Math.min(W*.3,H*.6),ry=rx*.38,cx=phone?W*.5:W*.665,cy=hz+ry*(phone?.95:1.05),wall=rx*2/WIDE*WALL*2.6,dir=s.east?1:-1;
        /* sun, east on the right */
        if(alt>-1&&alt<24){var sx=cx+dir*rx*1.08,sy=hz-alt/24*hz*1.15;g.beginPath();g.arc(sx,sy,phone?20:30,0,7);g.fillStyle='#fff1d0';g.shadowColor='rgba(255,205,130,.9)';g.shadowBlur=70;g.fill();g.shadowBlur=0;}
        /* highlands around the bowl */
        var land=rgb([14,24,19],[74,86,52],k);g.fillStyle=land;g.beginPath();g.moveTo(0,hz+12);
        for(var x=0;x<=W+14;x+=14)g.lineTo(x,hz-7*Math.sin(x*.006+1)-5*Math.sin(x*.017)-wall*.5*Math.exp(-Math.pow((x-cx)/(rx*1.2),2)));
        g.lineTo(W,H);g.lineTo(0,H);g.fill();
        /* inner wall, then the floor below it */
        var e=function(ox,oy,f){g.beginPath();g.ellipse(cx+ox,cy+oy,rx*f,ry*f,0,0,7);};
        var dark=rgb([9,17,14],[38,52,36],k),lit=rgb([150,104,58],[156,158,92],clamp(alt/30,0,1));
        g.save();e(0,0,1);g.clip();
        g.fillStyle=dark;g.fillRect(0,0,W,H);
        if(alt>0){/* first sun lands on the wall opposite it */
          var wg=g.createLinearGradient(cx-dir*rx,0,cx+dir*rx,0);wg.addColorStop(0,lit);wg.addColorStop(clamp(.12+alt/60,0,1),lit);wg.addColorStop(clamp(.3+alt/45,0,1),dark);g.globalAlpha=clamp(alt/1.5,0,1);g.fillStyle=wg;g.fillRect(0,0,W,H);g.globalAlpha=1;}
        g.restore();
        var fx=rx*.93,fy=ry*.93,floor=function(ox){g.beginPath();g.ellipse(cx+ox,cy+wall,fx,fy,0,0,7);};
        g.save();e(0,0,1);g.clip();floor(0);g.clip();
        g.fillStyle=rgb([12,22,18],[44,60,42],k);g.fillRect(0,0,W,H);
        var shift=L/WIDE*2*fx,litNow=L<WIDE;
        if(litNow){g.save();floor(-dir*shift);g.clip();var fg=g.createLinearGradient(cx-fx,0,cx+fx,0);fg.addColorStop(0,rgb([206,150,78],[158,164,92],clamp(alt/28,0,1)));fg.addColorStop(1,rgb([222,170,92],[178,178,104],clamp(alt/28,0,1)));g.fillStyle=fg;g.fillRect(0,0,W,H);g.restore();}
        /* the lake, and grass */
        g.beginPath();g.ellipse(cx-fx*.3,cy+wall+fy*.12,fx*.2,fy*.13,-.1,0,7);g.fillStyle=litNow&&(dir>0?shift<fx*1.25:shift<fx*.6)?'rgba(214,226,222,.75)':'rgba(120,146,150,.28)';g.fill();
        g.fillStyle='rgba(20,34,24,.3)';tufts.forEach(function(t){g.fillRect(cx+t[0]*fx,cy+wall+t[1]*fy,1.6+t[2]*2.4,1);});
        g.restore();
        /* a scale nobody argues with */
        g.strokeStyle='rgba(251,243,226,.75)';g.lineWidth=1.2;var by=cy+ry+wall*.55+(phone?14:26);g.beginPath();g.moveTo(cx-rx,by);g.lineTo(cx+rx,by);g.moveTo(cx-rx,by-6);g.lineTo(cx-rx,by+6);g.moveTo(cx+rx,by-6);g.lineTo(cx+rx,by+6);g.stroke();
        g.fillStyle='#fbf3e2';g.font='400 16px "Instrument Sans"';g.textAlign='center';g.fillText('19 km, about four hours on foot',cx,by+24);
        /* floor in the sun: circle overlapping itself, moved by the shadow */
        var d=clamp(L/WIDE,0,1),part=alt<=0?0:(2*Math.acos(d)-2*d*Math.sqrt(1-d*d))/Math.PI;
        show(clock(m),[['Floor in the sun',Math.round(part*100)+'%'],['Shadow of the wall',alt<=0?'all of it':L>WIDE?'over 19 km':L>=1?L.toFixed(1)+' km':Math.round(L*100)*10+' m']]);
        tell(alt<=0?(s.east?'Night on the floor. The rim is already pale.':'The day is over down there before it is over up here.'):!litNow?(s.east?'The sun is up. The floor does not know yet.':'The floor has lost the sun. The rim still has it.'):s.east&&part<.75?'Light is crossing from west to east. Your guide should know which side to start on.':!s.east&&part<.75?'The western wall is taking the light back.':'Full light, flat light. A good time for lunch, a poor one for photographs.');
        return clock(m)+', '+Math.round(part*100)+' percent of the crater floor in the sun';
      }};
    },

    herds:function(){
      /* places by latitude and longitude; each month: share, lat, lon, spread */
      var P={S:[-2.97,35.05],C:[-2.45,34.85],G:[-2.2,34.25],N:[-1.63,34.9],K:[-1.4,35.05]};
      var Mth=[[[1,-2.95,35.05,.2]],[[1,-2.98,35.03,.17]],[[1,-2.88,34.98,.2]],[[.7,-2.75,34.95,.2],[.3,-2.5,34.8,.18]],[[.55,-2.45,34.72,.17],[.45,-2.28,34.42,.15]],[[.7,-2.18,34.28,.14],[.3,-2.05,34.6,.18]],[[.45,-1.85,34.6,.17],[.35,-1.62,34.82,.12],[.2,-1.45,35,.1]],[[.5,-1.63,34.88,.13],[.5,-1.4,35.08,.12]],[[.5,-1.62,34.9,.13],[.5,-1.4,35.08,.13]],[[.65,-1.68,34.95,.16],[.35,-1.42,35.1,.12]],[[.5,-2.05,35.15,.22],[.5,-2.5,35.1,.2]],[[1,-2.78,35.08,.2]]];
      var T=['The south. Short grass, new grass, and most of the herd in one place.','Calving. Half a million births in a few weeks, and every predator knows it.','Still south, spreading out. Few people come. That is their mistake.','The long rains. Some roads close and some camps too. We will tell you which.','On the move, in columns. Nobody can tell you the day, and nobody should pretend.','The west. The Grumeti river, and the first hard crossing.','Splitting. The front is in the north, the rest is late. It is always late.','Half of them may be in Kenya. We would rather say that before you book than after.','The north. A crossing can happen before breakfast, or not on your trip at all.','Turning back. The north empties of people faster than it empties of animals.','Rain in the south, and they smell it. This is the month nobody markets.','Coming home. The plains are green before they are full.'];
      var r=seeded(77),A=[],grass=[];for(var q=0;q<2600;q++)grass.push([r(),r(),r()]);function gauss(){return Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(6.283*r());}
      for(var i=0;i<1300;i++)A.push([r(),gauss(),gauss(),r()*6.283,r()]);
      function at(a,m){var c=0,L=Mth[m];for(var i=0;i<L.length;i++){c+=L[i][0];if(a[0]<=c||i===L.length-1)return [L[i][1]+a[1]*L[i][3]*.75,L[i][2]+a[2]*L[i][3]];}}
      return {live:true,draw:function(v,now){
        var m=Math.floor(v)%12,n=(m+1)%12,k=v-Math.floor(v),wet=[.75,.7,.85,1,.8,.3,.12,.08,.08,.2,.65,.8],w=mix(wet[m],wet[n],k);
        g.fillStyle=rgb([120,98,56],[62,84,48],w);g.fillRect(0,0,W,H);
        var sc=phone?Math.min(W/1.95,H*.5/2.3):Math.min(H/2.55,W*.6/2.5),x0=phone?W*.5-sc*.86:W*.66-sc*.95,y0=phone?H*.1:H*.09;
        var X=function(lon){return x0+(lon-34)*sc;},Y=function(lat){return y0-(lat+1.12)*sc;};
        g.fillStyle='rgba(20,30,16,.13)';grass.forEach(function(a){g.fillRect(a[0]*W,a[1]*H,1.4,2+a[2]*5);});
        /* the border, exactly where it is */
        g.fillStyle='rgba(12,22,16,.2)';g.beginPath();g.moveTo(X(34.05),Y(-1.04));g.lineTo(X(37.64),Y(-3.05));g.lineTo(X(37.64),-50);g.lineTo(X(34.05),-50);g.fill();
        g.strokeStyle='rgba(251,243,226,.6)';g.lineWidth=1.3;g.setLineDash([7,7]);g.beginPath();g.moveTo(X(34.05),Y(-1.04));g.lineTo(X(37.64),Y(-3.05));g.stroke();g.setLineDash([]);
        /* Ngorongoro, true size */
        g.beginPath();g.arc(X(35.58),Y(-3.17),9.5/111*sc,0,7);g.stroke();
        var t=calm?0:now/1000;
        g.fillStyle='#fbf3e2';A.forEach(function(a){
          var p=at(a,m),q=at(a,n),j=clamp(k*1.7-a[4]*.7,0,1);j=j*j*(3-2*j);
          var x=X(mix(p[1],q[1],j))+Math.sin(t*.5+a[3])*2.2,y=Y(mix(p[0],q[0],j))+Math.cos(t*.43+a[3]*1.7)*2.2;
          g.fillRect(x,y,phone?1.7:2.3,phone?1.7:2.3);
        });
        g.font='400 '+(phone?14:16)+'px "Instrument Sans"';g.textAlign='left';
        [['Ndutu',-3.02,35.0,1],['Seronera',-2.43,34.82,0],['Grumeti',-2.15,34.2,1],['Kogatende',-1.57,34.88,1],['Masai Mara, Kenya',-1.36,35.24,0],['Ngorongoro',-3.17,phone?35.46:35.7,phone?1:0]].forEach(function(l){
          var x=X(l[2]),y=Y(l[1]);g.fillStyle='#fbf3e2';if(l[0]!=='Ngorongoro'&&l[1]!==-1.36){g.beginPath();g.arc(x,y,3.4,0,7);g.fill();}
          g.lineWidth=4;g.strokeStyle=rgb([70,56,30],[32,48,28],w);g.lineJoin='round';g.textAlign=l[3]?'right':'left';var dx=l[3]?-10:l[1]===-1.36?0:10;g.strokeText(l[0],x+dx,y+5);g.fillText(l[0],x+dx,y+5);});
        var bar=50/111*sc,bx=phone?W-bar-22:W-bar-60,by=phone?Y(-3.42):H-128;g.textAlign='left';if(!phone){g.strokeStyle='#fbf3e2';g.lineWidth=1.3;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+bar,by);g.stroke();g.fillText('50 km',bx,by-10);}
        var c=Math.round(v)%12;
        show(MON[c],[['One dot','1,000 wildebeest']]);tell(T[c]);
        return MON[c]+'. '+T[c];
      }};
    },

    tide:function(){
      var day=0,row=root.querySelector('.sm-days');
      /* seven tides, each [height in metres, delay in degrees], fitted to published tables for
         25 December 2026 to 14 January 2027 and tested on eight days outside them;
         K2 and P1 ride with S2 and K1 in their usual proportion */
      var C={M2:[1.17, 23.5],S2:[0.569, 61.6],N2:[0.257, 10.5],K1:[0.196, 84.9],O1:[0.109, 283.0]};
      function level(t){
        var n=t/864e5-10957.5,T=360*n,s=218.316+13.1763965*n,h=280.466+.98564736*n,p=83.353+.11140353*n;
        var w=function(k,arg,f){return C[k][0]*(f||1)*Math.cos((arg-C[k][1])*R);};
        return w('M2',2*T-2*s+2*h)+w('S2',2*T)+w('S2',2*T+2*h,.272)+w('N2',2*T-3*s+2*h+p)+w('K1',T+h)+w('K1',T-h,-.331)+w('O1',T-2*s+h);
      }
      scenes.level=level;
      function name(d){var x=new Date(today+108e5+d*864e5);return x.getUTCDate()+' '+MON[x.getUTCMonth()].slice(0,3);}
      function moonPath(c,x,y,q,age){c.beginPath();c.arc(x,y,q,0,7);c.fillStyle='rgba(15,35,34,.75)';c.fill();var w=Math.cos(age*2*Math.PI),l=age<.5;c.beginPath();c.arc(x,y,q,-Math.PI/2,Math.PI/2,!l);c.ellipse(x,y,Math.abs(w)*q,q,0,Math.PI/2,-Math.PI/2,l?w>0:w<0);c.fillStyle='#fbf3e2';c.fill();}
      for(var d=0;d<15;d++)(function(d){
        var b=document.createElement('button'),c=document.createElement('canvas'),q=2;b.type='button';c.width=c.height=52;c.setAttribute('aria-hidden','true');
        moonPath(c.getContext('2d'),26,26,22,moonAge(today+d*864e5+432e5));b.appendChild(c);var s=document.createElement('span');s.textContent=d?name(d):'Today';b.appendChild(s);
        b.addEventListener('click',function(){day=d;pick();stop();paint();});row.appendChild(b);
      })(d);
      function pick(){[].forEach.call(row.children,function(b,i){b.setAttribute('aria-pressed',i===day);});}pick();
      return {live:true,draw:function(m,now){
        var t0=today+day*864e5,t=t0+m*6e4,z=level(t),up=level(t+6e5)>z,s=sun(t,-6.16,39.2),k=clamp((s.alt+7)/22,0,1);
        /* sky and sea */
        var hz=H*(phone?.36:.34),gr=g.createLinearGradient(0,0,0,hz);gr.addColorStop(0,rgb([9,18,28],[22,70,86],k));gr.addColorStop(.7,rgb([22,34,42],[66,128,142],k));gr.addColorStop(1,s.alt>0&&s.alt<10?'rgb(226 160 104)':rgb([34,46,54],[176,212,208],k));g.fillStyle=gr;g.fillRect(0,0,W,hz+1);
        var bot=H*(phone?.64:.66),sand=g.createLinearGradient(0,hz,0,bot);sand.addColorStop(0,rgb([52,58,56],[222,212,186],k));sand.addColorStop(1,rgb([64,62,54],[246,236,212],k));g.fillStyle=sand;g.fillRect(0,hz,W,H);
        /* the flat: almost level, so a small fall uncovers a long way */
        var out=clamp((2.1-z)/4.2,0,1),edge=function(x){var w=x/W;return mix(bot*.98,hz+(bot-hz)*.12,Math.pow(out,.86))+Math.sin(w*5+1.4)*9+Math.sin(w*13+(calm?0:now/1600))*3.2;};
        /* pools and ripples left behind */
        var r=seeded(9);for(var i=0;i<70;i++){var px=r()*W,py=hz+(bot-hz)*(.14+r()*.82),q=(py-hz)/(bot-hz);g.beginPath();g.ellipse(px,py,(16+r()*70)*q,(1.5+r()*5)*q,0,0,7);g.fillStyle=i%3?rgb([44,52,52],[204,192,160],k):rgb([40,66,72],[138,196,196],k);g.globalAlpha=.55;g.fill();}g.globalAlpha=1;
        /* seaweed lines and a boat that sits down when the water goes */
        var sea=g.createLinearGradient(0,hz,0,bot);sea.addColorStop(0,rgb([12,34,46],[24,104,126],k));sea.addColorStop(.45,rgb([16,48,56],[62,168,172],k));sea.addColorStop(1,rgb([28,66,70],[176,226,214],k));
        g.fillStyle=sea;g.beginPath();g.moveTo(0,hz);g.lineTo(W,hz);for(var x=W;x>=-8;x-=8)g.lineTo(x,edge(x));g.fill();
        g.strokeStyle='rgba(255,255,255,'+(.25+.6*k)+')';g.lineWidth=3;g.beginPath();for(x=0;x<=W;x+=8)g.lineTo(x,edge(x));g.stroke();
        var bx=W*(phone?.72:.7),by=hz+(bot-hz)*.52,wet=edge(bx)>by+4,bs=phone?.7:1.15,bob=wet&&!calm?Math.sin(now/900)*2:0;
        g.save();g.translate(bx,by+bob);g.rotate(wet?0:.16);g.scale(bs,bs);g.fillStyle='rgb(40 44 36)';g.beginPath();g.moveTo(-62,-16);g.quadraticCurveTo(0,14,66,-20);g.lineTo(52,2);g.quadraticCurveTo(0,20,-50,2);g.fill();g.fillRect(-3,-92,3.4,88);g.strokeStyle='rgb(40 44 36)';g.lineWidth=2.4;g.beginPath();g.moveTo(-44,-52);g.lineTo(46,-112);g.stroke();g.restore();
        /* the day's curve */
        var y0=bot,h=(phone?H*.1:H*.115),cy=y0+h*.6+20,xx=function(q){return pad+(W-2*pad)*q/1440;},pad=phone?22:Math.max(22,W*.05),YY=function(v){return cy-v/2.1*h*.5;};
        g.fillStyle='#12302f';g.fillRect(0,y0,W,H);
        g.strokeStyle='rgba(251,243,226,.85)';g.lineWidth=2;g.beginPath();for(var q=0;q<=1440;q+=10)g.lineTo(xx(q),YY(level(t0+q*6e4)));g.stroke();
        g.beginPath();g.arc(xx(m),YY(z),8,0,7);g.fillStyle='#e6cf9f';g.fill();
        g.fillStyle='rgba(251,243,226,.88)';g.font='400 14px "Instrument Sans"';g.textAlign='center';
        for(q=60;q<1440;q+=10){var a=level(t0+(q-10)*6e4),b=level(t0+q*6e4),c=level(t0+(q+10)*6e4);if((b>a&&b>=c)||(b<a&&b<=c))g.fillText(clock(Math.round(q/15)*15),clamp(xx(q),pad+18,W-pad-18),YY(b)+(b>a?-9:19));}
        var low=0,high=0;for(q=0;q<1440;q+=10){var u=level(t0+q*6e4);low=Math.min(low,u);high=Math.max(high,u);}
        show(clock(m),[['Sea, against its average',(z<0?'\u2212':'+')+Math.abs(z).toFixed(1)+' m'],['Rise and fall that day',(high-low).toFixed(1)+' m']]);
        tell(z>.7?'Swim now. This is when the brochure was photographed.':z<-.7?'The sea has gone out. Walk where it was, with shoes on.':up?'Coming back, quietly and faster than you think.':'Leaving. If you want to swim, go now.');
        return clock(m)+', sea '+z.toFixed(1)+' metres from average';
      }};
    }
  };
  var scene=scenes[root.dataset.sim](),raf=0,seen=false,auto=0,touched=false;
  function size(){var q=Math.min(2,devicePixelRatio||1),b=cv.getBoundingClientRect();W=b.width;H=b.height;phone=W<861;cv.width=W*q;cv.height=H*q;g.setTransform(q,0,0,q,0,0);}
  function paint(now){range.setAttribute('aria-valuetext',scene.draw(+range.value,now||performance.now()));range.style.setProperty('--p',((range.value-range.min)/(range.max-range.min)*100)+'%');}
  function loop(now){
    raf=0;if(!seen)return;
    if(auto){var k=clamp((now-auto)/7000,0,1),e=k*k*(3-2*k);range.value=mix(+range.dataset.from,+range.dataset.to,e);if(k===1)auto=0;}
    paint(now);if(auto||scene.live&&!calm)raf=requestAnimationFrame(loop);
  }
  function stop(){touched=true;auto=0;}
  range.addEventListener('input',function(){stop();paint();});
  range.addEventListener('pointerdown',stop);
  /* the picture itself can be taken by the hand too */
  var drag=null;
  cv.addEventListener('pointerdown',function(e){if(e.button)return;drag=[e.clientX,+range.value];stop();cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',function(e){if(!drag)return;var span=range.max-range.min,v=drag[1]+(e.clientX-drag[0])/W*span*(phone?1.15:1);range.value=v;paint();});
  ['pointerup','pointercancel'].forEach(function(t){cv.addEventListener(t,function(){drag=null;});});
  new IntersectionObserver(function(en){
    seen=en[0].isIntersecting;
    if(seen&&!raf){if(!touched&&!calm&&en[0].intersectionRatio>.45&&!auto&&!root.dataset.played){root.dataset.played=1;auto=performance.now();}raf=requestAnimationFrame(loop);}
  },{threshold:[0,.46]}).observe(root);
  addEventListener('resize',function(){size();paint();});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){paint();});
  range.value=calm||!('IntersectionObserver' in window)?range.dataset.to:range.dataset.from;
  size();paint();root.classList.add('sm-on');
  window.EnkiamaSim={level:scenes.level,sun:sun,today:today};
})();
