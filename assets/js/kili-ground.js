/* The real Kilimanjaro. NASA's radar survey (SRTM, 30 m) for the ground, OpenStreetMap for the trails, the sun where it is.
   No library: one ground, seven lines, a sea of cloud, and only as many frames as there is something to see. */
(function(){
  var KM=1000,E=1.22,W=67.066,H=58.92,X0=-(37.3533-36.99930555)*111.16,Z0=-(3.0764-2.80013889)*110.574;   /* kilometres; Uhuru is the origin */
  var R=Math.PI/180;
  function sh(g,t,s){var o=g.createShader(t);g.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2D;\n'+s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(o));return o;}
  function prog(g,v,f){var p=g.createProgram();g.attachShader(p,sh(g,g.VERTEX_SHADER,v));g.attachShader(p,sh(g,g.FRAGMENT_SHADER,f));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p));var u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(var i=0;i<n;i++){var a=g.getActiveUniform(p,i);u[a.name]=g.getUniformLocation(p,a.name);}return {p:p,u:u};}
  var COMMON='float deep(float w){return (log2(max(1e-6,1.+w*50.))*.156582-1.);}vec4 put(vec4 p){p.z=deep(p.w)*p.w;return p;}vec4 lift(vec4 p,float a,float b){p.z=deep(p.w*b-a)*p.w;return p;}uniform mat4 M;uniform vec3 eye,sun,sunC,sky,fog;uniform float night,haze;uniform vec4 box;'+
    'float edge(vec2 p){vec2 q=(p-box.xy)/box.zw;vec2 d=min(q,1.-q)*box.zw;return smoothstep(.0,3.,min(d.x,d.y))*(1.-smoothstep(23.,33.5,length(p)));}';
  /* smooth heights between the measured points, for whoever stands among them */
  var FINE='float hs3(vec2 q){vec2 t=q*hs-.5;ivec2 i=ivec2(floor(t)),m=ivec2(hs)-1;vec2 f=t-floor(t);vec4 x=vec4((1.-f.x)*(1.-f.x)*(1.-f.x),3.*f.x*f.x*f.x-6.*f.x*f.x+4.,-3.*f.x*f.x*f.x+3.*f.x*f.x+3.*f.x+1.,f.x*f.x*f.x)/6.,y=vec4((1.-f.y)*(1.-f.y)*(1.-f.y),3.*f.y*f.y*f.y-6.*f.y*f.y+4.,-3.*f.y*f.y*f.y+3.*f.y*f.y+3.*f.y+1.,f.y*f.y*f.y)/6.;float s=0.;for(int b=0;b<4;b++)for(int a=0;a<4;a++)s+=x[a]*y[b]*texelFetch(ht,clamp(i+ivec2(a-1,b-1),ivec2(0),m),0).r;return s;}';
  var GV=COMMON+'layout(location=0)in vec2 a;uniform sampler2D ht;uniform vec2 hs;uniform vec4 net;out vec3 w;out vec2 uv;'+FINE+
    'float hg(vec2 q){vec2 t=q*hs-.5;ivec2 i=ivec2(floor(t));vec2 f=t-floor(t);ivec2 m=ivec2(hs)-1;'+
    'float a0=texelFetch(ht,clamp(i,ivec2(0),m),0).r,b0=texelFetch(ht,clamp(i+ivec2(1,0),ivec2(0),m),0).r,c0=texelFetch(ht,clamp(i+ivec2(0,1),ivec2(0),m),0).r,d0=texelFetch(ht,clamp(i+ivec2(1,1),ivec2(0),m),0).r;return mix(mix(a0,b0,f.x),mix(c0,d0,f.x),f.y);}'+
    'float wp(float t,float c){t=t*2.-1.;t*=net.z+(1.-net.z)*pow(abs(t),net.w);return t<0.?c+t*c:c+t*(1.-c);}'+
    'void main(){uv=vec2(wp(a.x,net.x),wp(a.y,net.y));w=vec3(box.x+uv.x*box.z,net.z<.2?hs3(uv):hg(uv),box.y+uv.y*box.w);gl_Position=put(M*vec4(w,1.));}';
  var GF=COMMON+'in vec3 w;in vec2 uv;uniform sampler2D nm,sd,nz;uniform vec3 lamp;uniform float lampOn,rise,foot;out vec4 o;'+
    'float n2(vec2 p){return texture(nz,p).r;}'+
    'void main(){float m=w.y/'+E.toFixed(2)+';vec4 t=texture(nm,uv);vec3 n=normalize(vec3((t.r-.5)*2.,max(.08,sqrt(max(0.,1.-dot((t.rg-.5)*2.,(t.rg-.5)*2.)))),(t.g-.5)*2.));'+
    '\n#ifndef LITE\n'+'float near=exp(-length(w-eye)*.10);vec2 dq=w.xz*3.1;float d0=n2(dq),d1=n2(dq*3.7+.4);n=normalize(n+vec3(d0-n2(dq+vec2(.012,0.)),0.,d0-n2(dq+vec2(0.,.012)))*(2.2+3.*near)*(1.-.75*foot)+vec3(d1-n2(dq*3.7+vec2(.412,.4)),0.,d1-n2(dq*3.7+vec2(.4,.412)))*3.*near*(1.-.6*foot));'+'\n#endif\n'+
    'float cav=(t.b-.5)*2.,slope=1.-n.y;float a=n2(w.xz*.11),b=n2(w.xz*.47),c=n2(w.xz*2.3);float j=(a-.5)*.5+(b-.5)*.24+(c-.5)*.1;float e=m+j*.9;'+
    /* what grows there: farms, forest, heather, desert, rock, ice */
    'vec3 farm=mix(vec3(.30,.33,.17),vec3(.45,.40,.23),smoothstep(.42,.62,n2(w.xz*.9)));vec3 forest=mix(vec3(.055,.115,.07),vec3(.10,.17,.085),b);vec3 heath=mix(vec3(.27,.255,.15),vec3(.36,.31,.19),c);'+
    'vec3 desert=mix(vec3(.43,.345,.27),vec3(.34,.28,.245),b);vec3 rock=mix(vec3(.30,.265,.25),vec3(.21,.195,.195),c);'+
    'vec3 k=mix(farm,forest,smoothstep(1.62,1.95,e));k=mix(k,heath,smoothstep(2.75,3.25,e));k=mix(k,desert,smoothstep(3.75,4.25,e));k=mix(k,rock,max(smoothstep(4.7,5.2,e),smoothstep(.22,.42,slope)*smoothstep(3.0,3.6,e)*.85));'+
    'float fd=length(w-eye);if(foot>0.){float g1=n2(w.xz*19.),g2=n2(w.xz*83.+.3),g3=n2(mat2(.544,.839,-.839,.544)*w.xz*310.+.7);float q1=foot*exp(-fd*1.1);vec2 ra=mat2(.829,.559,-.559,.829)*w.xz,rb=mat2(.342,-.940,.940,.342)*w.xz;float g4=n2(ra*1130.+.1)*.5+n2(rb*677.+.4)*.5;float g5=n2(rb*4700.+.6)*.5+n2(ra*2911.+.2)*.5;float grit=(smoothstep(.40,.95,g4)*.34+smoothstep(.52,.70,g5)*.42*exp(-fd*160.))*exp(-fd*45.);k*=mix(1.,(.40+.55*g1+.40*g2*exp(-fd*5.)+.36*g3*exp(-fd*22.))*(1.-.5*grit),q1);vec2 e1=vec2(.02,0.);n=normalize(n-vec3(n2((w.xz)*19.+e1)-g1,0.,n2((w.xz)*19.+e1.yx)-g1)*1.3*q1-vec3(n2(w.xz*83.+.3+e1)-g2,0.,n2(w.xz*83.+.3+e1.yx)-g2)*2.6*q1*exp(-fd*6.)-vec3(n2(mat2(.544,.839,-.839,.544)*w.xz*310.+.7+e1)-g3,0.,n2(mat2(.544,.839,-.839,.544)*w.xz*310.+.7+e1.yx)-g3)*5.*q1*exp(-fd*26.));}k=pow(k,vec3(1.62))*1.12;k*=1.+cav*.8;'+
    /* ice: high, thicker to the south, the west and on the northern field */
    'vec2 q=w.xz;float ice=smoothstep(5.02,5.62,m+(a-.5)*.7+(c-.5)*.35-cav*.25+.24*smoothstep(-.2,1.6,q.y)*smoothstep(3.,1.2,length(q))+.32*exp(-dot(q-vec2(-1.1,-1.7),q-vec2(-1.1,-1.7))*.55)-.55*smoothstep(3.,9.,q.x)-slope*.5);'+
    'float powder=smoothstep(4.75,5.7,m+(b-.5)*.9+(c-.5)*.5-slope*.7)*.30*step(q.x,6.);ice=clamp(max(ice,powder),0.,1.);'+
    'k=mix(k,vec3(.80,.84,.88),ice);'+
    'float s=texture(sd,uv).r;float d=max(0.,dot(n,sun))*s;float amb=.55+.45*n.y;'+
    'vec3 L=sunC*d+sky*amb*(1.+cav*.5);'+
    'vec3 col=k*L;col+=ice*sunC*pow(max(0.,dot(reflect(-sun,n),normalize(eye-w))),18.)*.22*s;'+
    'float ld=length(w-lamp);col+=k*vec3(1.,.72,.36)*lampOn*(foot>0.?1.15*exp(-ld*170.):1.5*exp(-ld*ld*10.));'+
    'float dist=length(w-eye);float f=1.-exp(-dist*haze*(.35+1.3*exp(-max(0.,w.y-1.1)*.62)));col=mix(col,fog,clamp(f,0.,1.));'+
    'col=col/(1.+max(col.r,max(col.g,col.b))*.18);col=pow(col,vec3(.4545));'+
    'float al=edge(w.xz)*rise;o=vec4(col*al,al);}';
  /* the sea of cloud: light followed through real depth, at half size, then laid over the ground */
  var QV='layout(location=0)in vec2 a;out vec2 uv;void main(){uv=a;gl_Position=vec4(a*2.-1.,0.,1.);}';
  var CF='in vec2 uv;uniform sampler2D ht,nz;uniform mat4 inv;uniform vec3 eye,sun,sunC,sky,fog;uniform vec4 box;uniform float haze,amt,tm,y0,thick,seed,real;uniform int steps;out vec4 o;'+
    'float edge(vec2 p){vec2 q=(p-box.xy)/box.zw;vec2 d=min(q,1.-q)*box.zw;return smoothstep(.0,3.,min(d.x,d.y))*(1.-smoothstep(23.,33.5,length(p)));}'+
    'float N(vec2 p){return textureLod(nz,p,0.).r;}'+
    'float dens(vec3 p){float k=(p.y-y0)/thick;if(k<0.||k>1.)return 0.;vec2 q=p.xz+vec2(tm,tm*.3);float a=N(q*.021)*.62+N(q*.067+.31)*.38;float lump=N(q*.19+vec2(k*.35,.7))*.5+N(q*.47+vec2(.2,k*.8-tm*.03))*.32+N(q*1.15+vec2(k*1.9,k))*.18;'+
    'float h=(a-(.60-amt*.40))*3.0;return clamp((h-k*.95)*1.7+(lump-.52)*1.9*(.35+k),0.,1.)*smoothstep(0.,.10,k)*(1.-smoothstep(.62,1.,k));}'+
    'void main(){vec4 f=inv*vec4(uv*2.-1.,1.,1.);vec3 rd=normalize(f.xyz/f.w-eye);float y1=y0+thick;float a=(y0-eye.y)/rd.y,b=(y1-eye.y)/rd.y;float t0=min(a,b),t1=max(a,b);'+
    'if(eye.y>y0&&eye.y<y1)t0=0.;if(t1<=0.){o=vec4(0.);return;}t0=max(t0,.02);t1=min(t1,54.);if(t0>=t1){o=vec4(0.);return;}'+
    'if(t0>.05)for(int i=1;i<26;i++){float u=float(i)/26.;vec3 p=eye+rd*t0*u*u;vec2 q=(p.xz-box.xy)/box.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)break;if(p.y<texture(ht,q).r-.012){o=vec4(0.);return;}}'+
    'float n=float(steps);float r=fract(52.9829189*fract(dot(gl_FragCoord.xy+seed,vec2(.06711056,.00583715))));vec3 col=vec3(0.);float tr=1.;float span=min(t1-t0,26.);'+
    'for(int i=0;i<steps;i++){float u=(float(i)+r)/n;float t=t0+span*u*(.35+.65*u);float dt=span/n*(.35+1.3*u);vec3 p=eye+rd*t;vec2 q=(p.xz-box.xy)/box.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;float g=texture(ht,q).r;if(p.y<g)break;'+
    'float d=dens(p);if(d>.01){d*=smoothstep(0.,.35,p.y-g)*edge(p.xz)*smoothstep(.3+real*1.2,2.2+real*5.,t)*(1.-smoothstep(36.,52.,t));float s=dens(p+sun*.30)*.6+dens(p+sun*.8)*.5;float k=(p.y-y0)/thick;'+
    'float lit=exp(-s*2.1)*(.55+.45*k);float fw=pow(max(0.,dot(rd,sun)),8.);vec3 c=sunC*lit*(.62+fw*1.1)+sky*mix(.42,1.02,k);c=mix(c,fog,1.-exp(-t*haze*.8));float x=1.-exp(-d*dt*5.2);col+=c*x*tr;tr*=1.-x;if(tr<.02)break;}}'+
    'float al=1.-tr;vec3 c=al>.001?col/al*.70:vec3(0.);c=c/(1.+max(c.r,max(c.g,c.b))*.18);c=pow(c,vec3(.4545));o=vec4(c*al,al);}';
  var XF='in vec2 uv;uniform sampler2D im;uniform float rise;out vec4 o;void main(){vec2 e=1.15/vec2(textureSize(im,0));o=(texture(im,uv)*2.+texture(im,uv+vec2(e.x,e.y*.4))+texture(im,uv+vec2(-e.x*.4,e.y))+texture(im,uv-vec2(e.x,e.y*.4))+texture(im,uv-vec2(-e.x*.4,e.y)))/6.*rise;}';
  var LV=COMMON+'layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in vec2 c;uniform vec2 px;uniform float wide;out float s;out float side;void main(){vec4 p=M*vec4(a,1.),q=M*vec4(b,1.);vec2 d=(q.xy/max(q.w,.001)-p.xy/max(p.w,.001))*px;d=length(d)>1e-5?normalize(d):vec2(1.,0.);p.xy+=vec2(-d.y,d.x)*c.x*wide/px*p.w;s=c.y;side=c.x;gl_Position=lift(p,.03,.990);}';
  var LF='in float s;in float side;uniform vec4 on,off;uniform float upto;out vec4 o;void main(){vec4 c=s<=upto?on:off;float a=c.a*(1.-smoothstep(.45,1.,abs(side)));o=vec4(c.rgb*a,a);}';
  var PV=COMMON+'layout(location=0)in vec4 a;uniform float dpr,size;out float k;void main(){gl_Position=lift(M*vec4(a.xyz,1.),.05,.985);k=a.w;gl_PointSize=size*dpr*(a.w>1.5?2.1:1.);}';
  var PF='in float k;uniform float glow;uniform vec3 ink;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);float core=1.-smoothstep(.18,.26,r),ring=(1.-smoothstep(.35,.40,r))*smoothstep(.27,.31,r);float h=pow(max(0.,1.-r),2.4)*glow;float a=clamp(core+ring*.75+h*.8,0.,1.);vec3 c=mix(vec3(1.,.62,.24),ink,clamp(core+ring,0.,1.));o=vec4(c*a,a);}';

  /* what stands around you: trees, heather, groundsels, stones and the tents. Drawn by us, at their real size. */
  var SV=COMMON+'layout(location=0)in vec2 a;layout(location=1)in vec4 p;layout(location=2)in vec4 q;uniform float flat1;out vec2 t;out vec3 w;out float kind,tone;void main(){vec2 d=normalize(p.xz-eye.xz);vec3 rt=vec3(-d.y,0.,d.x);w=p.xyz+rt*(a.x-.5)*p.w+vec3(0.,a.y*q.x/flat1,0.);kind=q.y;tone=q.z;float f=q.w>.5?1.-a.x:a.x;t=vec2((mod(kind,4.)+mix(.01,.99,f))*.25,(floor(kind/4.)+1.-mix(.01,.99,a.y))*.5);gl_Position=put(M*vec4(w,1.));}';
  var SF=COMMON+'in vec2 t;in vec3 w;in float kind,tone;uniform sampler2D im;uniform float rise,lampOn;uniform vec3 lamp;out vec4 o;void main(){vec4 c=texture(im,t);if(c.a<.04)discard;vec3 k=pow(c.rgb/max(c.a,.001),vec3(2.2))*tone;bool tent=kind>5.5&&kind<6.5;if(!tent)k=mix(vec3(dot(k,vec3(.3,.6,.1))),k,.42)*.40;else k*=.62;float back=.5+.5*dot(normalize(w-eye),sun);vec3 L=sunC*(.20+.34*(1.-back)+.10*max(0.,sun.y))+sky*.62;float dist=length(w-eye),ld=length(w-lamp);vec3 col=k*L+k*vec3(1.,.66,.30)*lampOn*1.6*exp(-ld*130.);if(tent)col+=k*vec3(1.,.60,.24)*lampOn*(.5+1.7*exp(-pow(length((fract(t*vec2(4.,2.))-vec2(.5,.80))*vec2(1.,1.3))*3.1,2.)));'+
    'col=mix(col,fog,1.-exp(-dist*haze*2.2));col=col/(1.+max(col.r,max(col.g,col.b))*.18);col=pow(col,vec3(.4545));o=vec4(col*c.a,c.a)*rise;}';

  /* ── numbers ── */
  function mul(a,b){var o=new Float32Array(16);for(var i=0;i<4;i++)for(var j=0;j<4;j++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s;}return o;}
  function nrm(v){var l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];}
  function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
  function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
  function look(e,t){var z=nrm([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),x=nrm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]);}
  function inverse(m){var a=m,i,b=[],o=new Float32Array(16);
    b[0]=a[0]*a[5]-a[1]*a[4];b[1]=a[0]*a[6]-a[2]*a[4];b[2]=a[0]*a[7]-a[3]*a[4];b[3]=a[1]*a[6]-a[2]*a[5];b[4]=a[1]*a[7]-a[3]*a[5];b[5]=a[2]*a[7]-a[3]*a[6];b[6]=a[8]*a[13]-a[9]*a[12];b[7]=a[8]*a[14]-a[10]*a[12];b[8]=a[8]*a[15]-a[11]*a[12];b[9]=a[9]*a[14]-a[10]*a[13];b[10]=a[9]*a[15]-a[11]*a[13];b[11]=a[10]*a[15]-a[11]*a[14];
    var d=1/(b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6]);
    [a[5]*b[11]-a[6]*b[10]+a[7]*b[9],a[2]*b[10]-a[1]*b[11]-a[3]*b[9],a[13]*b[5]-a[14]*b[4]+a[15]*b[3],a[10]*b[4]-a[9]*b[5]-a[11]*b[3],a[6]*b[8]-a[4]*b[11]-a[7]*b[7],a[0]*b[11]-a[2]*b[8]+a[3]*b[7],a[14]*b[2]-a[12]*b[5]-a[15]*b[1],a[8]*b[5]-a[10]*b[2]+a[11]*b[1],a[4]*b[10]-a[5]*b[8]+a[7]*b[6],a[1]*b[8]-a[0]*b[10]-a[3]*b[6],a[12]*b[4]-a[13]*b[2]+a[15]*b[0],a[9]*b[2]-a[8]*b[4]-a[11]*b[0],a[5]*b[7]-a[4]*b[9]-a[6]*b[6],a[0]*b[9]-a[1]*b[7]+a[2]*b[6],a[13]*b[1]-a[12]*b[3]-a[14]*b[0],a[8]*b[3]-a[9]*b[1]+a[10]*b[0]].forEach(function(v,k){o[k]=v*d;});return o;}
  function mix(a,b,t){return a+(b-a)*t;}
  function clamp(v,a,b){return v<a?a:v>b?b:v;}
  function step(a,b,v){v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v);}
  function ramp(stops,v){for(var i=1;i<stops.length;i++)if(v<=stops[i][0]){var a=stops[i-1],b=stops[i],t=clamp((v-a[0])/(b[0]-a[0]),0,1);return b.slice(1).map(function(x,k){return mix(a[k+1],x,t);});}return stops[stops.length-1].slice(1);}

  /* where the sun stands over Kilimanjaro: a moment in UTC gives height and bearing, in degrees */
  function sunAt(date){
    var d=(date.getTime()/864e5)-10957.5,g=(357.529+.98560028*d)*R,q=280.459+.98564736*d,l=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=23.439*R;
    var ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),de=Math.asin(Math.sin(e)*Math.sin(l)),gm=(18.697374558+24.06570982441908*d)%24,ha=(gm*15+37.353)*R-ra,la=-3.0764*R;
    var h=Math.asin(Math.sin(la)*Math.sin(de)+Math.cos(la)*Math.cos(de)*Math.cos(ha)),az=Math.atan2(-Math.sin(ha),Math.tan(de)*Math.cos(la)-Math.sin(la)*Math.cos(ha));
    return {h:h/R,az:(az/R+360)%360};
  }
  /* the light that goes with it */
  function light(h){
    var sc=ramp([[-6,0,0,0],[-1.5,.02,.008,.006],[0,.62,.20,.10],[4,1.75,.78,.36],[12,2.25,1.52,.96],[30,2.45,2.12,1.72],[90,2.5,2.35,2.1]],h);
    var am=ramp([[-14,.055,.085,.13],[-7,.07,.10,.16],[-2,.16,.17,.24],[3,.27,.27,.33],[14,.34,.40,.47],[90,.36,.46,.56]],h);
    var top=ramp([[-14,6,11,18],[-7,12,22,36],[-2,38,52,74],[3,74,92,112],[14,62,104,132],[90,48,98,134]],h);
    var mid=ramp([[-14,12,20,28],[-7,30,42,58],[-2,112,96,104],[3,176,146,130],[14,138,166,176],[90,122,164,182]],h);
    var low=ramp([[-14,20,30,36],[-7,60,58,66],[-2,206,136,96],[3,240,186,128],[14,226,212,184],[90,206,216,214]],h);
    return {sun:sc,amb:am,top:top,mid:mid,low:low,night:1-step(-9,-1,h)};
  }

  function Ground(canvas,opt){
    var g=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:!opt.weak,powerPreference:'high-performance'});
    if(!g)throw new Error('no webgl2');
    var S={hs:[0,0],h:null,lines:{},small:opt.small},self=this;
    var ground=prog(g,GV,opt.weak?'\n#define LITE\n'+GF:GF),cloud=prog(g,QV,CF),lay=prog(g,QV,XF),line=prog(g,LV,LF),point=prog(g,PV,PF),plant=null;
    var box=[X0,Z0,W,H];
    function tex(w,h,int,fmt,type,data,o){o=o||{};var t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,int,w,h,0,fmt,type,data);var wr=o.wrap?g.REPEAT:g.CLAMP_TO_EDGE;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,wr);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,wr);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,o.near?g.NEAREST:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,o.near?g.NEAREST:o.mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);if(o.mip){g.generateMipmap(g.TEXTURE_2D);var x=!opt.weak&&g.getExtension('EXT_texture_filter_anisotropic');if(x)g.texParameterf(g.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,g.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));}return t;}

    /* height of the ground, in kilometres as drawn, at x,z */
    this.at=function(x,z){if(!S.h)return 0;var w=S.hs[0],h=S.hs[1],u=clamp((x-X0)/W*w-.5,0,w-1.001),v=clamp((z-Z0)/H*h-.5,0,h-1.001),i=u|0,j=v|0,a=u-i,b=v-j,q=S.h,k=j*w+i;return ((q[k]*(1-a)+q[k+1]*a)*(1-b)+(q[k+w]*(1-a)+q[k+w+1]*a)*b);};

    /* the same, smoothed: where feet stand */
    this.foot=function(x,z){var w=S.hs[0],h=S.hs[1],u=(x-X0)/W*w-.5,v=(z-Z0)/H*h-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,s=0;function B(t){return [(1-t)*(1-t)*(1-t)/6,(3*t*t*t-6*t*t+4)/6,(-3*t*t*t+3*t*t+3*t+1)/6,t*t*t/6];}var p=B(a),q=B(b);for(var m=0;m<4;m++)for(var n=0;n<4;n++)s+=p[n]*q[m]*S.h[clamp(j+m-1,0,h-1)*w+clamp(i+n-1,0,w-1)];return s;};
    /* L: [x, y, z, width, height, kind, tone, turned] in kilometres, furthest first */
    this.plants=function(L,atlas){if(!plant){plant=prog(g,SV,SF);S.pv=g.createVertexArray();g.bindVertexArray(S.pv);buf(new Float32Array([0,0,1,0,0,1,1,1]),0,2);S.pb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,S.pb);[1,2].forEach(function(l,i){g.enableVertexAttribArray(l);g.vertexAttribPointer(l,4,g.FLOAT,false,32,i*16);g.vertexAttribDivisor(l,1);});g.bindVertexArray(null);
        S.pt=g.createTexture();g.bindTexture(g.TEXTURE_2D,S.pt);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,atlas);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);}
      var A=new Float32Array(L.length*8);L.forEach(function(q,i){A.set([q[0],q[1],q[2],q[3],q[4],q[5],q[6],q[7]?1:0],i*8);});g.bindBuffer(g.ARRAY_BUFFER,S.pb);g.bufferData(g.ARRAY_BUFFER,A,g.STATIC_DRAW);S.pn=L.length;};

    function unpack(img){
      var w=img.width,h=img.height,c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});x.drawImage(img,0,0);
      var d=x.getImageData(0,0,w,h).data,q=new Int32Array(w*h),i,j,k;
      for(j=0;j<h;j++)for(i=0;i<w;i++){k=j*w+i;var z=d[k*4]|(d[k*4+1]<<8),r=k===0?z:(z&1?-(z+1)/2:z/2),p=k===0?0:j===0?q[k-1]:i===0?q[k-w]:q[k-w]+q[k-1]-q[k-w-1];q[k]=p+r;}
      var f=new Float32Array(w*h);for(k=0;k<f.length;k++)f[k]=q[k]/KM*E;return {w:w,h:h,f:f};
    }
    function blur(f,w,h,r){var t=new Float32Array(f.length),o=new Float32Array(f.length),i,j,s,n=2*r+1;for(j=0;j<h;j++){s=0;for(i=-r;i<=r;i++)s+=f[j*w+clamp(i,0,w-1)];for(i=0;i<w;i++){t[j*w+i]=s/n;s+=f[j*w+Math.min(w-1,i+r+1)]-f[j*w+Math.max(0,i-r)];}}for(i=0;i<w;i++){s=0;for(j=-r;j<=r;j++)s+=t[clamp(j,0,h-1)*w+i];for(j=0;j<h;j++){o[j*w+i]=s/n;s+=t[Math.min(h-1,j+r+1)*w+i]-t[Math.max(0,j-r)*w+i];}}return o;}

    function build(img){
      var o=unpack(img),w=o.w,h=o.h,f=o.f;S.h=f;S.hs=[w,h];
      S.ht=tex(w,h,g.R16F,g.RED,g.FLOAT,f);
      var b1=blur(f,w,h,Math.round(w/360)),b2=blur(f,w,h,Math.round(w/70)),n=new Uint8Array(w*h*4),sx=2*W/w,sz=2*H/h,i,j,k;
      for(j=0;j<h;j++)for(i=0;i<w;i++){k=j*w+i;var l=f[j*w+Math.max(0,i-1)],r=f[j*w+Math.min(w-1,i+1)],u=f[Math.max(0,j-1)*w+i],d=f[Math.min(h-1,j+1)*w+i],nx=(l-r)/sx,nz=(u-d)/sz,q=1/Math.sqrt(nx*nx+nz*nz+1),c=clamp((f[k]-b1[k])*9+(f[k]-b2[k])*1.5,-1,1);n[k*4]=(nx*q*.5+.5)*255;n[k*4+1]=(nz*q*.5+.5)*255;n[k*4+2]=(c*.5+.5)*255;n[k*4+3]=255;}
      S.nm=tex(w,h,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,n,{mip:true});
      /* a small copy for the shadows */
      var m=S.sw=opt.weak?136:272,p=S.shh=opt.weak?120:240,L=S.low=new Float32Array(m*p);for(j=0;j<p;j++)for(i=0;i<m;i++)L[j*m+i]=self.at(X0+(i+.5)/m*W,Z0+(j+.5)/p*H);
      S.sdata=new Uint8Array(m*p).fill(255);S.sd=tex(m,p,g.R8,g.RED,g.UNSIGNED_BYTE,S.sdata);
      /* noise that repeats without a seam */
      var N=256,z=new Float32Array(N*N),seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
      [4,8,16,32,64].forEach(function(cells,oct){var gr=[];for(var q=0;q<cells*cells;q++)gr.push(rnd());for(var y=0;y<N;y++)for(var x=0;x<N;x++){var u=x/N*cells,v=y/N*cells,a=u|0,b=v|0,s=u-a,t=v-b;s=s*s*(3-2*s);t=t*t*(3-2*t);var A=gr[b*cells+a],B=gr[b*cells+(a+1)%cells],C=gr[((b+1)%cells)*cells+a],D=gr[((b+1)%cells)*cells+(a+1)%cells];z[y*N+x]+=mix(mix(A,B,s),mix(C,D,s),t)*Math.pow(.5,oct+1);}});
      var zb=new Uint8Array(N*N),lo=9,hi=-9;z.forEach(function(v){lo=Math.min(lo,v);hi=Math.max(hi,v);});for(k=0;k<zb.length;k++)zb[k]=(z[k]-lo)/(hi-lo)*255;
      S.nz=tex(N,N,g.R8,g.RED,g.UNSIGNED_BYTE,zb,{wrap:true,mip:true});
      /* the net laid over the ground: fine at the summit, looser at the edges */
      var nx=opt.weak?200:opt.small?300:470,nz2=opt.weak?176:opt.small?264:414,v=new Float32Array(nx*nz2*2),cx=-X0/W,cz=-Z0/H;S.net=[cx,cz,.42,2];
      for(j=0;j<nz2;j++)for(i=0;i<nx;i++){v[(j*nx+i)*2]=i/(nx-1);v[(j*nx+i)*2+1]=j/(nz2-1);}
      var ix=new Uint32Array((nx-1)*(nz2-1)*6),c2=0;for(j=0;j<nz2-1;j++)for(i=0;i<nx-1;i++){var a=j*nx+i;ix[c2++]=a;ix[c2++]=a+nx;ix[c2++]=a+1;ix[c2++]=a+1;ix[c2++]=a+nx;ix[c2++]=a+nx+1;}
      S.vao=g.createVertexArray();g.bindVertexArray(S.vao);buf(v,0,2);var eb=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,eb);g.bufferData(g.ELEMENT_ARRAY_BUFFER,ix,g.STATIC_DRAW);S.count=ix.length;
      S.quad=g.createVertexArray();g.bindVertexArray(S.quad);buf(new Float32Array([0,0,1,0,0,1,1,1]),0,2);
      S.dots=g.createVertexArray();g.bindVertexArray(S.dots);S.dotBuf=buf(new Float32Array(4),0,4);g.bindVertexArray(null);
    }
    function buf(data,loc,n){var b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,n,g.FLOAT,false,0,0);return b;}

    /* one climb: its points in the air just above the ground, and how far along each one is */
    this.line=function(key,d){
      var x=0,z=0,P=[],i;for(i=0;i<d.line.length;i+=2){x+=d.line[i];z+=d.line[i+1];P.push([x*5/KM,z*5/KM]);}
      var pts=[],s=0,mark=[];for(i=0;i<P.length;i++){if(i){var a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/.09));for(var q=1;q<=n;q++){var u=a[0]+(b[0]-a[0])*q/n,v=a[1]+(b[1]-a[1])*q/n;s+=l/n;pts.push([u,self.at(u,v),v,s]);}}else pts.push([P[0][0],self.at(P[0][0],P[0][1]),P[0][1],0]);mark.push(s);}
      var A=new Float32Array(pts.length*6),B=new Float32Array(pts.length*6),C=new Float32Array(pts.length*4);
      for(i=0;i<pts.length;i++){var p=pts[i],r=pts[Math.min(i+1,pts.length-1)],e=pts[Math.max(0,i-1)];if(i===pts.length-1)r=[2*p[0]-e[0],2*p[1]-e[1],2*p[2]-e[2]];for(var k=0;k<2;k++){var o=i*2+k;A.set([p[0],p[1]+.03,p[2]],o*3);B.set([r[0],r[1]+.03,r[2]],o*3);C.set([k?1:-1,p[3]],o*2);}}
      var vao=g.createVertexArray();g.bindVertexArray(vao);buf(A,0,3);buf(B,1,3);buf(C,2,2);g.bindVertexArray(null);
      var L=S.lines[key]={vao:vao,n:pts.length*2,pts:pts,long:s,camps:d.camps.map(function(c){return mark[c];}),top:mark[d.summit]};return L;
    };
    this.on=function(L,s){var p=L.pts,a=0,b=p.length-1;s=clamp(s,0,L.long);while(b-a>1){var m=(a+b)>>1;if(p[m][3]<=s)a=m;else b=m;}var t=p[b][3]>p[a][3]?(s-p[a][3])/(p[b][3]-p[a][3]):0;return [mix(p[a][0],p[b][0],t),mix(p[a][1],p[b][1],t),mix(p[a][2],p[b][2],t)];};

    /* the shadows the mountain throws on itself */
    function shade(v){
      if(S.last&&Math.abs(S.last[0]-v[0])+Math.abs(S.last[1]-v[1])+Math.abs(S.last[2]-v[2])<(opt.weak?.05:.012))return;S.last=v;
      var m=S.sw,p=S.shh,L=S.low,o=S.sdata,cell=W/m,l=Math.hypot(v[0],v[2])||1e-4,dx=v[0]/l,dz=v[2]/l,t=v[1]/l,i,j,k,x,z,y,s;
      if(v[1]<=.002)o.fill(0);else if(t>2.4)o.fill(255);else{var max=Math.min(64,Math.ceil(5/t/cell)+1);for(j=0;j<p;j++)for(i=0;i<m;i++){y=L[j*m+i];var worst=1;x=i;z=j;var st=1,dd=0;for(s=0;s<30&&dd<max;s++){dd+=st;x=i+dx*dd;z=j+dz*dd;if(x<0||z<0||x>=m-1||z>=p-1)break;var c=(L[(z|0)*m+(x|0)]-y-dd*cell*t)/(dd*cell);k=1-c*22-.55;if(k<worst)worst=k;if(worst<=0)break;if(s>9)st*=1.18;}o[j*m+i]=worst<=0?0:worst*255;}}
      g.bindTexture(g.TEXTURE_2D,S.sd);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texSubImage2D(g.TEXTURE_2D,0,0,0,m,p,g.RED,g.UNSIGNED_BYTE,o);
    }

    function set(P,F){g.useProgram(P.p);var u=P.u;if(u.M)g.uniformMatrix4fv(u.M,false,F.M);if(u.eye)g.uniform3fv(u.eye,F.eye);if(u.sun)g.uniform3fv(u.sun,F.sd);if(u.sunC)g.uniform3fv(u.sunC,F.sc);if(u.sky)g.uniform3fv(u.sky,F.amb);if(u.fog)g.uniform3fv(u.fog,F.fog);if(u.night)g.uniform1f(u.night,F.night);if(u.haze)g.uniform1f(u.haze,F.haze);if(u.box)g.uniform4fv(u.box,box);if(u.hs)g.uniform2fv(u.hs,S.hs);if(u.rise)g.uniform1f(u.rise,F.rise);}
    function bind(P,name,t,i){if(!P.u[name])return;g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(P.u[name],i);}

    /* F: eye, to, fov, sun {h,az}, cloud, haze, rise, lines [{key,on,off,upto,wide}], dots [[x,y,z,big]], glow, lamp */
    this.draw=function(F){
      var w=canvas.width,h=canvas.height,li=light(F.sun.h),lh=F.sun.h,la=F.sun.az,mo=F.moon||{h:38,az:205,lit:1},ml=mo.lit*mo.lit*step(-2,10,mo.h);if(lh<-1){la=mo.h>1?mo.az:205;lh=mo.h>1?mo.h:50;}         /* after dark, the moon: as high and as full as it is that night */
      var sd=[Math.sin(la*R)*Math.cos(lh*R),Math.sin(lh*R),-Math.cos(la*R)*Math.cos(lh*R)],sc=li.sun.slice(),dark=step(-1,-7,F.sun.h);
      if(F.sun.h<-1)sc=[mix(.014,.50,ml)*dark,mix(.018,.62,ml)*dark,mix(.026,.80,ml)*dark];if(dark>0){var dim=mix(1,mix(.50,1.35,ml),dark);li.amb=li.amb.map(function(v){return v*dim;});['top','mid','low'].forEach(function(k){li[k]=li[k].map(function(v){return v*mix(1,mix(.66,1.6,ml),dark);});});}shade(sd);
      var asp=w/h,fv=F.fov*R,near=.15,far=140,f=1/Math.tan(fv/2),pr=new Float32Array([f/asp,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0]);
      if(F.shift){pr[8]=-F.shift[0];pr[9]=-F.shift[1];}
      var V=F.real?mul(look([F.eye[0],F.eye[1]/E,F.eye[2]],[F.to[0],F.to[1]/E,F.to[2]]),new Float32Array([1,0,0,0,0,1/E,0,0,0,0,1,0,0,0,0,1])):look(F.eye,F.to),M=F.M=mul(pr,V);self.inv=inverse(M);F.sd=sd;F.sc=sc;F.amb=li.amb;F.night=li.night;
      F.fog=li.low.map(function(c,i){return Math.pow(mix(c,li.mid[i],.42)/255,2.2);});self.light=li;self.M=M;
      g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.depthMask(true);g.disable(g.BLEND);g.enable(g.CULL_FACE);g.cullFace(g.BACK);
      set(ground,F);bind(ground,'ht',S.ht,0);bind(ground,'nm',S.nm,1);bind(ground,'sd',S.sd,2);bind(ground,'nz',S.nz,3);g.uniform3fv(ground.u.lamp,F.lamp||[0,0,0]);g.uniform1f(ground.u.lampOn,F.lamp?F.lampOn:0);g.uniform1f(ground.u.foot,F.real?1:0);g.uniform4fv(ground.u.net,F.real?[(F.eye[0]-X0)/W,(F.eye[2]-Z0)/H,.045,4]:S.net);
      g.bindVertexArray(S.vao);g.drawElements(g.TRIANGLES,S.count,g.UNSIGNED_INT,0);g.disable(g.CULL_FACE);
      g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);
      if(F.lines&&F.lines.length){set(line,F);g.uniform2f(line.u.px,w/2,h/2);F.lines.forEach(function(q){var L=S.lines[q.key];if(!L)return;g.bindVertexArray(L.vao);g.uniform1f(line.u.upto,q.upto==null?1e9:q.upto);g.uniform1f(line.u.wide,(q.wide||1.6)*F.dpr);
        g.depthFunc(g.GREATER);var a=q.on.slice(),b=(q.off||q.on).slice();a[3]*=.16;b[3]*=.16;g.uniform4fv(line.u.on,a);g.uniform4fv(line.u.off,b);g.drawArrays(g.TRIANGLE_STRIP,0,L.n);
        g.depthFunc(g.LEQUAL);g.uniform4fv(line.u.on,q.on);g.uniform4fv(line.u.off,q.off||q.on);g.drawArrays(g.TRIANGLE_STRIP,0,L.n);});}
      if(F.real&&S.pn){set(plant,F);bind(plant,'im',S.pt,5);g.uniform1f(plant.u.flat1,1/E);g.uniform3fv(plant.u.lamp,F.lamp||[0,0,0]);g.uniform1f(plant.u.lampOn,F.lampOn||0);g.bindVertexArray(S.pv);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,S.pn);}
      if(F.cloud>.02){
        var cs=opt.cloud||.5,cw=Math.max(2,Math.round(w*cs/F.dpr)),ch=Math.max(2,Math.round(h*cs/F.dpr));
        if(!S.fb||S.cw!==cw||S.ch!==ch){if(S.ct)g.deleteTexture(S.ct);S.ct=tex(cw,ch,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,null);S.fb=S.fb||g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,S.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,S.ct,0);S.cw=cw;S.ch=ch;}
        g.bindFramebuffer(g.FRAMEBUFFER,S.fb);g.viewport(0,0,cw,ch);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);set(cloud,F);bind(cloud,'ht',S.ht,0);bind(cloud,'nz',S.nz,3);
        g.uniformMatrix4fv(cloud.u.inv,false,inverse(M));g.uniform1f(cloud.u.amt,F.cloud);g.uniform1f(cloud.u.tm,F.t||0);g.uniform1f(cloud.u.y0,(F.deck||2.2)*E);g.uniform1f(cloud.u.thick,1.15);g.uniform1f(cloud.u.seed,0);g.uniform1f(cloud.u.real,F.real?1:0);g.uniform1i(cloud.u.steps,opt.steps||44);
        g.bindVertexArray(S.quad);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.enable(g.BLEND);
        set(lay,F);bind(lay,'im',S.ct,4);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.enable(g.DEPTH_TEST);}
      if(F.dots&&F.dots.length){set(point,F);g.uniform1f(point.u.dpr,F.dpr);g.uniform1f(point.u.size,F.dotSize||26);g.uniform1f(point.u.glow,F.glow||0);g.uniform3fv(point.u.ink,F.dotColor||[1,.97,.88]);g.bindVertexArray(S.dots);g.bindBuffer(g.ARRAY_BUFFER,S.dotBuf);var A=new Float32Array(F.dots.length*4);F.dots.forEach(function(d,i){A.set([d[0],d[1]+.03,d[2],d[3]||1],i*4);});g.bufferData(g.ARRAY_BUFFER,A,g.DYNAMIC_DRAW);g.drawArrays(g.POINTS,0,F.dots.length);}
      g.bindVertexArray(null);g.depthMask(true);
      return li;
    };
    /* where a point of the ground falls on the screen, 0 to 1; false when it is behind us or behind the mountain */
    this.where=function(p,eye){var M=self.M,x=M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],y=M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],w=M[3]*p[0]+M[7]*p[1]+M[11]*p[2]+M[15];if(w<=0)return false;var hid=false;for(var i=1;i<26;i++){var t=i/26,a=mix(p[0],eye[0],t),b=mix(p[1]+.08,eye[1],t),c=mix(p[2],eye[2],t);if(self.at(a,c)>b){hid=true;break;}}return {x:x/w*.5+.5,y:.5-y/w*.5,hid:hid};};
    this.load=function(url){return new Promise(function(ok,no){var im=new Image();im.onload=function(){try{build(im);ok();}catch(e){no(e);}};im.onerror=function(){no(new Error('ground'));};im.decoding='async';im.src=url;});};
    this.E=E;this.gl=g;
  }
  window.EnkGround={Ground:Ground,sunAt:sunAt,light:light,mix:mix,clamp:clamp,step:step,E:E};
})();
