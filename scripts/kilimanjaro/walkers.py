"""The people of the summit night, modelled in metres and photographed from behind: eight moments of one slow step, the guide who turns round,
somebody resting, two people holding each other at the top. No real person was used. Run: python3 walkers.py  ->  assets/kilimanjaro/walkers.webp, walkers-n.webp"""
import numpy as np,math,sys
from numba import njit,prange
from PIL import Image
OUT='../../assets/kilimanjaro/'
# a part: kind, ax,ay,az, bx,by,bz, ra,rb, material, blend.   kind 0 a limb from a to b, 1 an egg at a with radii b, 2 a soft box at a with half sizes b and corner ra, 3 a band round an egg
SKIN,COAT,LEG,BOOT,PACK,STRAP,WOOL,GLOVE,POLE,LAMP,COAT2,PACK2=range(12)
COL=np.array([(.20,.115,.075),(.235,.088,.034),(.046,.048,.046),(.060,.044,.034),(.060,.078,.060),(.20,.18,.135),(.235,.20,.15),(.050,.048,.045),(.30,.30,.29),(.9,.9,.85),(.062,.082,.076),(.150,.105,.050)],'f8')
@njit(cache=True,fastmath=True)
def h3(i,j,k):
    n=(i*374761393+j*668265263+k*1274126177)&0x7fffffff;n=((n^(n>>13))*1274126177)&0x7fffffff;return ((n^(n>>16))&0xffff)/65535.
@njit(cache=True,fastmath=True)
def noi(x,y,z):
    a=math.floor(x);b=math.floor(y);c=math.floor(z);u=x-a;v=y-b;w=z-c;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);a=int(a);b=int(b);c=int(c);s=0.
    for i in range(2):
        for j in range(2):
            for k in range(2):s+=h3(a+i,b+j,c+k)*(u if i else 1-u)*(v if j else 1-v)*(w if k else 1-w)
    return s
@njit(cache=True,fastmath=True)
def one(p,x,y,z):
    k=p[0]
    if k==0:
        ex=p[4]-p[1];ey=p[5]-p[2];ez=p[6]-p[3];qx=x-p[1];qy=y-p[2];qz=z-p[3];t=(qx*ex+qy*ey+qz*ez)/(ex*ex+ey*ey+ez*ez+1e-9);t=0. if t<0 else 1. if t>1 else t
        return math.sqrt((qx-ex*t)**2+(qy-ey*t)**2+(qz-ez*t)**2)-(p[7]*(1-t)+p[8]*t)
    if k==1:
        qx=(x-p[1])/p[4];qy=(y-p[2])/p[5];qz=(z-p[3])/p[6];l=math.sqrt(qx*qx+qy*qy+qz*qz);g=math.sqrt((qx/p[4])**2+(qy/p[5])**2+(qz/p[6])**2)+1e-9;return l*(l-1)/g
    r=p[7];qx=abs(x-p[1])-p[4]+r;qy=abs(y-p[2])-p[5]+r;qz=abs(z-p[3])-p[6]+r;a=max(qx,0.);b=max(qy,0.);c=max(qz,0.);return math.sqrt(a*a+b*b+c*c)+min(max(qx,max(qy,qz)),0.)-r
@njit(cache=True,fastmath=True)
def scene(P,x,y,z):
    """the distance, and what it is made of"""
    d=9.;m=0
    for i in range(len(P)):
        e=one(P[i],x,y,z);mt=int(P[i][9])
        if e<.08:
            if mt==1 or mt==10:e+=.0042*abs(math.sin((z+.006*math.sin(x*31.+y*9)+.03*abs(x))*50.))-.004+.011*(noi(x*17,y*17,z*30)-.5)+.005*(noi(x*55,y*55,z*80)-.5)     # down, sewn in rows
            elif mt==2:e+=.022*(noi(x*13+z*6,y*13,z*19)-.5)+.007*(noi(x*40+z*16,y*40,z*52)-.5)                                                                         # cloth that folds at the knee
            elif mt==4 or mt==11:e+=.016*(noi(x*11,y*11,z*13)-.5)+.005*(noi(x*38,y*38,z*44)-.5)
            elif mt==6:e+=.0011*math.cos(x*420.)*math.cos(z*330.)                                                                  # knitted
            elif mt==3:e+=.005*(noi(x*40,y*40,z*40)-.5)
        k=P[i][10]
        if e<d:m=mt
        if k>0:
            h=max(k-abs(d-e),0.)/k;d=min(d,e)-h*h*k*.25
        else:d=min(d,e)
    return d,m
@njit(parallel=True,cache=True,fastmath=True)
def shoot(P,COL,n,size,tilt):
    O=np.zeros((n,n,7));ct=math.cos(tilt);st=math.sin(tilt)
    for j in prange(n):
        for i in range(n):
            u=((i+.5)/n-.5)*size;v=(.985-(j+.5)/n)*size
            ox=u;oy=-3.*ct-0*v;oz=v+3.*st;dx=0.;dy=ct;dz=-st;t=1.6;hit=False;near=9.
            for q in range(150):
                d,m=scene(P,ox+dx*t,oy+dy*t,oz+dz*t);near=min(near,d)
                if d<.0009:hit=True;break
                t+=d*.72
                if t>4.8:break
            if not hit:continue
            x=ox+dx*t;y=oy+dy*t;z=oz+dz*t;e=.0016
            nx=scene(P,x+e,y,z)[0]-scene(P,x-e,y,z)[0];ny=scene(P,x,y+e,z)[0]-scene(P,x,y-e,z)[0];nz=scene(P,x,y,z+e)[0]-scene(P,x,y,z-e)[0];l=math.sqrt(nx*nx+ny*ny+nz*nz)+1e-12;nx/=l;ny/=l;nz/=l
            ao=0.;w=1.
            for q in range(1,7):
                h=.014*q*q*.55+.008;ao+=max(0.,h-scene(P,x+nx*h,y+ny*h,z+nz*h)[0])*w/h;w*=.80
            ao=max(.08,1-ao*.42)*(.78+.22*nz);c=COL[m]*(.82+.36*noi(x*60,y*60,z*60))*(.88+.24*noi(x*7,y*7,z*7))
            dust=max(0.,1-z/.42)*.55*(.5+noi(x*18,y*18,z*18)*.8) if m in(2,3) else 0.
            for k in range(3):O[j,i,k]=(c[k]*(1-dust)+(.235,.205,.180)[k]*dust)*ao
            O[j,i,3]=1;O[j,i,4]=nx;O[j,i,5]=nz;O[j,i,6]=-ny
    return O
def L(a,b,ra,rb,m,k=.03):return [0,*a,*b,ra,rb,m,k]
def G(a,r,m,k=.03):return [1,*a,*r,0,0,m,k]
def B(a,h,c,m,k=.0):return [2,*a,*h,c,0,m,k]
def leg(s,foot,hip,out=0):
    """foot: where the heel is"""
    f=np.array(foot);h=np.array(hip);d=f+[0,0,.11]-h;l=np.linalg.norm(d);a=.445;k=(h+f+[0,0,.11])/2;bend=math.sqrt(max(.0004,a*a-min(l*l/4,a*a*.998)));kn=k+np.array([s*.03+out,bend,bend*.15])
    return [L(h,kn,.110,.083,LEG,.06),L(kn+[0,-.01,-.02],f+[0,0,.20],.085,.080,LEG,.05),L(f+[0,-.005,.20],f+[0,.01,.105],.084,.074,LEG,.03),G(f+[0,-.005,.088],(.060,.080,.085),BOOT,.02),G(f+[0,.13,.055],(.062,.135,.058),BOOT,.03),B(f+[0,.07,.015],(.062,.185,.020),.012,BOOT,.006)]
def arm(s,sh,hand,out,coat):
    a=np.array(sh);b=np.array(hand);m=(a+b)/2+np.array(out);return [L(a,m,.088,.074,coat,.07),L(m,b,.073,.055,coat,.05),G(b+(b-m)*.17,(.050,.056,.064),GLOVE,.02)]
def climber(ph,coat=COAT,pack=PACK,hood=False):
    """ph 0..1, one whole step of each foot. Slow: short strides, the weight rests on the straight leg behind"""
    w=2*math.pi*ph;sway=.030*math.sin(w);P=[];H=.90+.012*math.cos(2*w)
    for s,o in((-1,0),(1,math.pi)):
        c=math.cos(w+o);up=max(0.,math.sin(w+o+math.pi))**1.3
        P+=leg(s,(s*.115+sway*.15,-.17*c+.04,.115*up),(s*.088+sway,0,H))
    P+=[G((sway,0,H+.02),(.168,.135,.15),LEG,.06),L((sway,.01,H+.10),(sway*.8,.10,H+.46),.168,.185,coat,.08),G((sway*.8,.12,H+.44),(.222,.135,.13),coat,.07)]
    hx=sway*.5;hz=H+.70;P+=[L((hx,.13,H+.50),(hx,.15,H+.62),.125,.105,coat,.06),G((hx,.165,hz),(.116,.132,.140),coat,.05),G((hx,.20,hz+.035),(.108,.118,.118),WOOL if coat==COAT2 else coat,.02),B((hx,.168,hz+.035),(.118,.135,.011),.010,STRAP,0),B((hx,.030,hz+.035),(.024,.012,.018),.008,GLOVE,0)]
    for s in(-1,1):
        q=math.cos(w+(0 if s>0 else math.pi));hand=np.array([s*.265+sway*.4,.30+.06*q,H+.10+.02*q]);P+=arm(s,(s*.195+sway*.8,.11,H+.45),hand,(s*.055,-.07,-.03),coat);tip=np.array([s*.33,.40+.12*q,.0]);P+=[L(hand+[0,.03,.05],tip,.0085,.0060,POLE,0),G(tip+[0,0,.06],(.026,.026,.006),GLOVE,0)]
    y=-.115;x=sway*.85;P+=[L((x-.03,y-.03,H+.13),(x-.02,y+.01,H+.50),.120,.095,pack,.03),L((x+.04,y-.03,H+.13),(x+.03,y+.01,H+.50),.120,.095,pack,.05),G((x,y-.07,H+.19),(.115,.075,.115),pack,.03),G((x,y+.015,H+.545),(.128,.095,.050),pack,.02)]
    P+=[B((x+s*.066,y-.015,H+.37),(.008,.128,.190),.006,STRAP,.006) for s in(-1,1)]+[L((x+.150,y+.05,H+.10),(x+.145,y+.05,H+.28),.036,.034,POLE,.0)]
    return np.array(P,'f8')
def turn(P,f=-1):
    Q=P.copy();Q[:,2]*=f;k=Q[:,0]==0;Q[k,5]*=f;return Q
def guide():
    """he has stopped, turned round, and bends a little to look at you"""
    P=[];H=.90
    P+=leg(-1,(-.13,.05,0),(-.09,0,H));P+=leg(1,(.14,-.06,.0),(.09,0,H));P+=[G((0,0,H+.02),(.17,.135,.15),LEG,.06),L((0,.0,H+.10),(0,.09,H+.46),.170,.188,COAT2,.08),G((0,.10,H+.44),(.225,.14,.13),COAT2,.07)]
    z=H+.70;P+=[L((0,.12,H+.50),(0,.16,H+.58),.100,.095,STRAP,.03),G((0,.185,z),(.088,.100,.118),SKIN,.0),G((0,.125,z+.020),(.128,.120,.150),COAT2,.04),G((0,.175,z+.062),(.100,.112,.080),WOOL,.01),B((0,.19,z+.052),(.103,.113,.012),.010,STRAP,0),G((0,.315,z+.054),(.030,.020,.021),LAMP,0),G((0,.215,z-.070),(.090,.088,.062),PACK2,.03)]
    for s,h in((-1,(-.30,.24,H+.10)),(1,(.27,.36,H+.34))):P+=arm(s,(s*.21,.10,H+.47),h,(s*.085,-.02,-.10),COAT2)
    P+=[B((s*.125,.135,H+.34),(.022,.155,.17),.02,PACK2,0) for s in(-1,1)]+[B((0,-.15,H+.36),(.17,.11,.27),.08,PACK2,.02),L((-.30,.26,H+.22),(-.33,.30,0),.0085,.006,POLE,0)]
    return turn(np.array(P,'f8'))
def rest():
    """sitting on a stone, elbows on knees"""
    P=[B((0,.05,.17),(.34,.24,.20),.14,BOOT,.05),G((0,-.02,.46),(.19,.16,.13),LEG,.06),L((0,.0,.50),(0,.20,.86),.165,.18,COAT2,.08),G((0,.22,.86),(.215,.135,.125),COAT2,.07),L((0,.24,.92),(0,.33,1.0),.13,.12,COAT2,.06),G((0,.37,1.00),(.118,.130,.130),COAT2,.05),B((0,.37,1.045),(.120,.134,.011),.010,STRAP,0)]
    for s in(-1,1):P+=[L((s*.10,.0,.44),(s*.17,.42,.50),.095,.07,LEG,.05),L((s*.17,.42,.50),(s*.16,.40,.12),.068,.06,LEG,.04),G((s*.16,.46,.05),(.055,.13,.055),BOOT,.03)]+arm(s,(s*.20,.20,.84),(s*.10,.48,.70),(s*.10,-.02,-.10),COAT2)
    P+=[L((-.43,-.02,.13),(-.40,.02,.40),.135,.10,PACK2,.03),G((-.41,.0,.44),(.12,.10,.05),PACK2,.03),L((.36,-.12,.0),(.30,.16,1.10),.0085,.0085,POLE,0)]
    return np.array(P,'f8')
def two():
    """at the top: two people, seen from behind, one arm round the other"""
    P=[]
    for x,c,h,t in((-.235,COAT,.90,.03),(.225,COAT2,.84,-.055)):
        for s in(-1,1):P+=leg(s,(x+s*.105,-.03*s,0),(x+s*.085,0,h))
        P+=[G((x,0,h+.02),(.165,.135,.15),LEG,.05),L((x,0,h+.10),(x+t*.5,.04,h+.46),.168,.185,c,.06),G((x+t*.5,.04,h+.44),(.212,.135,.13),c,.05),L((x+t*.7,.05,h+.53),(x+t,.06,h+.60),.085,.075,STRAP,.03),G((x+t*1.7,.07,h+.70),(.112,.126,.138),c if x<0 else WOOL,.04),B((x+t*1.7,.07,h+.735),(.114,.128,.011),.010,STRAP,0)]
    P+=arm(-1,(-.235+.20,-.02,1.37),(.33,-.155,1.24),(.02,-.15,-.02),COAT)+arm(1,(.225-.20,-.04,1.28),(-.30,-.165,1.05),(-.02,-.13,-.06),COAT2)+arm(-1,(-.435,.04,1.36),(-.47,.06,.93),(-.07,-.02,0),COAT)+arm(1,(.415,.04,1.28),(.45,.06,.88),(.07,-.02,0),COAT2)
    return np.array(P,'f8')
def atlas(n=512,ss=2):
    S=[climber(i/8) for i in range(8)]+[guide(),rest(),two(),climber(0,COAT2,PACK2)]+[climber(i/4,COAT2,PACK2) for i in range(4)];A=np.zeros((4*n,4*n,4));N=np.full((4*n,4*n,3),.5);N[...,2]=1
    import cv2
    for i,P in enumerate(S):
        o=shoot(P,COL,n*ss,2.1,math.radians(4));a=o[...,3];w=o[...,:3];nn=o[...,4:]
        al=cv2.resize(a,(n,n),interpolation=cv2.INTER_AREA)[...,None]
        def dn(q):
            r=cv2.resize(q*a[...,None],(n,n),interpolation=cv2.INTER_AREA);c=np.where(al>1e-3,r/np.maximum(al,1e-3),0);b=cv2.GaussianBlur(r,(0,0),5);bw=cv2.GaussianBlur(al,(0,0),5)[...,None];return np.where(al>.02,c,np.where(bw>1e-3,b/np.maximum(bw,1e-3),0))
        y,x=(i//4)*n,(i%4)*n;A[y:y+n,x:x+n,:3]=dn(w);A[y:y+n,x:x+n,3:]=al;N[y:y+n,x:x+n]=dn(nn)*.5+.5;print(i,round(float(al.mean()),3),flush=True)
    im=np.dstack([np.clip(A[...,:3]*1.35,0,1)**(1/2.2),A[...,3]]);im=(im*255+.5).astype('u1');Image.fromarray(im).save(OUT+'walkers.webp',quality=84,method=6,alpha_quality=86)
    Image.fromarray((np.clip(N,0,1)*255+.5).astype('u1')).resize((2*n,2*n),Image.BOX).save(OUT+'walkers-n.webp',quality=86,method=6,use_sharp_yuv=True)
if __name__=='__main__':atlas()
