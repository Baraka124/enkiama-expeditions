/* What stands around you at a camp: which plants grow at that height, the stones, the tents. The ground and the horizon are measured; these are drawn, at their real size. */
(function(){
  var C=512;
  function rnd(s){return function(){s=s*16807%2147483647;return s/2147483647;};}
  function atlas(){
    var c=document.createElement('canvas');c.width=C*4;c.height=C*2;var g=c.getContext('2d'),r=rnd(11);
    function cell(k,f){g.save();g.beginPath();g.rect((k%4)*C,(k>>2)*C,C,C);g.clip();g.translate((k%4)*C,(k>>2)*C);g.scale(C/256,C/256);f();g.restore();}
    function leaf(x,y,s,h,l,a){g.fillStyle='hsla('+h+',34%,'+l+'%,'+(a||1)+')';g.beginPath();g.ellipse(x,y,s*(.7+r()*.6),s*(.4+r()*.4),r()*3.1,0,7);g.fill();}
    function limb(x,y,a,l,w,d,tip){var X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;g.strokeStyle='hsl(28,'+(14+r()*10)+'%,'+(13+r()*7)+'%)';g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a+.2)*l*.5,y+Math.sin(a+.2)*l*.5,X,Y);g.stroke();if(d)for(var i=0;i<2+(r()>.5);i++)limb(X,Y,a+(r()-.5)*1.25,l*(.62+r()*.2),w*.66,d-1,tip);else tip(X,Y);}
    function crown(X,Y,s,n,h,lo){for(var i=0;i<n;i++){var a=r()*7,q=Math.sqrt(r())*s,y=Math.sin(a)*q*.62;leaf(X+Math.cos(a)*q,Y+y,4+r()*4,h+r()*22,lo+(-y/s+.7)*13+r()*6);}}
    /* camphor and podocarpus: a tall stem, a broad crown of small leaves, and old man's beard hanging from it */
    function tree(x0,lean,n){function go(x,y,a,l,w,d){var X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;if(X<14||X>242||Y<12)return;g.strokeStyle='hsl(30,14%,'+(11+r()*6)+'%)';g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+X)/2+(r()-.5)*l*.22,(y+Y)/2+(r()-.5)*l*.2,X,Y);g.stroke();
        if(d<4)for(var i=0;i<(4-d)*7;i++){var q=r()*6.3,z=(5+r()*13);leaf(X+Math.cos(q)*z,Y+Math.sin(q)*z*.7,1.1+r()*1.7,84+r()*26,11+r()*13);}
        if(d<3&&r()<.34){g.strokeStyle='hsla(76,14%,26%,.55)';g.lineWidth=.8;for(i=0;i<4;i++){var u=X+(r()-.5)*9;g.beginPath();g.moveTo(u,Y);g.lineTo(u+(r()-.5)*2,Y+8+r()*20);g.stroke();}}
        if(d)for(i=0;i<(d>4?2:2+(r()>.55));i++)go(X,Y,a+(r()-.5)*(d>4?.95:1.5)-(a+1.57)*.12,l*(.70+r()*.18),w*.66,d-1);}
      go(x0,256,-1.57+lean,54,n,6);go(x0+3,214,-1.57-lean*2.2,46,n*.6,5);}
    cell(0,function(){tree(126,.06,11);});cell(1,function(){tree(132,-.1,8.5);});
    cell(2,function(){function go(x,y,a,l,w,d){var X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;if(X<18||X>238||Y<20)return;g.strokeStyle='hsl(26,16%,'+(11+r()*7)+'%)';g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();if(d<3)for(var i=0;i<15;i++){var b=-1.57+(r()-.5)*2.4,q=3+r()*7,u=X+(r()-.5)*15,v=Y+(r()-.5)*15;if(u<9||u>247||v<11)continue;g.strokeStyle='hsl('+(66+r()*22)+','+(14+r()*14)+'%,'+(14+r()*15)+'%)';g.lineWidth=1;g.beginPath();g.moveTo(u,v);g.lineTo(u+Math.cos(b)*q,v+Math.sin(b)*q);g.stroke();}if(d)for(i=0;i<3;i++)go(X,Y,a+(r()-.5)*1.05-(a+1.57)*.1,l*(.72+r()*.16),w*.68,d-1);}for(var k=0;k<7;k++)go(112+r()*32,256,-1.57+(k-3)*.17+(r()-.5)*.1,40+r()*14,4,4);});
    cell(3,function(){function head(X,Y,s){g.fillStyle='hsl(34,24%,20%)';g.beginPath();g.ellipse(X,Y+s*.75,s*.42,s*.95,0,0,7);g.fill();for(var i=0;i<22;i++){g.strokeStyle='hsl(32,'+(18+r()*14)+'%,'+(16+r()*18)+'%)';g.lineWidth=2;var q=X+(r()-.5)*s*.8,t=Y+s*(.2+r()*1.2);g.beginPath();g.moveTo(q,t);g.lineTo(q+(r()-.5)*8,t+9+r()*9);g.stroke();}
        for(i=0;i<46;i++){var a=Math.PI*(1+i/45)+(r()-.5)*.3,l=s*(.8+r()*.5);g.fillStyle='hsl('+(76+r()*22)+','+(22+r()*14)+'%,'+(25+r()*19)+'%)';g.save();g.translate(X,Y);g.rotate(a);g.beginPath();g.ellipse(l*.55,0,l*.55,s*.115,0,0,7);g.fill();g.restore();}}
      function trunk(x,y,X,Y,w){g.strokeStyle='hsl(30,18%,15%)';g.lineCap='round';g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x,(y+Y)/2,X,Y);g.stroke();for(var i=0;i<26;i++){var t=r(),u=x+(X-x)*t*t+(r()-.5)*w*.8,v=y+(Y-y)*t;g.strokeStyle='hsla(34,20%,'+(20+r()*14)+'%,.8)';g.lineWidth=1.6;g.beginPath();g.moveTo(u,v);g.lineTo(u,v+7);g.stroke();}}
      trunk(128,256,126,150,26);trunk(126,168,70,92,18);trunk(126,166,184,84,18);trunk(126,160,128,64,20);head(70,86,33);head(184,78,34);head(128,50,38);});
    cell(4,function(){for(var i=0;i<40;i++){var a=Math.PI*(1+i/39)+(r()-.5)*.24,l=66+r()*26;g.fillStyle='hsl('+(86+r()*20)+','+(20+r()*14)+'%,'+(20+r()*18)+'%)';g.save();g.translate(128,238);g.rotate(a);g.beginPath();g.ellipse(l*.5,0,l*.5,8,0,0,7);g.fill();g.restore();}g.fillStyle='hsl(96,16%,24%)';g.beginPath();g.ellipse(128,138,19,112,0,0,7);g.fill();for(i=0;i<330;i++){var y=30+r()*206,w=19*Math.sqrt(Math.max(0,1-Math.pow((y-138)/112,2)));g.fillStyle='hsl('+(90+r()*40)+','+(12+r()*18)+'%,'+(20+r()*24)+'%)';g.fillRect(128+(r()*2-1)*w,y,3.4,6);}});
    cell(5,function(){var n=26,P=[],i;for(i=0;i<=n;i++){var a=Math.PI*(1+i/n),q=1+.10*Math.sin(i*1.3+1)+.07*Math.sin(i*2.7)+(r()-.5)*.07;P.push([128+Math.cos(a)*112*q,256+Math.sin(a)*150*q]);}g.beginPath();P.forEach(function(p,i){g[i?'lineTo':'moveTo'](p[0],p[1]);});g.closePath();var f=g.createLinearGradient(40,90,190,256);f.addColorStop(0,'hsl(26,8%,37%)');f.addColorStop(.5,'hsl(24,8%,25%)');f.addColorStop(1,'hsl(22,8%,13%)');g.fillStyle=f;g.fill();g.save();g.clip();for(i=0;i<60;i++){g.strokeStyle='hsla(24,8%,'+(r()>.5?44:8)+'%,'+(.10+r()*.2)+')';g.lineWidth=1+r()*3;var x=r()*256,y=100+r()*156,b=r()*1.2-.2;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(b)*(16+r()*50),y+Math.sin(b)*(16+r()*40));g.stroke();}for(i=0;i<1400;i++){g.fillStyle='hsla(28,9%,'+(r()>.5?50:6)+'%,'+(.05+r()*.14)+')';g.fillRect(r()*256,90+r()*166,1+r()*2.4,1+r()*2);}g.restore();});
    cell(6,function(){function P(L,c){g.fillStyle=c;g.beginPath();L.forEach(function(p,i){g[i?'lineTo':'moveTo'](p[0],p[1]);});g.fill();}var q=g.createLinearGradient(0,96,0,256);q.addColorStop(0,'#d8a24a');q.addColorStop(1,'#a9641f');g.fillStyle=q;g.beginPath();g.moveTo(10,256);g.quadraticCurveTo(38,104,128,98);g.quadraticCurveTo(218,104,246,256);g.fill();g.save();g.clip();P([[128,98],[246,256],[172,256]],'rgba(60,26,6,.28)');P([[128,98],[84,256],[10,256]],'rgba(255,226,160,.16)');P([[128,132],[98,256],[158,256]],'rgba(46,20,6,.46)');g.restore();g.strokeStyle='rgba(50,24,8,.75)';g.lineWidth=2.4;[[10,0],[246,0]].forEach(function(p){g.beginPath();g.moveTo(p[0],256);g.quadraticCurveTo(p[0]<99?38:218,104,128,98);g.stroke();});g.beginPath();g.moveTo(128,98);g.lineTo(128,256);g.stroke();});
    cell(7,function(){for(var i=0;i<210;i++){var a=-1.57+(r()-.5)*1.9,l=70+r()*130;g.strokeStyle='hsl('+(44+r()*16)+','+(24+r()*16)+'%,'+(26+r()*28)+'%)';g.lineWidth=2.2;var x=128+(r()-.5)*70;g.beginPath();g.moveTo(x,256);g.quadraticCurveTo(x+Math.cos(a)*l*.35,256+Math.sin(a)*l*.8,x+Math.cos(a)*l,256+Math.sin(a)*l*.82);g.stroke();}});
    return c;
  }
  /* m: metres above the sea; look: the bearing kept open, in radians; foot(x,z) gives the ground */
  function around(o){
    var r=rnd(Math.round(Math.abs(o.x*7919+o.z*104729))%99991+7),L=[],m=o.m;
    function put(kind,n,a,b,h0,h1,w,open){for(var i=0;i<n;i++){var d=a+(b-a)*Math.pow(r(),1.7),t=r()*6.2832,off=Math.abs(((t-o.look+9.4248)%6.2832)-3.1416);if(open&&off<open*(d<b*.6?1:.5))continue;var x=o.x+Math.sin(t)*d/1000,z=o.z-Math.cos(t)*d/1000,h=(h0+(h1-h0)*r())/1000,y=o.foot(x,z);L.push([x,y-h*.035*o.E,z,h*w*(.85+r()*.3),h,kind,.8+r()*.45,r()>.5,d]);}}
    if(m<3000){put(0,o.few?90:210,14,260,13,24,.95,.30);put(1,o.few?70:170,12,220,9,18,.95,.30);put(2,60,6,60,1.2,2.6,1.1,.2);put(7,120,3,46,.35,.8,1.5);}
    else if(m<3750){put(2,o.few?170:380,9,240,.9,2.8,1.1,.30);put(7,260,2.6,110,.3,.7,1.5);put(5,60,7,150,.15,.7,1.7);if(m>3450)put(4,24,9,140,1,2.4,.42,.2);}
    else if(m<4350){put(3,m<4120?74:20,13,260,2.8,5.8,.95,.26);put(4,34,8,160,1,2.6,.42,.2);put(7,200,2.6,100,.25,.6,1.5);put(5,220,6,260,.12,.85,1.7);put(2,40,6,120,.4,1,1.2);}
    else if(m<5200){put(5,o.few?200:480,5,330,.08,.8,1.7);put(7,20,4,60,.15,.3,1.5);}
    else put(5,70,6,260,.08,.4,1.7);
    if(o.camp){var n=6;for(var i=0;i<n;i++){var t=o.look+(i%2?-1:1)*(.50+.32*i)+(r()-.5)*.12,d=11+i*3.4+r()*3,x=o.x+Math.sin(t)*d/1000,z=o.z-Math.cos(t)*d/1000;for(var j=L.length-1;j>=0;j--)if(Math.hypot(L[j][0]-x,L[j][2]-z)<.0042&&L[j][5]!==6)L.splice(j,1);L.push([x,o.foot(x,z)-.00012*o.E,z,.0034,.0019,6,.95+r()*.2,r()>.5,d]);}}
    return L.sort(function(a,b){return b[8]-a[8];});
  }
  window.EnkStand={atlas:atlas,around:around};
})();
