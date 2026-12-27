#include <stdio.h>
#include <stdlib.h>
#include <math.h>
static int W,H;static float *h,*fl;static unsigned long long s=88172645463325252ULL;static inline float rnd(){s^=s<<13;s^=s>>7;s^=s<<17;return (s>>40)/16777216.f;}
static inline void grad(float x,float y,float*g,float*hh){int i=x,j=y;float u=x-i,v=y-j;float*p=h+j*W+i;float a=p[0],b=p[1],c=p[W],d=p[W+1];g[0]=(b-a)*(1-v)+(d-c)*v;g[1]=(c-a)*(1-u)+(d-b)*u;*hh=a*(1-u)*(1-v)+b*u*(1-v)+c*(1-u)*v+d*u*v;}
/* args: W H cell(m) drops ; height f32 in h.f32 -> e.f32, flow.f32 */
int main(int c,char**a){W=atoi(a[1]);H=atoi(a[2]);float cell=atof(a[3]);long N=atol(a[4]);h=malloc(4l*W*H);fl=calloc(W*H,4);FILE*f=fopen("h.f32","rb");if(fread(h,4,W*H,f)!=W*H)return 1;fclose(f);for(long i=0;i<(long)W*H;i++)h[i]/=cell;
 int R=2;float wt[25],sum=0;int o[25];int n=0;for(int y=-R;y<=R;y++)for(int x=-R;x<=R;x++){float d=sqrtf(x*x+y*y),w=fmaxf(0,R-d+.3f);if(w>0){wt[n]=w;sum+=w;o[n++]=y*W+x;}}for(int i=0;i<n;i++)wt[i]/=sum;
 for(long k=0;k<N;k++){float x=3+rnd()*(W-7),y=3+rnd()*(H-7),dx=0,dy=0,v=1,w=1,sd=0;for(int t=0;t<90;t++){float g[2],h0,h1,gg[2];grad(x,y,g,&h0);dx=dx*.08f-g[0]*.92f;dy=dy*.08f-g[1]*.92f;float l=sqrtf(dx*dx+dy*dy);if(l<1e-6)break;dx/=l;dy/=l;float X=x+dx,Y=y+dy;if(X<3||Y<3||X>=W-4||Y>=H-4)break;grad(X,Y,gg,&h1);float dh=h1-h0;int q=(int)y*W+(int)x;fl[q]+=w;float cap=fmaxf(-dh,.004f)*v*w*2.0f;
   if(sd>cap||dh>0){float am=dh>0?fminf(dh,sd):(sd-cap)*.06f;sd-=am;float u=x-(int)x,z=y-(int)y;h[q]+=am*(1-u)*(1-z);h[q+1]+=am*u*(1-z);h[q+W]+=am*(1-u)*z;h[q+W+1]+=am*u*z;}
   else{float am=fminf((cap-sd)*.035f,-dh);for(int i=0;i<n;i++)h[q+o[i]]-=am*wt[i];sd+=am;}
   v=sqrtf(fmaxf(0,v*v-dh*3.f));if(v>4)v=4;w*=.985f;x=X;y=Y;}}
 for(long i=0;i<(long)W*H;i++)h[i]*=cell;f=fopen("e.f32","wb");fwrite(h,4,W*H,f);fclose(f);f=fopen("flow.f32","wb");fwrite(fl,4,W*H,f);fclose(f);return 0;}
