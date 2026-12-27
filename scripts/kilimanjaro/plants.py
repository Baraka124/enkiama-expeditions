"""The things that stand at the camps, modelled at their real size in metres and photographed from the front: colour, light in the hollows, and which way each surface faces."""
import bpy,numpy as np,math,sys,os
from mathutils import noise,Vector
OUT='./spr/';os.makedirs(OUT,exist_ok=True);R=np.random.default_rng
class M:
    def __init__(s,seed):s.v=[];s.f=[];s.c=[];s.n=0;s.r=R(seed)
    def add(s,v,f,c):
        v=np.asarray(v,'f4');c=np.asarray(c,'f4');c=np.broadcast_to(c,(len(v),3));s.v.append(v);s.f+= [tuple(int(i)+s.n for i in q) for q in f];s.c.append(c);s.n+=len(v)
    def tube(s,P,rad,col,seg=9,rough=.12,moss=None):
        P=np.asarray(P,'f8');n=len(P);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9;V=[];C=[]
        a=np.linspace(0,2*np.pi,seg,endpoint=False)
        for i in range(n):
            u=np.cross(T[i],[0,.3,1.]) if abs(T[i][2])<.95 else np.cross(T[i],[1,.2,0]);u/=np.linalg.norm(u)+1e-9;w=np.cross(T[i],u);k=1+rough*(s.r.random(seg)-.5)*2;ring=P[i]+(np.cos(a)*rad[i]*k)[:,None]*u+(np.sin(a)*rad[i]*k)[:,None]*w;V.append(ring)
            c=np.array(col)*(0.75+.5*s.r.random((seg,1)))
            if moss is not None:
                up=np.clip((ring-P[i])[:,2]/max(rad[i],1e-4),-.3,1)[:,None]*.5+.4;c=c*(1-up)+np.array(moss)*(.7+.6*s.r.random((seg,1)))*up
            C.append(c)
        F=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(n-1) for j in range(seg)];s.add(np.concatenate(V),F,np.concatenate(C))
    def leaves(s,p,d,up,L,W,col,bend=.0,seg=1,tip=None):
        """many leaves at once. p,d,up: n x 3; L,W: n; col: n x 3. bend: how far the tip falls"""
        p=np.asarray(p,'f8');n=len(p);d=d/(np.linalg.norm(d,axis=1)[:,None]+1e-9);sd=np.cross(d,up);sd/=np.linalg.norm(sd,axis=1)[:,None]+1e-9;L=np.broadcast_to(L,n);W=np.broadcast_to(W,n);col=np.broadcast_to(col,(n,3))
        t=np.linspace(0,1,seg+2);V=[];C=[]
        for i,q in enumerate(t):
            w=(np.sin(np.pi*(q*.86+.10))**.8 if 0<i<len(t)-1 else (.35 if i==0 else .0))*W/2;c=p+d*(L*q)[:,None]-np.array([0,0,1.])*(np.broadcast_to(bend,n)*L*q*q)[:,None]
            V+= [c+sd*w[:,None],c-sd*w[:,None]];cc=col*(.78+.34*q);cc=cc if tip is None else cc*(1-q**3)+np.array(tip)*q**3;C+=[cc,cc]
        m=len(t);V=np.stack(V,1).reshape(-1,3);C=np.stack(C,1).reshape(-1,3);F=[(k*2*m+2*i,k*2*m+2*i+1,k*2*m+2*i+3,k*2*m+2*i+2) for k in range(n) for i in range(m-1)];s.add(V,F,C)
def rnd3(r,n):
    v=r.normal(size=(n,3));return v/np.linalg.norm(v,axis=1)[:,None]
BARK=(.10,.082,.062);MOSS=(.105,.118,.045)
def tree(seed,H=15,spread=.9,clear=.42,trunks=1,leaf=(.085,.135,.04),beard=.5,crook=.35):
    m=M(seed);r=m.r;tips=[]
    def grow(p,d,L,rad,dep):
        n=7;P=[p];D=d
        for i in range(n):
            D=D+r.normal(size=3)*crook*(.10+.10*(dep>0))+np.array([0,0,.05]);D/=np.linalg.norm(D);P.append(P[-1]+D*L/n)
        P=np.array(P);m.tube(P,np.linspace(rad,rad*.62,n+1),BARK,seg=10 if dep<2 else 6,rough=.16,moss=MOSS)
        if dep>=2:
            for q in P[2::2]:tips.append((q,L))
        if dep>=5 or rad<.012:tips.append((P[-1],L));return
        k=2+(r.random()<.55)
        for j in range(k):
            a=r.random()*6.28;s=(.55+.5*r.random())*spread;nd=D+np.array([math.cos(a)*s,math.sin(a)*s,.05-.1*r.random()]);grow(P[-1],nd/np.linalg.norm(nd),L*(.62+.22*r.random()),rad*(.55+.12*r.random()),dep+1)
        if dep<3 and r.random()<.8:
            a=r.random()*6.28;nd=np.array([math.cos(a),math.sin(a),.35]);grow(P[r.integers(3,6)],nd,L*.55,rad*.34,dep+2)
    for t in range(trunks):
        a=r.random()*6.28;grow(np.array([(t-(trunks-1)/2)*.7,r.random()*.5,-.2]),np.array([.22*math.cos(a)*(trunks>1),.2*math.sin(a),1.]),H*clear,(.30 if trunks==1 else .20)*H/15,0)
    # roots
    for a in np.arange(0,6.28,.8):
        q=np.array([[math.cos(a)*x,math.sin(a)*x,.55*math.exp(-x*3)-.05] for x in np.linspace(.12,1.1,6)]);m.tube(q,np.linspace(.16,.03,6),BARK,seg=6,moss=MOSS)
    tp=np.array([q for q,_ in tips]);n=100000//max(1,len(tp));P=np.repeat(tp,n,0);o=rnd3(r,len(P))*(r.random((len(P),1))**.6)*np.array([.85,.85,.42])*H/15;P=P+o
    keep=P[:,2]>H*clear*.55;P=P[keep];o=o[keep];z=(P[:,2]-P[:,2].min())/(np.ptp(P[:,2])+.01);c=np.array(leaf)*(.6+.75*r.random((len(P),1)))*(.75+.4*z[:,None])*np.array([1,1,1])+np.array([.05,.03,0])*(r.random((len(P),1))**5)
    d=rnd3(r,len(P))+np.array([0,0,-.15]);m.leaves(P,d,rnd3(r,len(P))*.5+np.array([0,0,1.]),.15+.11*r.random(len(P)),.085,c)
    if beard:
        k=r.integers(0,len(tp),int(len(tp)*beard));P=np.repeat(tp[k],5,0)+r.normal(size=(len(k)*5,3))*.12;m.leaves(P,np.tile([0,0,-1.],(len(P),1))+r.normal(size=(len(P),3))*.06,np.tile([0,1.,0],(len(P),1)),.35+.7*r.random(len(P)),.03,np.array([.20,.22,.13])*(.7+.5*r.random((len(P),1))),seg=1)
    return m
def rosette(m,p,size,n=84,col=(.20,.27,.105),low=-.25,axis=(0,0,1.)):
    r=m.r;i=np.arange(n);a=i*2.39996+r.random()*6;t=i/n;el=(1-t)**.8*1.45+low*t;ax=np.array(axis);d=np.stack([np.cos(a)*np.cos(el),np.sin(a)*np.cos(el),np.sin(el)],1);d+=ax*.0
    c=np.array(col)*(.75+.5*r.random((n,1)));old=np.clip((t-.72)/.28,0,1)[:,None];c=c*(1-old)+np.array([.38,.27,.10])*(.7+.5*r.random((n,1)))*old
    L=size*(.62+.42*np.sin(np.pi*np.clip(t*1.1,0,1)));m.leaves(p+d*size*.08,d,np.tile([0,0,1.],(n,1))+d*-.3,L,size*.27,c,bend=.10+.22*t,seg=5,tip=(.30,.30,.14))
def shag(m,P,rad,dens=520,col=(.095,.070,.050)):
    """the dead leaves a groundsel keeps on for warmth"""
    r=m.r;P=np.asarray(P,'f8');seg=np.linalg.norm(np.diff(P,axis=0),axis=1);n=int(dens*seg.sum()*np.mean(rad)*7);t=r.random(n)*(len(P)-1);i=t.astype(int);u=(t-i)[:,None];c=P[i]*(1-u)+P[i+1]*u;rr=np.interp(t,np.arange(len(P)),rad);a=r.random(n)*6.283;o=np.stack([np.cos(a),np.sin(a),0*a],1)
    m.leaves(c+o*(rr*.92)[:,None],o*.42+np.array([0,0,-1.])+r.normal(size=(n,3))*.16,o,.10+.12*r.random(n),.05+.03*r.random(n),np.array(col)*(.45+1.25*r.random((n,1))**1.3)+np.array([.05,.035,.02])*(r.random((n,1))**4),seg=2,bend=.0)
def groundsel(seed,H=4.2,heads=3):
    m=M(seed);r=m.r;fork=H*.42;b=[np.array([0,0,-.1]),np.array([.05,0,fork*.5]),np.array([0,0,fork])];m.tube(np.array([b[0],b[1],b[2]]),[.20,.16,.17],(.115,.09,.07),seg=14,rough=.25);shag(m,b,[.20,.17,.18],260)
    A=np.linspace(0,6.283,heads,endpoint=False)+r.random()*2 if heads>1 else [0]
    for k,a in enumerate(A):
        lean=(.40+.18*r.random()) if heads>1 else .03;h=(H-fork)*(.8+.35*r.random());e=np.array([math.cos(a)*lean*h,math.sin(a)*lean*h*.7,0]);P=[b[2],b[2]+e*.55+[0,0,h*.28],b[2]+e*.92+[0,0,h*.62],b[2]+e+[0,0,h]];w=[.13,.20,.30,.24];m.tube(P,w,(.08,.06,.045),seg=14);shag(m,P,w,560);rosette(m,P[3]+np.array([0,0,.02]),.62+.10*r.random(),n=96)
    return m
def lobelia(seed):
    m=M(seed);rosette(m,np.array([0,0,.1]),.55,n=90,col=(.17,.24,.11));r=m.r;P=[[0,0,.1],[.02,0,.8],[0,.02,1.7]];m.tube(P,[.10,.11,.04],(.16,.18,.09),seg=12);n=2600;t=r.random(n);a=r.random(n)*6.283;rr=.10+.03*np.sin(np.pi*t);o=np.stack([np.cos(a),np.sin(a),0*a],1);p=o*rr[:,None];p[:,2]=.2+t*1.55
    m.leaves(p,o+np.array([0,0,.55]),np.tile([0,0,1.],(n,1)),.09+.05*r.random(n),.05,np.array([.20,.235,.13])*(.6+.7*r.random((n,1)))+np.array([.03,.02,.10])*(r.random((n,1))**3),seg=2,bend=.2);return m
def bush(seed,H=1.5,W=1.0,col=(.115,.13,.045),n=900,plume=70,tipc=None,ll=.035,lw=.012):
    m=M(seed);r=m.r;S=[]
    for i in range(n//10):
        a=r.random()*6.283;q=r.random()**.6;e=np.array([math.cos(a)*q*W*.62,math.sin(a)*q*W*.62,H*(1.0-.72*q**2.4)*(.55+.5*r.random())]);mid=e*np.array([.70,.70,.30])+r.normal(size=3)*.05;P=np.array([[e[0]*.08,e[1]*.08,0],mid,e]);m.tube(P,[.012*H,.008*H,.003*H],(.13,.10,.08),seg=5);S.append((mid,e))
    p=[];d=[]
    for mid,e in S:
        k=n*plume//len(S)//1;t=r.random(k)**.7;ax=(e-mid);ax/=np.linalg.norm(ax);base=mid+(e-mid)*t[:,None];o=rnd3(r,k);p.append(base+o*(.05+.13*np.sin(np.pi*np.clip(t,.05,1)))[:,None]*H*.62*(r.random((k,1))**.5));d.append(ax*1.1+o*.8+[0,0,.35])
    p=np.concatenate(p);d=np.concatenate(d);z=np.clip(p[:,2]/H,0,1)[:,None];c=np.array(col)*(.5+.75*r.random((len(p),1)))*(.55+.65*z)
    if tipc is not None:k=(r.random((len(p),1))<.35*z);c=np.where(k,np.array(tipc)*(.7+.5*r.random((len(p),1))),c)
    m.leaves(p,d,rnd3(r,len(p)),ll*(1+r.random(len(p)))*H/1.2,lw*H/1.2*2,c);return m
def tussock(seed,H=.55):
    m=M(seed);r=m.r;n=1700;a=r.random(n)*6.283;q=r.random(n)**.7;d=np.stack([np.cos(a)*q*.75,np.sin(a)*q*.75,np.ones(n)],1);p=np.stack([np.cos(a)*q*.11,np.sin(a)*q*.11,0*a-.01],1);dead=r.random((n,1));c=np.where(dead<.62,np.array([.40,.31,.15]),np.array([.19,.20,.075]))*(.6+.65*r.random((n,1)));m.leaves(p,d,np.stack([-np.sin(a),np.cos(a),0*a],1)+.01,H*(.6+.6*r.random(n)),.011,c,bend=.15+.55*q,seg=4);return m
def fern(seed):
    m=M(seed);r=m.r
    for i in range(24):
        a=i*2.4+r.random()*.4;L=.75+.45*r.random();t=np.linspace(0,1,26);out=np.array([math.cos(a),math.sin(a),0]);P=out*(t*L*.85)[:,None]+np.array([0,0,1.])*(L*(1.05*t-.95*t*t*1.02))[:,None];m.tube(P[::5],np.linspace(.008,.002,len(P[::5])),(.12,.12,.04),seg=4);sd=np.array([-math.sin(a),math.cos(a),0]);g=np.gradient(P,axis=0)
        for s in(1,-1):
            w=.20*np.sin(np.pi*(t*.9+.08))+.01;m.leaves(P,sd*s+g*6,np.tile([0,0,1.],(26,1)),w,.045,np.array([.12,.20,.05])*(.7+.6*r.random((26,1))),bend=.25,seg=3)
    return m
def rock(seed,sz=(1,.8,.75),n=7,tone=.62,sharp=.62,extra=0):
    m=M(seed);r=m.r
    def one(c,s,sd,n=n):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n,radius=1);o=bpy.context.object;V=np.array([v.co[:] for v in o.data.vertices]);F=[tuple(p.vertices) for p in o.data.polygons];bpy.data.objects.remove(o,do_unlink=True);off=Vector((sd*7.1,sd*3.3,sd*1.7));D=[];K=[]
        # flat faces, as if it had broken
        N=rnd3(R(int(sd*100)+5),16);h=.62+.32*R(int(sd*10)+9).random(16);cut=np.min(np.where(V@N.T>1e-3,h/np.maximum(V@N.T,1e-3),9),axis=1);rad=np.minimum(1,cut)*sharp*1.1+(1-sharp*1.0)
        for v in V:
            p=Vector(v)+off;D.append(.16*noise.fractal(p*1.2,1,2,3)-.10*abs(noise.fractal(p*2.6,1,2,4))+.050*noise.fractal(p*7,.8,2,4)+.018*noise.fractal(p*31,.7,2,3));K.append(noise.fractal(p*2.3,1,2,3)*.45+.55*noise.fractal(p*24,.7,2,4))
        V=V*(rad+np.array(D))[:,None]*np.array(s)+np.array(c);K=np.array(K)[:,None];col=(np.array([.135,.122,.116])*(1+.8*K)+np.array([.09,.085,.06])*np.clip(K-.12,0,1)*1.6)*tone;m.add(V,F,np.clip(col,.02,1))
    one((0,0,sz[2]*.52),sz,seed)
    for i in range(extra):
        q=.16+.24*r.random();a=(r.random()-.5)*2.6;one((math.sin(a)*sz[0]*1.02,-.5-.4*r.random(),q*.5),(q*1.2,q,q*.9),seed+i+1.5,5)
    return m
def dome(seed,col=(.62,.23,.035),low=(.30,.29,.27),H=1.25,W=1.25):
    """a two-pole mountain tent under its fly"""
    m=M(seed);r=m.r;nt,nr=640,150;V=[];C=[]
    for i in range(nr+1):
        q=i/nr
        for j in range(nt):
            a=j/nt*2*np.pi;ed=1/ (abs(math.cos(a))**3.2+abs(math.sin(a))**3.2)**(1/3.2);pole=abs(math.cos(2*a))  # 0 on the diagonals, where the poles run
            sag=1-.085*pole**.8*math.sin(np.pi*min(1,q*1.02))**.8;x=math.cos(a)*ed*W*q;y=math.sin(a)*ed*W*q;z=H*(1-q**2.35)**.62*sag+.02*math.sin(a*23+q*9)*q*(1-q)*.35+.004*math.sin(a*61);V.append((x*(1+.05*(1-sag)),y,max(z,.0)))
            c=np.array(col)*(1+.10*math.sin(a*2+1))
            if z<.26*H:c=np.array(low)
            if pole<.05:c=c*.62
            if abs(z-.26*H)<.018:c=np.array([.05,.05,.05])
            dx,dz=x+.10,z
            if y<0 and (dx/.40)**2+((dz)/.86)**2<1:                                      # the door, tied half open
                c=np.array([.03,.026,.022]) if dx<.12 else np.array(col)*.72
                if abs((dx/.40)**2+(dz/.86)**2-1)<.09:c=np.array([.55,.52,.47])
            C.append(c*(.96+.08*r.random()))
    F=[(i*nt+j,(i+1)*nt+j,(i+1)*nt+(j+1)%nt,i*nt+(j+1)%nt) for i in range(nr) for j in range(nt)];m.add(V,F,np.array(C))
    for a in(.785,2.356,3.927,5.498):
        P=np.array([[math.cos(a)*W*1.139*q,math.sin(a)*W*1.139*q,H*(1-min(q,.999)**2.35)**.62+.012] for q in np.linspace(0,1,24)]);m.tube(P,[.012]*24,(.08,.08,.085),seg=6)
        e=np.array([math.cos(a)*W*2.0,math.sin(a)*W*1.6,.0]);m.tube([P[15],(P[15]+e)/2-[0,0,.02],e],[.0045]*3,(.6,.55,.40),seg=4)
    return m
def mess(seed):
    """the big tent, for eating"""
    m=M(seed);r=m.r;W,D,E,T=1.75,1.9,1.55,2.45;K=(.23,.215,.15)
    def sheet(a,b,c,d,col,sag=.05,n=26):
        a,b,c,d=map(np.array,(a,b,c,d));V=[];C=[];nv=np.cross(b-a,d-a);nv=nv/np.linalg.norm(nv)
        for i in range(n+1):
            for j in range(n+1):
                u,v=i/n,j/n;p=a*(1-u)*(1-v)+b*u*(1-v)+c*u*v+d*(1-u)*v;V.append(p-nv*sag*math.sin(np.pi*u)*math.sin(np.pi*v)+nv*.014*math.sin(u*31+v*5)*(1-v));C.append(np.array(col)*(.92+.14*noise.noise(Vector(p*3))+.05*r.random()))
        m.add(V,[(i*(n+1)+j,(i+1)*(n+1)+j,(i+1)*(n+1)+j+1,i*(n+1)+j+1) for i in range(n) for j in range(n)],np.array(C))
    y=-D;sheet((-W,y,0),(-.28,y-.02,0),(-.10,y,E+.55),(-W,y,E),K,.03);sheet((.30,y-.10,0),(W,y,0),(W,y,E),(.10,y,E+.55),K,.03);sheet((-W,y,E),(-.10,y,E+.55),(.10,y,E+.55),(0,y,T),K,0,8);sheet((0,y,T),(.10,y,E+.55),(W,y,E),(W,y,E),K,0,8);sheet((-W,y,E),(0,y,T),(0,y,T),(-.1,y,E+.5),K,0,8)
    sheet((-.4,y+.6,0),(.4,y+.6,0),(.4,y+.6,2.1),(-.4,y+.6,2.1),(.035,.028,.02),0,4);O=(.40,.36,.27)
    sheet((-W-.22,y-.22,E-.08),(-W-.22,D,E-.08),(0,D,T+.05),(0,y-.22,T+.05),O,.07);sheet((0,y-.22,T+.05),(0,D,T+.05),(W+.22,D,E-.08),(W+.22,y-.22,E-.08),O,.07);sheet((W,y,0),(W,D,0),(W,D,E),(W,y,E),K,.05);sheet((-W,D,0),(-W,y,0),(-W,y,E),(-W,D,E),K,.05)
    for s in(-1,1):m.tube([[s*(W+.2),y-.2,E-.1],[s*(W+.7),y-.7,0]],[.008,.008],(.6,.5,.2),seg=4)
    return m
K=[('treeA',lambda:tree(3,15.5,.95,.36),21),('treeB',lambda:tree(11,12.5,1.05,.36,trunks=2,beard=.8),17.5),('heather',lambda:bush(5,2.0,1.45,(.125,.135,.045),2600,70,(.24,.21,.08),.022,.0042),2.5),('groundsel3',lambda:groundsel(7,4.3,4),5.2),
 ('rosette',lambda:(lambda m:(rosette(m,np.array([0,0,.12]),.78,n=120),shag(m,[[0,0,-.1],[0,0,.2]],[.16,.18],700),m)[-1])(M(21)),1.75),('rockA',lambda:rock(4,(1,.85,.78)),2.4),('tent',lambda:dome(2),3.5),('tussock',lambda:tussock(9),.95),
 ('rockB',lambda:rock(9,(1.05,.8,.58),tone=.55,sharp=.7,extra=5),2.9),('rockC',lambda:rock(15,(.75,.7,1.0),tone=.72,sharp=.55,extra=3),2.3),('silver',lambda:bush(8,.8,.95,(.27,.28,.22),2200,60,(.58,.56,.48),.022,.008),1.35),('groundsel1',lambda:groundsel(31,3.2,1),4.3),
 ('treeC',lambda:tree(29,9.5,1.25,.30,trunks=3,beard=.8,leaf=(.10,.14,.045),crook=.7),11.5),('fern',lambda:fern(3),2.0),('mess',lambda:mess(3),5.2),('lobelia',lambda:lobelia(6),2.05)]
def shoot(name,m,size,px=640):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;me=bpy.data.meshes.new(name);v=np.concatenate(m.v);c=np.concatenate(m.c);me.from_pydata(v.tolist(),[],[tuple(dict.fromkeys(f)) for f in m.f if len(set(f))>2]);at=me.color_attributes.new('c','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.c_[np.clip(c,0,1),np.ones(len(c))].astype('f4').ravel());ob=bpy.data.objects.new(name,me);sc.collection.objects.link(ob)
    for p in me.polygons:p.use_smooth=name[:4] in('rock','tent','mess')
    mt=bpy.data.materials.new('m');mt.use_nodes=True;nt=mt.node_tree;b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED');a=nt.nodes.new('ShaderNodeVertexColor');a.layer_name='c';nt.links.new(a.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=1;me.materials.append(mt)
    gp=bpy.data.meshes.new('g');gp.from_pydata([(-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0)],[],[(0,1,2,3)]);g=bpy.data.objects.new('g',gp);sc.collection.objects.link(g);g.is_shadow_catcher=False;g.visible_camera=False;gm=bpy.data.materials.new('gm');gm.use_nodes=True;gp.materials.append(gm);next(n for n in gm.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value=(.10,.09,.08,1)
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=size;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);e=math.radians(5);co.location=(0,-60*math.cos(e),size*.485+60*math.sin(e));co.rotation_euler=(math.pi/2-e,0,0);sc.camera=co;cam.clip_end=200
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;next(n for n in w.node_tree.nodes if n.type=='BACKGROUND').inputs[0].default_value=(1,1,1,1)
    sc.render.engine='CYCLES';sc.cycles.samples=48;sc.cycles.use_denoising=False;sc.cycles.max_bounces=3;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=px;sc.view_settings.view_transform='Raw';sc.render.image_settings.file_format='OPEN_EXR';sc.render.image_settings.color_depth='16';sc.render.image_settings.color_mode='RGBA'
    sc.render.filepath=OUT+name+'_c';bpy.ops.render.render(write_still=True)
    # which way it faces, as a colour that gives off its own light
    n=nt.nodes;l=nt.links;ge=n.new('ShaderNodeNewGeometry');vt=n.new('ShaderNodeVectorTransform');vt.vector_type='NORMAL';vt.convert_from='WORLD';vt.convert_to='CAMERA';ma=n.new('ShaderNodeVectorMath');ma.operation='MULTIPLY_ADD';ma.inputs[1].default_value=(.5,.5,-.5);ma.inputs[2].default_value=(.5,.5,.5);em=n.new('ShaderNodeEmission');l.new(ge.outputs['Normal'],vt.inputs[0]);l.new(vt.outputs[0],ma.inputs[0]);l.new(ma.outputs[0],em.inputs[0]);l.new(em.outputs[0],next(x for x in n if x.type=='OUTPUT_MATERIAL').inputs[0]);w.node_tree.nodes;next(x for x in w.node_tree.nodes if x.type=='BACKGROUND').inputs[1].default_value=0;sc.cycles.samples=24;sc.cycles.max_bounces=0
    sc.render.filepath=OUT+name+'_n';bpy.ops.render.render(write_still=True);print('SHOT',name,len(v),flush=True)
if __name__=='__main__':
    want=sys.argv[1:]
    for n,f,s in K:
        if not want or n in want:shoot(n,f(),s)
