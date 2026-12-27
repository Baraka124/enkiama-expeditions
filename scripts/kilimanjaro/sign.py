import re,sys
src=open('plants.py').read().split("K=[('treeA'")[0]+"def shoot("+open('plants.py').read().split("def shoot(")[1].split("if __name__")[0]
exec(src)
def sign():
    m=M(5);r=m.r
    def plank(x0,x1,z0,z1,y,tilt,th=.045,tone=1.):
        nx,nz=150,26;V=[];C=[];F=[]
        for i in range(nx+1):
            for j in range(nz+1):
                u,v=i/nx,j/nz;x=x0+(x1-x0)*u;z=z0+(z1-z0)*v;ed=min(u,1-u)*(x1-x0);q=noise.fractal(Vector((x*2.2,z*46+y*9,z0*31)),1,2,4);k=noise.fractal(Vector((x*5,z*9,z0*7)),1,2,3)
                e=.012*noise.noise(Vector((x*9,z0*13+v*2,3)));zz=z+(e if j in(0,nz) else 0)+tilt*(x-(x0+x1)/2);xx=x+(.018*noise.noise(Vector((z*60,x0*5,1))) if i in(0,nx) else 0);d=.004*q
                V.append((xx,y-th+d-(.008*(1-min(1,min(v,1-v)*14))*-1),zz));C.append(np.clip(np.array([.21,.135,.078])*tone*(1+.75*q+.35*k),.015,1)*(1 if min(v,1-v)>.05 else .7))
        n=nz+1;F=[(i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1) for i in range(nx) for j in range(nz)];m.add(V,F,np.array(C))
        for a,b,c,d in(((x0,z1),(x1,z1),y-th,y),((x0,z0),(x1,z0),y-th,y)):m.add([(a[0],c,a[1]+tilt*(a[0]-(x0+x1)/2)),(b[0],c,b[1]+tilt*(b[0]-(x0+x1)/2)),(b[0],d,b[1]+tilt*(b[0]-(x0+x1)/2)),(a[0],d,a[1]+tilt*(a[0]-(x0+x1)/2))],[(0,1,2,3)],np.array([.16,.10,.06])*tone)
        for sx in(x0+.17,x1-.17):
            for sz in(z0+.05,z1-.05):
                a=np.linspace(0,6.28,9)[:-1];zz=sz+tilt*(sx-(x0+x1)/2);m.add([(sx+.011*math.cos(q),y-th-.008,zz+.011*math.sin(q)) for q in a],[tuple(range(8))],(.07,.06,.055))
    for x,h in((-.83,2.06),(.85,2.12)):m.tube([[x,0,-.1],[x+.012,0,h*.5],[x,0.01,h]],[.062,.057,.052],(.17,.115,.07),seg=14,rough=.07)
    plank(-1.13,1.13,1.60,1.93,-.05,.010);plank(-1.09,1.12,1.23,1.555,-.05,-.012,tone=.92);plank(-1.12,1.08,.86,1.185,-.05,.006,tone=1.06)
    for i in range(46):                                  # the stones that hold it
        s=.07+.13*r.random();c=(-.83 if i%2 else .85)+np.clip(r.normal()*.15,-.3,.3);q=rock(40+i,(s*1.3,s,s*.85),n=4,tone=.62,sharp=.6);v=np.concatenate(q.v);v[:,0]+=c;v[:,1]+=-.12+r.normal()*.16;v[:,2]+=max(0,.24-abs(c-(-.83 if i%2 else .85)))*r.random()*1.3-.03;m.add(v,q.f,np.concatenate(q.c))
    return m
shoot('sign',sign(),2.75,1024)
