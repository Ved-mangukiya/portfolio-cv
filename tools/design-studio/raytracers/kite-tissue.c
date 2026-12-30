// tissue paper: finite straight creases tilt the sheet a little on either side, plus faint fibres. writes a PGM
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#define S 1500
static unsigned h2(int x,int y,int s){unsigned h=x*374761393u+y*668265263u+s*2147483647u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static double g(int x,int y,int s,double dx,double dy){double a=h2(x,y,s)/4294967296.0*6.2831853;return cos(a)*dx+sin(a)*dy;}
static double fd(double t){return t*t*t*(t*(t*6-15)+10);}
static double pn(double x,double y,int s){int X=floor(x),Y=floor(y);double u=x-X,v=y-Y,a=fd(u),b=fd(v);double p=g(X,Y,s,u,v),q=g(X+1,Y,s,u-1,v),r=g(X,Y+1,s,u,v-1),t=g(X+1,Y+1,s,u-1,v-1);return (p+(q-p)*a)*(1-b)+(r+(t-r)*a)*b;}
static double R(int i,int k){return h2(i,k,5)/4294967296.0;}
int main(void){static float h[S][S];enum{N=150};double cx[N],cy[N],nx[N],ny[N],len[N],amp[N],wid[N];
 for(int i=0;i<N;i++){double big=i<22;double a=R(i,1)*M_PI*2;cx[i]=R(i,2);cy[i]=R(i,3);nx[i]=cos(a);ny[i]=sin(a);len[i]=big?.22+.5*R(i,4):.04+.13*R(i,4);wid[i]=big?.09+.16*R(i,5):.018+.05*R(i,5);amp[i]=(R(i,6)<.5?-1:1)*(big?26:34)*(.5+R(i,7));}
 for(int y=0;y<S;y++)for(int x=0;x<S;x++){double u=x/1500.,v=y/1500.,z=0;double w=pn(u*3,v*3,3)*.03;
  for(int i=0;i<N;i++){double dx=u-cx[i],dy=v-cy[i],d=dx*nx[i]+dy*ny[i]+w*.4,t=-dx*ny[i]+dy*nx[i];double e=t/len[i],k=d/wid[i];if(e*e>6||k*k>9)continue;z+=amp[i]*wid[i]*(1-fabs(k)/(1+.25*k*k))*exp(-e*e-k*k*.35);}
  z+=pn(u*2.2,v*3.1,1)*16+pn(u*7,v*5,2)*3.5+pn(u*60,v*420,40)*.05+pn(u*420,v*90,41)*.045; h[y][x]=z;}
 FILE*f=fopen("tissue.pgm","wb");fprintf(f,"P5\n%d %d\n255\n",S-2,S-2);double lx=-.42,ly=-.5,lz=.76;for(int y=1;y<S-1;y++)for(int x=1;x<S-1;x++){double a=-(h[y][x+1]-h[y][x-1])*3.2,b=-(h[y+1][x]-h[y-1][x])*3.2,l=sqrt(a*a+b*b+1);double d=(a*lx+b*ly+lz)/l/lz;double r=(h2(x,y,77)&1023)/1023.-.5;d=.94+(d-1)*.5+r*.012;int c=d<0?0:d>1?255:(int)(d*255);fputc(c,f);}
 fclose(f);return 0;}
