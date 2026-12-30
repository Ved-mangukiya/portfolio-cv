// Noise-free spectral tracer: follows 40 wavelengths through the stone, and between neighbours that took the same
// path it solves for the exact band of wavelengths that lands on the lamp.
// usage: cut fire out.pfm size cam ss offset halfwidth rot gain [y0 y1]    |  cut body out.pfm size cam ss rot
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "gem.h"
typedef float F; typedef double D;
#define M 64
#define NB 18
#define NL 41
static F NX[M] __attribute__((aligned(64))),NY[M] __attribute__((aligned(64))),NZ[M] __attribute__((aligned(64))),OO[M] __attribute__((aligned(64)));
static int nf,NP;
extern void planes(F*,F*,F*,F*,int*);
static inline int hit(const F*o,const F*d,int skip,F*tt){F t[M] __attribute__((aligned(64)));for(int i=0;i<NP;i++){F dn=NX[i]*d[0]+NY[i]*d[1]+NZ[i]*d[2],on=OO[i]-(NX[i]*o[0]+NY[i]*o[1]+NZ[i]*o[2]);t[i]=dn>1e-6f?on/dn:1e9f;}
  t[skip]=1e9f;F m=1e9f;for(int i=0;i<NP;i++)m=t[i]<m?t[i]:m;int f=0;for(int i=0;i<NP;i++)if(t[i]==m){f=i;break;}
  F A=d[0]*d[0]+d[1]*d[1],B=o[0]*d[0]+o[1]*d[1],C=o[0]*o[0]+o[1]*o[1]-1;if(A>1e-9f){F q=B*B-A*C;if(q>0){F s=(-B+sqrtf(q))/A;if(s>1e-5f&&s<m){m=s;f=63;}}}*tt=m;return f;}
static unsigned long long S_;static inline D rnd(void){S_=S_*6364136223846793005ULL+1442695040888963407ULL;return (S_>>33)/(D)(1u<<31);}
typedef struct{unsigned h;F a,w;}Ev;
static D fr(D co,D nn,D*c2){D s2=nn*nn*(1-co*co);if(s2>=1){*c2=0;return 1;}*c2=sqrt(1-s2);D rs=(nn*co-*c2)/(nn*co+*c2),rp=(nn* *c2-co)/(nn* *c2+co);return .5*(rs*rs+rp*rp);}
static D dome(D x,D y,D z){ if(z<=0)return .02; D e=acos(z>1?1:z)*180/M_PI; D head=1/(1+exp(-(e-13)/2.2)); D far=1/(1+exp((e-62)/7)); return head*far*(.75+.35*x-.12*y)+.03; }
int main(int c,char**a){int fire=a[1][0]=='f';int S=atoi(a[3]);D cam=atof(a[4]);int ss=atoi(a[5]);D p1=0,hw=0,rot,gain=1;int y0=0,y1=S;
  if(fire){p1=atof(a[6]);hw=atof(a[7]);rot=atof(a[8])*M_PI/180;gain=atof(a[9]);if(c>11){y0=atoi(a[10]);y1=atoi(a[11]);}}else rot=atof(a[6])*M_PI/180;
  build(.53,34.5,40.75,.5,.8,.05);int kd[M];planes(NX,NY,NZ,OO,kd);nf=nfaces();NP=(nf+7)&~7;for(int i=nf;i<NP;i++){NX[i]=NY[i]=NZ[i]=0;OO[i]=1;}
  int T=4096;D l0=392,l1=705,Wx=0,Wy=0,Wz=0;D*cx=malloc(T*8),*cy=malloc(T*8),*cz=malloc(T*8);for(int i=0;i<T;i++){cie(l0+(i+.5)*(l1-l0)/T,cx+i,cy+i,cz+i);Wx+=cx[i];Wy+=cy[i];Wz+=cz[i];}Wx/=T;Wy/=T;Wz/=T;
  D ri[NL];for(int i=0;i<NL;i++){D u=i/(D)(NL-1);ri[i]=n_diamond(l0+u*(l1-l0));}
  unsigned char*mk=0;int ms=0;if(fire&&c>12){FILE*g=fopen(a[12],"rb");int mh;if(fscanf(g,"PF\n%d %d\n-1.0\n",&ms,&mh)!=2)return 2;F*mp=malloc(ms*mh*12);if(fread(mp,12,ms*mh,g)!=(size_t)(ms*mh))return 3;fclose(g);mk=calloc(ms,mh);for(int y=0;y<mh;y++)for(int x=0;x<ms;x++){F*q=mp+(y*ms+x)*3;if(fabsf(q[0])+fabsf(q[1])+fabsf(q[2])>2e-3f)for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){int X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<ms&&Y<mh)mk[(mh-1-Y)*ms+X]=1;}}free(mp);}
  FILE*f=fopen(a[2],"wb");fprintf(f,"PF\n%d %d\n-1.0\n",S,y1-y0);F*row=malloc(S*12);D ext=1.03,cr=cos(rot),sr=sin(rot);
  for(int y=y1-1;y>=y0;y--){for(int x=0;x<S;x++){D X=0,Y=0,Z=0;if(mk&&!mk[(y*ms/S)*ms+(x*ms/S)]){row[x*3]=row[x*3+1]=row[x*3+2]=0;continue;}S_=(y*(unsigned long long)S+x)*7919ULL+17;rnd();
    for(int j=0;j<ss*ss;j++){D sx=((x+(j%ss+rnd())/ss)/S*2-1)*ext,sy=(1-(y+(j/ss+rnd())/ss)/S*2)*ext;if(sx*sx+sy*sy>1.02)continue;
      if(sx*sx+sy*sy>=1)continue;D l=sqrt(sx*sx+sy*sy+cam*cam),d[3]={sx/l,sy/l,-cam/l},p[3]={sx,sy,0};D q0=p[0]*cr+p[1]*sr;p[1]=-p[0]*sr+p[1]*cr;p[0]=q0;q0=d[0]*cr+d[1]*sr;d[1]=-d[0]*sr+d[1]*cr;d[0]=q0;
      int h=-1;D zc=1e9;for(int i=0;i<nf;i++)if(NZ[i]>.05){D zz=(OO[i]-NX[i]*p[0]-NY[i]*p[1])/NZ[i];if(zz<zc){zc=zz;h=i;}}p[2]=zc;D n[3]={NX[h],NY[h],NZ[h]};D ci=-(d[0]*n[0]+d[1]*n[1]+d[2]*n[2]);
      #define AX(x_,y_,z_) (((x_)*cr-(y_)*sr)/(z_))
      D k=1./(ss*ss);
      {D ct,Fr=fres(ci,1,2.417,&ct),rz=d[2]+2*ci*n[2],e=0;if(fire){if(rz>.02){D aa=AX(d[0]+2*ci*n[0],d[1]+2*ci*n[1],rz);e=fabs(aa-p1)<hw?Fr*gain:0;}}else e=Fr*dome(d[0]+2*ci*n[0],d[1]+2*ci*n[1],rz)*.6;X+=e*k*Wx;Y+=e*k*Wy;Z+=e*k*Wz;}
      Ev E[NL][NB];int nl=fire?NL:1;
      for(int w=0;w<nl;w++){for(int b=0;b<NB;b++)E[w][b].h=0;F nn=fire?ri[w]:2.417;D ct,Fr=fres(ci,1,nn,&ct);F q[3]={p[0],p[1],p[2]},v[3];for(int i=0;i<3;i++)v[i]=d[i]/nn+(ci/nn-ct)*n[i];D W=1-Fr;int last=h;unsigned hs=2166136261u;
        for(int b=0;b<NB&&W>.002;b++){F tt;int g=hit(q,v,last,&tt);if(tt>1e8f)break;hs=(hs^g)*16777619u;F m[3];for(int i=0;i<3;i++)q[i]+=tt*v[i];if(g==63){F r=sqrtf(q[0]*q[0]+q[1]*q[1]);m[0]=q[0]/r;m[1]=q[1]/r;m[2]=0;}else{m[0]=NX[g];m[1]=NY[g];m[2]=NZ[g];}
          F co=v[0]*m[0]+v[1]*m[1]+v[2]*m[2];D c2,Rr=fr(co,nn,&c2);if(Rr<1){D k2=c2-nn*co,ez=nn*v[2]+k2*m[2],ex=nn*v[0]+k2*m[0],ey=nn*v[1]+k2*m[1];
            if(fire){if(ez>.02){E[w][b].h=hs|1;E[w][b].a=AX(ex,ey,ez);E[w][b].w=W*(1-Rr);}}else{D e=W*(1-Rr)*dome(ex,ey,ez)*k;X+=e*Wx;Y+=e*Wy;Z+=e*Wz;}}
          W*=Rr;for(int i=0;i<3;i++)v[i]-=2*co*m[i];last=g;}}
      if(fire)for(int w=0;w+1<nl;w++)for(int b=0;b<NB;b++){Ev*e0=&E[w][b],*e1=&E[w+1][b];if(!e0->h||e0->h!=e1->h)continue;D a0=e0->a-p1,a1=e1->a-p1;if((a0>hw&&a1>hw)||(a0<-hw&&a1<-hw))continue;D da=a1-a0,t0=0,t1=1;if(fabs(da)>1e-9){D u=(-hw-a0)/da,v2=(hw-a0)/da;if(u>v2){D z=u;u=v2;v2=z;}t0=u<0?0:u;t1=v2>1?1:v2;}if(t1<=t0)continue;
          D wt=(e0->w+e1->w)*.5*(t1-t0)/(NL-1)*gain*k;int ix=(int)((w+(t0+t1)*.5)/(NL-1)*T);if(ix>=T)ix=T-1;X+=wt*cx[ix];Y+=wt*cy[ix];Z+=wt*cz[ix];}
    }
    X=X/Wx*.95047;Y/=Wy;Z=Z/Wz*1.08883;row[x*3]=3.2406*X-1.5372*Y-.4986*Z;row[x*3+1]=-.9689*X+1.8758*Y+.0415*Z;row[x*3+2]=.0557*X-.2040*Y+1.0570*Z;}
    fwrite(row,12,S,f);}
  fclose(f);return 0;}
