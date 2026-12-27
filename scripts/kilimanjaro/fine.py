# The fine ground: what NASA SRTM (30 m, public domain, saved here as SRTM.tif) knows and ground.webp left out, plus gullies cut by simulated rain.
# First: gcc -O3 -ffast-math erode.c -o erode -lm
import numpy as np,cv2,os,subprocess,sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
im=Image.open('SRTM.tif');A=np.array(im).astype('f4');print(A.shape,{k:im.tag_v2.get(k) for k in(33550,33922)})
sx=im.tag_v2[33550];tp=im.tag_v2[33922];lon0,lat0=tp[3],tp[4]
KX,KZ=111.16,110.574;UX,UZ=37.3533,-3.0764
# the tile: kilometres from Uhuru, west-east and north-south
X0,X1,Z0,Z1=-13.5,14.5,-11.5,11.5;W,H=1536,1262
xs=X0+(np.arange(W)+.5)/W*(X1-X0);zs=Z0+(np.arange(H)+.5)/H*(Z1-Z0)
mx,my=np.meshgrid(((UX+xs/KX)-lon0)/sx[0]-.5,(lat0-(UZ-zs/KZ))/sx[1]-.5);g=cv2.remap(A,mx.astype('f4'),my.astype('f4'),cv2.INTER_CUBIC);print('top',g.max(),np.unravel_index(g.argmax(),g.shape))
rng=np.random.default_rng(4);n=np.zeros((H,W),'f4')
for c,a in((24,1.),(48,.6),(96,.4),(192,.28),(384,.2)):n+=a*cv2.resize(rng.random((int(c*H/W)+2,c),dtype='f4')-.5,(W,H),interpolation=cv2.INTER_CUBIC)
gy,gx=np.gradient(cv2.GaussianBlur(g,(0,0),2));sl=np.hypot(gx,gy)/18.2;g2=g+n*(3+26*np.clip(sl,0,.8))
cell=(X1-X0)*1000/W;g2.astype('f4').tofile('h.f32');subprocess.check_call(['./erode',str(W),str(H),str(cell),sys.argv[1] if len(sys.argv)>1 else '500000'])
e=np.fromfile('e.f32','f4').reshape(H,W);fl=np.fromfile('flow.f32','f4').reshape(H,W);dl=np.clip(np.nan_to_num(e-g2),-200,200);dl-=cv2.GaussianBlur(dl,(0,0),9);X,Z=np.meshgrid(xs,zs);mask=1/(1+np.exp(-(np.hypot(X-.05,Z+.95)-1.45)*9));e=g+n*(1.5+9*np.clip(sl,0,.8))*(.3+.7*mask)+20*np.tanh(dl/20)*(.12+.88*mask);print('moved',np.abs(e-g2).mean(),np.abs(e-g2).max())
# what the page already has: 62 m, bilinear
R='../../assets/kilimanjaro/ground.webp'
d=np.array(Image.open(R).convert('RGB')).astype(int);z=d[...,0]|(d[...,1]<<8);r=np.where(z&1,-(z+1)//2,z//2);r[0,0]=z[0,0];q=r.cumsum(0).cumsum(1) if False else None
q=np.zeros_like(r);q[0,0]=r[0,0];q[0]=np.cumsum(r[0]);q[:,0]=np.cumsum(r[:,0])
for j in range(1,q.shape[0]):
    # q[j,i]=q[j-1,i]+q[j,i-1]-q[j-1,i-1]+r  ->  running difference
    q[j]=q[j-1]+np.cumsum(np.r_[q[j,0]-q[j-1,0],r[j,1:]])
bx0,bz0=-(37.3533-36.99930555)*111.16,-(3.0764-2.80013889)*110.574
u,v=np.meshgrid((xs-bx0)/67.066*q.shape[1]-.5,(zs-bz0)/58.92*q.shape[0]-.5);b=cv2.remap(q.astype('f4'),u.astype('f4'),v.astype('f4'),cv2.INTER_LINEAR);res=e-b;print('residual',res.std(),np.percentile(res,[.1,1,50,99,99.9]))
c=np.sign(res)*np.sqrt(np.clip(np.abs(res)/90,0,1));o=np.round(127.5+127.5*c).astype('u1');
Image.fromarray(o).save('../../assets/kilimanjaro/ground-fine.webp',quality=82,method=6)
