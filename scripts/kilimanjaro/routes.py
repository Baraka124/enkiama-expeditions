"""The seven climbs as lines on the ground, from OpenStreetMap's trails, with every camp on them."""
import json,heapq,numpy as np
R='./'
T='./osm/'
a=np.load('dem.npy');KX=111320*np.cos(np.radians(3.076));KZ=110574;UH=(37.3533,-3.0764)
def h(p):
    x=(p[0]-36.99930555)*3600-.5;y=(-2.80013889-p[1])*3600-.5
    i,j=int(y),int(x);u,v=x-j,y-i
    return float(a[i,j]*(1-u)*(1-v)+a[i,j+1]*u*(1-v)+a[i+1,j]*(1-u)*v+a[i+1,j+1]*u*v)
m=lambda p:np.array([(p[0]-UH[0])*KX,(UH[1]-p[1])*KZ])          # metres east, metres south of the summit
D=lambda p,q:float(np.hypot(*(m(p)-m(q))))
t={f['properties']['name']:[tuple(c[:2]) for c in f['geometry']['coordinates']] for f in json.load(open(T+'trails.geojson'))['features']}
net=[[tuple(c[:2]) for c in f['geometry']['coordinates']] for f in json.load(open(T+'trail_network.geojson'))['features'] if f['properties'].get('class')!='track']
G={}
def link(p,q,w=1):
    d=D(p,q)*w;G.setdefault(p,{})[q]=d;G.setdefault(q,{})[p]=d
for L in list(t.values())+net:
    L=[(round(x,6),round(y,6)) for x,y in L]
    for p,q in zip(L,L[1:]):link(p,q)
ks=list(G);M=np.array([m(k) for k in ks])
def near(p):return ks[int(np.argmin(((M-m(p))**2).sum(1)))]
# points that sit on each other but do not share a node
for i,k in enumerate(ks):
    for j in np.where(((M-M[i])**2).sum(1)<60**2)[0]:
        if j>i:link(k,ks[j],1.6)
W=(37.346686,-3.106964);K=min((k for k in ks if k[0]>37.351 and k[0]<37.37 and -3.112<k[1]<-3.098),key=lambda k:D(k,W))
print('karanga gap',D(near(W),K),K);
g=[near(W)]+[tuple(np.round(np.array(near(W))+(np.array(K)-np.array(near(W)))*i/24,6)) for i in range(1,24)]+[K]
for p_,q_ in zip(g,g[1:]):link(p_,q_,1.02)
ks=list(G);M=np.array([m(k) for k in ks])
def path(p,q):
    p,q=near(p),near(q);best={p:0};prev={};H=[(0,p)]
    while H:
        d,u=heapq.heappop(H)
        if u==q:break
        if d>best[u]:continue
        for v,w in G[u].items():
            if d+w<best.get(v,1e18):best[v]=d+w;prev[v]=u;heapq.heappush(H,(d+w,v))
    o=[q]
    while o[-1]!=p:o.append(prev[o[-1]])
    return o[::-1]
def via(*pts):
    o=[]
    for p,q in zip(pts,pts[1:]):o+=path(p,q)[1 if o else 0:]
    return o
uh=t['Marangu'][-1];barafu=t['Mweka'][-1];barr=t['Umbwe'][-1];mwg=t['Mweka'][0];stella=t['Scree Slope'][-1];kibo=t['Rongai'][-1];tower=max(t['Lemosho'],key=h);jun=t['Machame'][-1]
print('tower',tower,h(tower))
def ext(p,q,n=12):return [tuple(np.array(p)+(np.array(q)-np.array(p))*i/n) for i in range(n)]
west=ext((37.143,-2.988),t['Lemosho'][0]);mg=ext((37.5172,-3.2440),t['Marangu'][0])
print('west',[int(h(p)) for p in west],'mg',[int(h(p)) for p in mg])
south=via(barr,W,barafu);top=via(barafu,stella,uh);down=via(uh,stella,barafu,mwg)
nc=t['Northern Circuit']
moir=min((p for p in nc if p[0]<37.31),key=lambda p:abs(h(p)-4200))
up={'lemosho':west+via(t['Lemosho'][0],tower,barr)+south[1:]+top[1:],
 'northern-circuit':west+via(t['Lemosho'][0],nc[0],nc[len(nc)//2],nc[-1],uh),
 'machame':via(t['Machame'][0],jun,tower,barr)+south[1:]+top[1:],
 'rongai':via(t['Rongai'][0],t['Rongai'][len(t['Rongai'])//2],kibo,uh),
 'marangu':mg+via(t['Marangu'][0],kibo,uh),
 'shira':via(t['Shira'][0],t['Shira'][-1],jun,moir,jun,tower,barr)+south[1:]+top[1:],
 'umbwe':via(t['Umbwe'][0],barr)+south[1:]+top[1:]}
dn={k:down for k in up};dn['rongai']=dn['marangu']=via(uh,kibo,t['Marangu'][0])+mg[::-1]
nights={r['slug']:r for r in json.load(open(R+'data/kilimanjaro-nights.json'))['routes']}
# where a camp is, roughly; the line and the measured height decide exactly where
A={'Mti Mkubwa':(37.187,-2.999),'Shira 1':(37.225,-3.011),'Shira 2':(37.2752,-3.0545),'Barranco':barr,'Karanga':g[9],'Barafu':barafu,'Mweka':(37.3605,-3.155),'Moir':moir,'Buffalo':(37.345,-3.012),'Third Cave':(37.4105,-3.045),'School Hut':(37.392,-3.066),'Machame':(37.262,-3.105),'Rongai Cave':(37.455,-2.98),'Second Cave':(37.425,-3.01),'Kikelewa':(37.436,-3.045),'Mawenzi Tarn':(37.4525,-3.077),'Kibo Hut':kibo,'Horombo':(37.437,-3.138),'Mandara':(37.503,-3.182),'Simba':t['Shira'][0],'Umbwe':(37.305,-3.145)}
out={'about':'Lines: © OpenStreetMap contributors (ODbL 1.0), via Overture Maps; metres east and south of Uhuru Peak. Camps placed by Enkiama on those lines.','routes':{}}
for k in up:
    L=up[k]+dn[k][1:];iu=len(up[k])-1
    P=np.array([m(p) for p in L]);H=np.array([h(p) for p in L]);S=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
    N=nights[k]['nights'];at=[];last=-1
    top_i=max(range(len(N)),key=lambda i:N[i][1]) if k!='x' else 0
    for i,(n,alt) in enumerate([x[:2] for x in N]):
        lo,hi=(last+1 if at and n!=N[i-1][0] else max(last,0),iu) if i<=top_i else (iu+1,len(L)-1)
        c=np.arange(lo,hi+1);d=np.hypot(*(P[c]-m(A[n])).T);cost=np.where(d<2600,abs(H[c]-alt)*4+d*.35,1e9)
        j=int(c[cost.argmin()]);at.append(j);last=j if i<top_i else iu
        print(k,n,alt,int(H[j]),'d',int(d[cost.argmin()]))
    print(k,'km',round(S[-1]/1000,1),'start',int(H[0]),'end',int(H[-1]))
    # thin the line, keep the camps
    keep={0,iu,len(L)-1,*at}
    def rdp(i,j):
        if j-i<2:return
        s,e=P[i],P[j];v=e-s;n=np.hypot(*v) or 1;q=P[i+1:j]-s
        d=abs(v[0]*q[:,1]-v[1]*q[:,0])/n if n>1 else np.hypot(*q.T)
        x=int(d.argmax())
        if d[x]>14:keep.add(i+1+x);rdp(i,i+1+x);rdp(i+1+x,j)
    b=sorted(keep)
    for i,j in zip(b,b[1:]):rdp(i,j)
    b=sorted(keep);ix={v:n for n,v in enumerate(b)}
    q=np.round(P[b]/5).astype(int);dq=np.vstack([q[:1],np.diff(q,axis=0)])
    out['routes'][k]={'line':dq.ravel().tolist(),'camps':[ix[j] for j in at],'summit':ix[iu]}
json.dump(out,open(R+'data/kilimanjaro-lines.json','w'),separators=(',',':'));import os;print(os.path.getsize(R+'data/kilimanjaro-lines.json'))
