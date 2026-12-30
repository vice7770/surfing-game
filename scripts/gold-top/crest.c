// crest.c: light that reaches the eye through a wave's top, by following eye paths backward (volume scattering, both rippled surfaces, reflection inside).
// The surface is a profile (z, y) that runs unchanged along x; -z is out to sea. stdin: jobs, one a line:
//   job <paths> <sigmaBack> <sigmaFace> <b> <aR> <aG> <aB> <phase 0 HG 0.924 | 1 table> <sunRadiusDeg>   (sets the state)
//   prof <n> z0 y0 z1 y1 ...            point order from sea to beach
//   at <label> <pz> <py> <lookx> <looky> <lookz> <sunx> <suny> <sunz>
// Answer: label, sun light over a white surface square to the sun (R G B; and by scatterings 0, 1, 2+ in green), share of a uniform sky's radiance (R G B), and the same from the low seaward sky only (elevation < 15).
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
#define PI 3.14159265358979
static uint64_t s0=88172645463325252ull;
static inline double U(void){s0^=s0<<13;s0^=s0>>7;s0^=s0<<17;return (s0>>11)*(1.0/9007199254740992.0);}
static inline double G(void){double u=U(),v=U();if(u<1e-300)u=1e-300;return sqrt(-2*log(u))*cos(2*PI*v);}
typedef struct{double x,y,z;}V;
static inline V v(double x,double y,double z){V a={x,y,z};return a;}
static inline double dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V add(V a,V b,double k){return v(a.x+k*b.x,a.y+k*b.y,a.z+k*b.z);}
static inline V unit(V a){double l=1/sqrt(dot(a,a));return v(a.x*l,a.y*l,a.z*l);}
static const double IOR=1.34;
static int n;static double Z[2048],Y[2048];
static double sb,sf,bb,ab[3],alpha;static int phase;static long paths;
// Petzold's average particle phase function (Mobley 1994, table 3.10), angle in degrees and 1/sr.
static const double TA[]={0.1,0.2,0.316,0.501,0.794,1.0,1.585,2.512,3.981,6.310,10,15,20,25,30,35,40,45,50,60,70,80,90,100,110,120,135,150,180};
static const double TP[]={1766.6,699.1,376.4,202.0,102.2,71.6,33.95,15.16,6.580,2.807,1.153,0.4893,0.2444,0.1472,0.08609,0.05931,0.04210,0.03067,0.02275,0.01313,0.00834,0.00572,0.00418,0.00322,0.00262,0.00239,0.00239,0.00254,0.00279};
#define NT 29
static double cdfA[4001];
static void table(void){double c[4001];c[0]=0;double p0=TP[0];for(int i=1;i<=4000;i++){double t=PI*pow(i/4000.0,3),t0=PI*pow((i-1)/4000.0,3),m=0.5*(t+t0)*180/PI,p;int k=0;if(m<=TA[0])p=p0;else{while(k<NT-2&&m>TA[k+1])k++;p=exp(log(TP[k])+(log(TP[k+1])-log(TP[k]))*(log(m)-log(TA[k]))/(log(TA[k+1])-log(TA[k])));}c[i]=c[i-1]+p*(cos(t0)-cos(t));}
 fprintf(stderr,"table's sum over the sphere %.3f\n",2*PI*c[4000]);double tot=c[4000];int j=0;for(int i=0;i<=4000;i++){double u=i/4000.0*tot;while(j<3999&&c[j+1]<u)j++;double f=(u-c[j])/(c[j+1]-c[j]+1e-300);cdfA[i]=PI*pow((j+f)/4000.0,3);}}
static inline double turnCos(void){if(phase){double u=U()*4000;int i=(int)u;return cos(cdfA[i]+(u-i)*(cdfA[i+1]-cdfA[i]));}const double g=0.924;double q=(1-g*g)/(1-g+2*g*U());return (1+g*g-q*q)/(2*g);}
static V turned(V d,double c){double s=sqrt(fmax(0,1-c*c)),f=2*PI*U();V a=fabs(d.y)<0.9?v(0,1,0):v(1,0,0);V t=unit(v(d.y*a.z-d.z*a.y,d.z*a.x-d.x*a.z,d.x*a.y-d.y*a.x)),b=v(d.y*t.z-d.z*t.y,d.z*t.x-d.x*t.z,d.x*t.y-d.y*t.x);return unit(add(add(v(d.x*c,d.y*c,d.z*c),t,s*cos(f)),b,s*sin(f)));}
// a ripple's normal on a surface of normal N (N.x = 0), drawn as often as a ray of direction d (toward the surface: dot(d, side*N) > 0) meets it
static V facet(V N,double s,V d,double side){V T=v(1,0,0),B=v(0,-N.z,N.y);V best=N;double sum=0;for(int k=0;k<6;k++){V m=unit(add(add(N,T,s*G()),B,s*G()));double w=side*dot(m,d);if(w<=0)continue;w/=dot(m,N);sum+=w;if(U()*sum<w)best=m;}return best;}
static double schlick(double c,double eta){ // exact Fresnel, eta = n1/n2, c = cos of incidence
 double s2=eta*eta*(1-c*c);if(s2>=1)return 1;double t=sqrt(1-s2),rs=(eta*c-t)/(eta*c+t),rp=(c-eta*t)/(c+eta*t);return 0.5*(rs*rs+rp*rp);}
static double heightAt(double z){if(z<=Z[0])return Y[0];if(z>=Z[n-1])return Y[n-1];int a=0,b=n-1;while(b-a>1){int m=(a+b)/2;if(Z[m]<=z)a=m;else b=m;}return Y[a]+(Y[b]-Y[a])*(z-Z[a])/(Z[b]-Z[a]);}
// where a ray in the water meets the surface: way, segment's normal
static double meets(V p,V d,V*N,int*face){double best=1e9;int at=-2;for(int i=0;i<n-1;i++){double ez=Z[i+1]-Z[i],ey=Y[i+1]-Y[i],den=d.z*ey-d.y*ez;if(den>=-1e-12)continue; // leaves only through the side it goes up through
   double wz=Z[i]-p.z,wy=Y[i]-p.y,s=(wz*ey-wy*ez)/den,t=(wz*d.y-wy*d.z)/den;if(s>1e-7&&t>=-1e-9&&t<=1+1e-9&&s<best){best=s;at=i;}}
 // level water beyond both ends
 if(d.y>0){double s=(Y[0]-p.y)/d.y;if(s>1e-7&&p.z+s*d.z<Z[0]&&s<best){best=s;at=-1;}s=(Y[n-1]-p.y)/d.y;if(s>1e-7&&p.z+s*d.z>Z[n-1]&&s<best){best=s;at=-1;}}
 if(at==-2)return 1e9;if(at==-1){*N=v(0,1,0);*face=0;return best;}double ez=Z[at+1]-Z[at],ey=Y[at+1]-Y[at];*N=unit(v(0,ez,-ey));*face=(-ey/ez)>0.35||ez<=0;return best;}
int main(void){char w[64];table();while(scanf("%63s",w)==1){
 if(!strcmp(w,"job")){double r;if(scanf("%ld %lf %lf %lf %lf %lf %lf %d %lf",&paths,&sb,&sf,&bb,&ab[0],&ab[1],&ab[2],&phase,&r)!=9)return 1;alpha=r*PI/180;}
 else if(!strcmp(w,"prof")){if(scanf("%d",&n)!=1)return 1;for(int i=0;i<n;i++)if(scanf("%lf %lf",&Z[i],&Y[i])!=2)return 1;}
 else if(!strcmp(w,"at")){char label[64];V P=v(0,0,0),look,sun;if(scanf("%63s %lf %lf %lf %lf %lf %lf %lf %lf",label,&P.z,&P.y,&look.x,&look.y,&look.z,&sun.x,&sun.y,&sun.z)!=9)return 1;look=unit(look);sun=unit(sun);
  // the segment the point lies on
  int at=0;double bd=1e9;for(int i=0;i<n-1;i++){double ez=Z[i+1]-Z[i],ey=Y[i+1]-Y[i],t=((P.z-Z[i])*ez+(P.y-Y[i])*ey)/(ez*ez+ey*ey);t=t<0?0:t>1?1:t;double dz=P.z-Z[i]-t*ez,dy=P.y-Y[i]-t*ey,q=dz*dz+dy*dy;if(q<bd){bd=q;at=i;}}
  V N=unit(v(0,Z[at+1]-Z[at],-(Y[at+1]-Y[at])));double ca=cos(alpha),gain=PI/(2*PI*(1-ca));double sun3[3]={0},ord[3]={0},sky[3]={0},low[3]={0};double first=0;
  for(long k=0;k<paths;k++){V m=facet(N,sf,look,-1);double c=-dot(m,look);if(c<=0)c=1e-3;double F=schlick(c,1/IOR);first+=1-F;double e=1/IOR,t=sqrt(1-e*e*(1-c*c));V d=unit(add(v(look.x*e,look.y*e,look.z*e),m,e*c-t));
   if(dot(d,N)>-0.01)d=unit(add(d,N,-0.01-dot(d,N)));V p=add(P,N,-1e-5);double T[3]={1-F,1-F,1-F};int order=0;
   for(int hop=0;hop<80;hop++){V M;int face;double s=meets(p,d,&M,&face),f=-log(1-U())/bb;
     if(f<s){for(int q=0;q<3;q++)T[q]*=exp(-ab[q]*f);p=add(p,d,f);d=turned(d,turnCos());order++;if(p.y<-14||T[1]<2e-4)break;continue;}
     if(s>1e8)break;for(int q=0;q<3;q++)T[q]*=exp(-ab[q]*s);p=add(p,d,s);V m2=facet(M,face?sf:sb,d,1);double c2=dot(m2,d);if(c2<=0)c2=1e-3;double R=schlick(c2,IOR);
     if(U()<R){d=unit(add(d,m2,-2*c2));if(dot(d,M)>-0.01)d=unit(add(d,M,-0.01-dot(d,M)));p=add(p,M,-1e-5);continue;}
     double t2=sqrt(fmax(0,1-IOR*IOR*(1-c2*c2)));V o=unit(add(v(d.x*IOR,d.y*IOR,d.z*IOR),m2,t2-IOR*c2));
     // does it leave the water for good? over the profile ahead of it
     int clear=o.y>0;if(clear)for(double g=0.15;g<14&&clear;g*=1.5)if(p.y+o.y*g+0.02<heightAt(p.z+o.z*g))clear=0;
     if(clear){double co=dot(o,sun);if(co>ca){for(int q=0;q<3;q++)sun3[q]+=T[q]*gain;ord[order>1?2:order]+=T[1]*gain;}for(int q=0;q<3;q++)sky[q]+=T[q];if(o.y<0.2588&&o.z<0)for(int q=0;q<3;q++)low[q]+=T[q];}break;}}
  double z=1.0/paths;printf("%s sun %.5f %.5f %.5f  by %.5f %.5f %.5f  sky %.4f %.4f %.4f  low %.4f %.4f %.4f  in %.3f slope %.1f\n",label,sun3[0]*z,sun3[1]*z,sun3[2]*z,ord[0]*z,ord[1]*z,ord[2]*z,sky[0]*z,sky[1]*z,sky[2]*z,low[0]*z,low[1]*z,low[2]*z,first*z,acos(N.y)*180/PI);fflush(stdout);}
 }return 0;}
