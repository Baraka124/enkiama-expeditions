"""What each day of each route asks: kilometres, metres up and metres down, measured on the lines and the ground of the site.
Kilometres are those of the map line: a real path bends more, so they are a floor, never a promise. Heights of camps are the ones we publish.
Writes data/kilimanjaro-days.json. Run from the root: python3 scripts/kilimanjaro/days.py [--check]"""
import json,sys,numpy as np
from PIL import Image
im=np.asarray(Image.open('assets/kilimanjaro/ground.webp').convert('RGB')).astype(int);z=im[...,0]|im[...,1]<<8;r=np.where(z%2==0,z//2,-(z+1)//2);r[0,0]=z[0,0];q=np.cumsum(np.cumsum(r,0),1).astype(float)
W,H=67.066,58.92;X0=-(37.3533-36.99930555)*111.16;Z0=-(3.0764-2.80013889)*110.574;h,w=q.shape
def at(x,y):
    u=np.clip((x-X0)/W*w-.5,0,w-1.001);v=np.clip((y-Z0)/H*h-.5,0,h-1.001);i=u.astype(int);j=v.astype(int);a=u-i;b=v-j
    return (q[j,i]*(1-a)+q[j,i+1]*a)*(1-b)+(q[j+1,i]*(1-a)+q[j+1,i+1]*a)*b
def climb(y,start,end):
    """metres up, counted only when a rise is longer than the ground's own uncertainty"""
    y=np.convolve(np.pad(y,5,'edge'),np.ones(11)/11,'valid');y=y+np.linspace(start-y[0],end-y[-1],len(y));up=down=0;ref=y[0];way=0;ext=y[0]
    for v in y[1:]:
        if way>=0 and v>ext or way<=0 and v<ext:ext=v;way=1 if ext>ref else -1
        elif abs(v-ext)>25:
            if ext>ref:up+=ext-ref
            else:down+=ref-ext
            ref,ext,way=ext,v,-way
    if ext>ref:up+=ext-ref
    else:down+=ref-ext
    return up,down
N=json.load(open('data/kilimanjaro-nights.json'));L=json.load(open('data/kilimanjaro-lines.json'))['routes'];out={}
for R in N['routes']:
    d=L[R['slug']];P=np.cumsum(np.array(d['line']).reshape(-1,2),0)*5/1000;s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];n=int(s[-1]/.05);t=np.linspace(0,s[-1],n);y=at(np.interp(t,s,P[:,0]),np.interp(t,s,P[:,1]))
    marks=[0]+[s[c] for c in d['camps']]+[s[-1]];alts=[R['start'][1]]+[c[1] for c in R['nights']]+[R['end'][1]];top=s[d['summit']];days=[]
    for a,b,A,B in zip(marks,marks[1:],alts,alts[1:]):
        m=(t>=a)&(t<=b)
        if m.sum()<4:days.append([0,0,0]);continue
        if a<top<b:
            k=t<=top;u1,d1=climb(y[m&k],A,5895);u2,d2=climb(y[m&~k],5895,B);u,dn=u1+u2,d1+d2
        else:u,dn=climb(y[m],A,B)
        days.append([round(float(b-a),1),int(round(u/10)*10),int(round(dn/10)*10)])
    out[R['slug']]=days
if __name__=='__main__':
    txt=json.dumps({'about':'For each day: kilometres on the map line, metres up, metres down. Measured by scripts/kilimanjaro/days.py on NASA SRTM and OpenStreetMap lines.','routes':out},separators=(',',':'))+'\n'
    if '--check' in sys.argv:sys.exit(0 if open('data/kilimanjaro-days.json').read()==txt else 'kilimanjaro-days.json is old: run scripts/kilimanjaro/days.py')
    open('data/kilimanjaro-days.json','w').write(txt)
    for k,v in out.items():print(k,v)
