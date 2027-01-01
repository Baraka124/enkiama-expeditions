/* The sky over Kilimanjaro: the moon where it is and as full as it is, the brightest stars, and the Milky Way. */
(function(){
  var R=Math.PI/180,LA=-3.0764*R,LO=37.3533,sin=Math.sin,cos=Math.cos;
  function days(d){return d.getTime()/864e5-10957.5;}
  function lst(n){return ((280.46061837+360.98564736629*n+LO)%360+360)%360*R;}
  /* Meeus, the larger terms: right to a few hundredths of a degree, which is a tenth of the moon's own width */
  function moon(date){
    var n=days(date),T=n/36525,L=218.3164477+481267.88123421*T,D=(297.8501921+445267.1114034*T)*R,M=(357.5291092+35999.0502909*T)*R,P=(134.9633964+477198.8675055*T)*R,F=(93.272095+483202.0175233*T)*R;
    var lo=6.288774*sin(P)+1.274027*sin(2*D-P)+.658314*sin(2*D)+.213618*sin(2*P)-.185116*sin(M)-.114332*sin(2*F)+.058793*sin(2*D-2*P)+.057066*sin(2*D-M-P)+.053322*sin(2*D+P)+.045758*sin(2*D-M)-.040923*sin(M-P)-.03472*sin(D)-.030383*sin(M+P)+.015327*sin(2*D-2*F)-.012528*sin(P+2*F)+.01098*sin(P-2*F);
    var la=5.128122*sin(F)+.280602*sin(P+F)+.277693*sin(P-F)+.173237*sin(2*D-F)+.055413*sin(2*D-P+F)+.046271*sin(2*D-P-F)+.032573*sin(2*D+F)+.017198*sin(2*P+F);
    var l=(L+lo)*R,b=la*R,e=23.4393*R,x=cos(b)*cos(l),y=cos(e)*cos(b)*sin(l)-sin(e)*sin(b),z=sin(e)*cos(b)*sin(l)+cos(e)*sin(b);
    var g=(357.529+.98560028*n)*R,s=(280.459+.98564736*n+1.915*sin(g)+.02*sin(2*g))*R,el=Math.acos(cos(b)*cos(l-s));
    var h=horizon([x,y,z],lst(n)),alt=Math.asin(h[1]);alt-=.95*R*cos(alt);
    return {h:alt/R,az:(Math.atan2(h[0],-h[2])/R+360)%360,lit:(1-cos(el))/2,grows:sin(l-s)>0,sun:s};
  }
  /* equatorial to the ground we stand on: east, up, south */
  function horizon(v,t){var x=v[0]*cos(t)+v[1]*sin(t),y=-v[0]*sin(t)+v[1]*cos(t),z=v[2];return [y,x*cos(LA)+z*sin(LA),x*sin(LA)-z*cos(LA)];}
  function equator(h,t){var x=h[1]*cos(LA)+h[2]*sin(LA),z=h[1]*sin(LA)-h[2]*cos(LA),y=h[0];return [x*cos(t)-y*sin(t),x*sin(t)+y*cos(t),z];}
  function unit(ra,de){return [cos(de*R)*cos(ra*R),cos(de*R)*sin(ra*R),sin(de*R)];}
  var GZ=unit(192.8595,27.1284),GX=unit(266.405,-28.9362),GY=[GZ[1]*GX[2]-GZ[2]*GX[1],GZ[2]*GX[0]-GZ[0]*GX[2],GZ[0]*GX[1]-GZ[1]*GX[0]];
  var S=[],H=[],i;for(i=0;i<512;i++)H.push(((Math.sin(i*127.1+3)*43758.5453)%1+1)%1);
  function n2(x,y){var a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);function h(p,q){return H[((p*57+q*131)%512+512)%512];}return (h(a,b)*(1-u)+h(a+1,b)*u)*(1-v)+(h(a,b+1)*(1-u)+h(a+1,b+1)*u)*v;}
  function load(d){S=[];for(var i=0;i<d.s.length;i+=4){var b=d.s[i+3]/10;S.push({v:unit(d.s[i]/10,d.s[i+1]/10),m:d.s[i+2]/10,c:b<.1?'#dfe8ff':b<.7?'#fffaf0':b<1.3?'#ffe9c8':'#ffd2a0'});}}
  var kept='',small=document.createElement('canvas'),sg=small.getContext('2d');
  /* P: M (clip), inv, eye, w, h, k (pixel ratio), date, dark 0-1, ys (how much the picture is stretched) */
  function paint(g,P){
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,g.canvas.width,g.canvas.height);if(P.dark<=.01)return;
    var W=g.canvas.width,Hh=g.canvas.height,t=lst(days(P.date)),mo=P.moon,shine=mo.h>-2?mo.lit*Math.min(1,(mo.h+2)/14):0,M=P.M,ys=P.ys||1,i,j;
    /* the Milky Way */
    var w=P.weak?72:P.fine?300:96,h=Math.max(2,Math.round(w*Hh/W)),im,d,key=[w,h,Math.round(P.date.getTime()/6e4)].concat([0,1,2,4,5,6,8,9,10].map(function(q){return M[q].toFixed(3);})).join(),I=P.inv,e=P.eye,force=P.dark*(1-.86*Math.sqrt(shine));
    if(force>.04){if(key!==kept){kept=key;small.width=w;small.height=h;im=sg.createImageData(w,h);d=im.data;for(j=0;j<h;j++)for(i=0;i<w;i++){var cx=(i+.5)/w*2-1,cy=1-(j+.5)/h*2,q=I[3]*cx+I[7]*cy+I[11]+I[15],x=(I[0]*cx+I[4]*cy+I[8]+I[12])/q-e[0],y=((I[1]*cx+I[5]*cy+I[9]+I[13])/q-e[1])/ys,z=(I[2]*cx+I[6]*cy+I[10]+I[14])/q-e[2],l=Math.hypot(x,y,z);y/=l;if(y<-.12)continue;
      var u=equator([x/l,y,z/l],t),gx=u[0]*GX[0]+u[1]*GX[1]+u[2]*GX[2],gy=u[0]*GY[0]+u[1]*GY[1]+u[2]*GY[2],gz=u[0]*GZ[0]+u[1]*GZ[1]+u[2]*GZ[2],b=Math.asin(gz)/R,lon=Math.atan2(gy,gx)/R,c=Math.pow((1+gx)/2,2.4);
      var wide=7+9*c,v=Math.exp(-b*b/(wide*wide))*(.30+.95*c),noise=n2(lon*.16+40,b*.22+40)*.30+n2(lon*.45+9,b*.6+70)*.24+n2(lon*1.3+5,b*1.7+31)*.22+n2(lon*3.1+2,b*3.7+11)*.24;v*=.30+1.15*noise*noise+.25*noise;v*=1-.72*c*Math.exp(-Math.pow((b-1.5-4*(n2(lon*.11+7,3)-.5))/3.1,2))*(.4+noise);
      v*=force*Math.min(1,(y+.12)*3.2);var k=(j*w+i)*4;d[k]=214+26*c;d[k+1]=212+8*c;d[k+2]=222-22*c;d[k+3]=Math.max(0,Math.min(120,v*92));}
      sg.putImageData(im,0,0);}g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(small,0,0,W,Hh);}
    function at(v){var y=v[1]*ys,q=M[3]*v[0]+M[7]*y+M[11]*v[2];if(q<=0)return null;return [((M[0]*v[0]+M[4]*y+M[8]*v[2])/q*.5+.5)*W,(.5-(M[1]*v[0]+M[5]*y+M[9]*v[2])/q*.5)*Hh];}
    var lim=5.65-2.3*Math.sqrt(shine)-(1-P.dark)*3.4;
    for(i=0;i<S.length;i++){var s=S[i];if(s.m>lim)break;var hv=horizon(s.v,t);if(hv[1]<-.05)continue;var p=at(hv);if(!p||p[0]<-4||p[0]>W+4||p[1]<-4||p[1]>Hh+4)continue;
      var f=Math.min(1,Math.max(0,(hv[1]+.03)*7)),r=(s.m<0?2.4:s.m<1?2:s.m<2?1.62:s.m<3?1.32:s.m<4.4?1:.74)*P.k*(P.big||1);g.globalAlpha=f*Math.min(1,((lim-s.m)*.55+.18)*(P.big||1))*(s.m<2?1:.9);g.fillStyle=s.c;
      if(s.m<1.2){var gl=g.createRadialGradient(p[0],p[1],0,p[0],p[1],r*5);gl.addColorStop(0,s.c);gl.addColorStop(.2,'rgba(255,248,232,.32)');gl.addColorStop(1,'rgba(255,248,232,0)');g.fillStyle=gl;g.fillRect(p[0]-r*5,p[1]-r*5,r*10,r*10);g.fillStyle=s.c;}
      g.beginPath();g.arc(p[0],p[1],r,0,7);g.fill();}
    g.globalAlpha=1;
    /* the moon: its real place and its real shape, a little larger than life */
    if(mo.h>-1.5){var a=mo.az*R,al=mo.h*R,mv=[sin(a)*cos(al),sin(al),-cos(a)*cos(al)],m=at(mv);if(m&&m[0]>-300&&m[0]<W+300){
      var sz=Math.max(9*P.k,Hh*.016),su=P.sunv,sv=at([mv[0]+su[0]*.02,mv[1]+su[1]*.02,mv[2]+su[2]*.02])||[m[0]+1,m[1]],an=Math.atan2(sv[1]-m[1],sv[0]-m[0]);
      var ha=g.createRadialGradient(m[0],m[1],0,m[0],m[1],sz*(6+16*mo.lit));ha.addColorStop(0,'rgba(236,238,232,'+(.55*mo.lit*P.dark)+')');ha.addColorStop(.12,'rgba(226,232,236,'+(.24*mo.lit*P.dark)+')');ha.addColorStop(1,'rgba(200,214,226,0)');g.fillStyle=ha;g.fillRect(0,0,W,Hh);
      g.save();g.translate(m[0],m[1]);g.rotate(an);g.fillStyle='rgba(120,132,142,.20)';g.beginPath();g.arc(0,0,sz,0,7);g.fill();g.fillStyle=mo.h<8?'#ffe2b4':'#fdf8ea';g.beginPath();g.arc(0,0,sz,-Math.PI/2,Math.PI/2);var ex=Math.abs(1-2*mo.lit)*sz;g.ellipse(0,0,ex,sz,0,Math.PI/2,-Math.PI/2,mo.lit<.5);g.fill();
      if(mo.lit>.4){g.globalCompositeOperation='source-atop';g.globalAlpha=.10;g.fillStyle='#6d6a60';[[-.25,-.35,.34],[.2,-.25,.24],[-.45,.12,.26],[.32,.1,.2],[-.05,.42,.2]].forEach(function(c){g.beginPath();g.arc(c[0]*sz,c[1]*sz,c[2]*sz,0,7);g.fill();});}
      g.restore();}}
  }
  window.EnkSky={moon:moon,load:load,paint:paint,horizon:horizon,lst:lst,days:days,unit:unit};
})();
