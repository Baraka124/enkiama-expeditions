# How the ground was made. Needs NASA SRTM (public domain) saved as dem.npy; writes assets/kilimanjaro/*.webp.
import numpy as np,cv2,os
from PIL import Image
a=np.load('dem.npy');R='./assets/kilimanjaro/';os.makedirs(R,exist_ok=True)
for W,H,name in((1088,958,'ground'),(640,564,'ground-s')):
    b=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA);q=np.round(b).astype(int)
    # each height is told as its distance from what its neighbours suggest: a quarter of the size
    p=np.zeros_like(q);p[1:,1:]=q[:-1,1:]+q[1:,:-1]-q[:-1,:-1];p[0,1:]=q[0,:-1];p[1:,0]=q[:-1,0]
    r=(q-p);z=np.where(r>=0,r*2,-r*2-1).astype(int);z[0,0]=q[0,0]
    im=np.stack([z&255,z>>8,np.zeros_like(z)],-1).astype('u1');Image.fromarray(im).save(R+name+'.webp',lossless=True,quality=100,method=6)
    print(name,q.max(),z.max(),os.path.getsize(R+name+'.webp'))
    im=np.stack([q&255,q>>8,q*0],-1).astype('u1');Image.fromarray(im).save('/tmp/t.webp',lossless=True,method=6);print(os.path.getsize('/tmp/t.webp'))
