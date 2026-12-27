# After plants.py (Blender: pip install bpy OpenEXR): puts the sixteen things in two pictures, their colour and the way they face.
import cv2,numpy as np,re,OpenEXR,os
from PIL import Image
D='../../assets/kilimanjaro/'
def rd(f):
    with OpenEXR.File(f) as x:
        c=x.channels();return (c['RGBA'].pixels if 'RGBA' in c else np.stack([c[z].pixels for z in 'RGBA'],-1)).astype('f4')
s=open('plants.py').read();N=re.findall(r"\('(\w+)',lambda",s);C=512;A=np.zeros((C*4,C*4,4),'f4');B=np.full((C*4,C*4,3),.5,'f4')
for i,n in enumerate(N):
    a=cv2.resize(rd(f'spr/{n}_c.exr'),(C,C),interpolation=cv2.INTER_AREA);m=cv2.resize(rd(f'spr/{n}_n.exr'),(C,C),interpolation=cv2.INTER_AREA);al=np.clip(a[...,3:],0,1)
    def spread(p,al):
        q=p.copy();w=al.copy()
        for k in(3,7,15,41,121):
            b=cv2.GaussianBlur(p*1.,(0,0),k/2);bw=cv2.GaussianBlur(al*1.,(0,0),k/2);bw=bw[...,None] if bw.ndim==2 else bw;f=np.clip(1-w,0,1);q=q+f*np.where(bw>1e-3,b/np.maximum(bw,1e-3),0)*(bw>1e-3);w=np.clip(w+f*(bw>1e-3),0,1)
        return q
    y,x=(i//4)*C,(i%4)*C;A[y:y+C,x:x+C,:3]=spread(a[...,:3],al);A[y:y+C,x:x+C,3:]=np.clip((al-.03)/.94,0,1);B[y:y+C,x:x+C]=spread(m[...,:3],al)
    print(n,'height of frame used %.2f'%((al[...,0]>.5).any(1).sum()/C),'width %.2f'%((al[...,0]>.5).any(0).sum()/C))
c=np.clip(A[...,:3]*1.35,0,1)**(1/2.2);im=np.dstack([c,A[...,3]]);im=(im*255+.5).astype('u1');Image.fromarray(im).save(D+'camp.webp',quality=82,method=6,alpha_quality=80)
Image.fromarray((np.clip(B,0,1)*255+.5).astype('u1')).resize((1024,1024),Image.BOX).save(D+'camp-n.webp',quality=86,method=6,use_sharp_yuv=True);print([os.path.getsize(D+f) for f in('camp.webp','camp-n.webp')])

# the sign: python sign.py first
a=cv2.resize(rd('spr/sign_c.exr'),(1024,1024));m=cv2.resize(rd('spr/sign_n.exr'),(512,512),interpolation=cv2.INTER_AREA);al=np.clip(a[...,3:],0,1);c=np.where(al>.02,a[...,:3]/np.maximum(al,1e-3),0);Image.fromarray((np.dstack([np.clip(c*1.35,0,1)**(1/2.2),al])*255+.5).astype('u1')).save(D+'sign.webp',quality=84,method=6);print(os.path.getsize(D+'sign.webp'))
