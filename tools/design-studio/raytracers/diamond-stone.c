// Spectral ray tracer for a round brilliant. Girdle radius = 1, z up, crown up.
// Proportions: Tolkowsky 1919 (table 53%, crown 34.5 deg, pavilion 40.75 deg); star 50%, lower half 80%.
// Dispersion: Peter 1923 Sellmeier fit for diamond.
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "gem.h"
typedef double D;
static D N[64][3], O[64]; static int NF=0; static int KIND[64]; // plane n.x <= o
static void plane3(const D*a,const D*b,const D*c,const D*in,int kind){
  D u[3]={b[0]-a[0],b[1]-a[1],b[2]-a[2]},v[3]={c[0]-a[0],c[1]-a[1],c[2]-a[2]};
  D n[3]={u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]};
  D l=sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]); for(int i=0;i<3;i++)n[i]/=l;
  D o=n[0]*a[0]+n[1]*a[1]+n[2]*a[2]; if(n[0]*in[0]+n[1]*in[1]+n[2]*in[2]>o){for(int i=0;i<3;i++)n[i]=-n[i];o=-o;}
  memcpy(N[NF],n,sizeof n);O[NF]=o;KIND[NF]=kind;NF++;
}
static void P(D r,D az,D z,D*o){o[0]=r*cos(az);o[1]=r*sin(az);o[2]=z;}
void build(D table,D ca,D pa,D star,D lower,D gird){
  NF=0; const D d=M_PI/180; D tc=tan(ca*d),tp=tan(pa*d); D zg=gird/2,zb=-gird/2; D zt=zg+(1-table)*tc,zc=zb-tp;
  D in[3]={0,0,0}; N[0][0]=N[0][1]=0;N[0][2]=1;O[0]=zt;KIND[0]=0;NF=1;
  D e=table*cos(M_PI/8), rs=e+star*(1-e), zs=zg+(1-rs*cos(M_PI/8))*tc;
  D rl=1-lower, zl=zc+rl*cos(M_PI/8)*tp;
  for(int k=0;k<8;k++){ D a=k*M_PI/4,m=a+M_PI/8,n=a+M_PI/4; D t0[3],t1[3],s[3],sm[3],g0[3],gm[3],g1[3],q[3];
    P(table,a,zt,t0);P(table,n,zt,t1);P(rs,m,zs,s);P(rs,a-M_PI/8,zs,sm);P(1,a,zg,g0);P(1,m,zg,gm);P(1,n,zg,g1);
    plane3(t0,s,sm,in,1);          // bezel
    plane3(t0,t1,s,in,2);          // star
    plane3(s,g0,gm,in,3);plane3(s,gm,g1,in,3); // upper halves
    D c[3]={0,0,zc},p0[3],pm[3],p1[3],pp[3]; P(1,a,zb,p0);P(1,m,zb,pm);P(1,n,zb,p1);P(rl,m,zl,q);P(rl,a-M_PI/8,zl,pp);
    plane3(c,q,pp,in,4);           // pavilion main
    plane3(q,p0,pm,in,5);plane3(q,pm,p1,in,5);  // lower halves
  }
}
static inline D sell(D um){D l=um*um;return sqrt(1+0.3306*l/(l-0.175*0.175)+4.3356*l/(l-0.106*0.106));}
D n_diamond(D nm){return sell(nm/1000);}
// CIE 1931 fit, Wyman et al. 2013
static D g(D x,D m,D a,D b){D t=(x-m)*(x<m?a:b);return exp(-.5*t*t);}
void cie(D w,D*x,D*y,D*z){*x=.362*g(w,442.0,.0624,.0374)+1.056*g(w,599.8,.0264,.0323)-.065*g(w,501.1,.0490,.0382);
 *y=.821*g(w,568.8,.0213,.0247)+.286*g(w,530.9,.0613,.0322);*z=1.217*g(w,437.0,.0845,.0278)+.681*g(w,459.0,.0385,.0725);}
// first entry from outside
int enter(const D*o,const D*d,D*t0){ D tn=-1e9,tf=1e9;int f=-1; for(int i=0;i<NF;i++){D dn=N[i][0]*d[0]+N[i][1]*d[1]+N[i][2]*d[2],on=O[i]-(N[i][0]*o[0]+N[i][1]*o[1]+N[i][2]*o[2]); if(dn<0){D t=on/dn;if(t>tn){tn=t;f=i;}}else if(dn>0){D t=on/dn;if(t<tf)tf=t;}else if(on<0)return -1;} 
  // girdle cylinder
  D A=d[0]*d[0]+d[1]*d[1],B=o[0]*d[0]+o[1]*d[1],C=o[0]*o[0]+o[1]*o[1]-1; if(A>1e-14){D q=B*B-A*C;if(q<0)return -1;q=sqrt(q);D a=(-B-q)/A,b=(-B+q)/A;if(a>tn){tn=a;f=NF;}if(b<tf)tf=b;}else if(C>0)return -1;
  if(tn>=tf||tn<0)return -1;*t0=tn;return f;}
int inside(const D*o,const D*d,int skip,D*t0){D tf=1e9;int f=-1;for(int i=0;i<NF;i++){if(i==skip)continue;D dn=N[i][0]*d[0]+N[i][1]*d[1]+N[i][2]*d[2];if(dn>1e-12){D t=(O[i]-(N[i][0]*o[0]+N[i][1]*o[1]+N[i][2]*o[2]))/dn;if(t<tf){tf=t;f=i;}}}
  D A=d[0]*d[0]+d[1]*d[1],B=o[0]*d[0]+o[1]*d[1],C=o[0]*o[0]+o[1]*o[1]-1;if(A>1e-14){D q=B*B-A*C;if(q>0){D t=(-B+sqrt(q))/A;if(t>1e-9&&t<tf){tf=t;f=NF;}}}
  *t0=tf;return f;}
void normal(int f,const D*p,D*n){if(f<NF){memcpy(n,N[f],24);}else{D r=hypot(p[0],p[1]);n[0]=p[0]/r;n[1]=p[1]/r;n[2]=0;}}
int kind(int f){return f<NF?KIND[f]:6;}
int nfaces(void){return NF;}
D fres(D ci,D n1,D n2,D*ct){D s2=n1*n1/(n2*n2)*(1-ci*ci);if(s2>=1){*ct=0;return 1;}*ct=sqrt(1-s2);D rs=(n1*ci-n2* *ct)/(n1*ci+n2* *ct),rp=(n1* *ct-n2*ci)/(n1* *ct+n2*ci);return .5*(rs*rs+rp*rp);}
void planes(float*x,float*y,float*z,float*o,int*k){for(int i=0;i<NF;i++){x[i]=N[i][0];y[i]=N[i][1];z[i]=N[i][2];o[i]=O[i];k[i]=KIND[i];}}
