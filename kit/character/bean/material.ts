// The NoCodeHack character shader (costume.glsl beanFace/beanClothes, model.frag.glsl kinds 4-8, 11, 17, finish.frag.glsl grade; Apache-2.0) for three.js.
// The reference writes display colours. Here they go through the inverse of three's ACES curve first, so after the kit's post chain they land where the reference put them.
import * as T from "three";
import type { BeanSpec } from "./mesh"; import { PAPER, WARM, WHO } from "./mesh"; import { BOTTOMS, TOPS } from "./look"; import { FABRIC_GLSL, FABRIC_HEAD, NINETIES } from "./fabric";
export const MOODS = ["neutral", "smile", "surprised", "squint", "determined", "blink", "sad", "angry", "laugh"] as const; export type BeanMood = typeof MOODS[number];
/** light presets of the reference: [dawn, storm] */
export const AIR = { noon: [0, 0], dawn: [1, 0], dusk: [0.86, 0.24], night: [0, 0.94] } as const;
/** 23 = one strand of hair (strands.ts): paint is its direction, seed its tone */
const vert = `in vec3 paint;in float kind,seed;out vec3 P,N,Q;flat out int k;flat out float sd;out float dep;
void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;N=mat3(modelMatrix)*normal;Q=paint;k=int(kind+.5);bool cl=k==5||k>=20&&k!=23;sd=cl?floor(seed+1e-3):seed;dep=cl?max(0.,seed-sd):0.;gl_Position=projectionMatrix*viewMatrix*w;}`;
const frag = `precision highp float;in vec3 P,N,Q;flat in int k;flat in float sd;in float dep;out vec4 color;
uniform vec3 pal[8],light,fogC;uniform vec2 fogR,look;uniform float who,dawn,storm,rimGain,shut,talk,expo;uniform int mood,tone;
// a bean with a look: colours of the added pieces, garment number, details, face details
uniform vec3 alt[8];uniform int garment,bottom,printK,noseK,glass;uniform float flush;uniform vec3 skinTint;uniform bool scary;uniform bool warm,strands;uniform sampler2D logo;uniform bool paper,tie,lashes,beard,stache,freckle,straps,lanyard;
#define sat(x) clamp(x,0.,1.)
#define sq(x) ((x)*(x))
const vec3 gold=vec3(1.,.817,.53),ink=vec3(.141,.083,.167);
float bar(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*sat(dot(p-a,d)/dot(d,d)));}
// edges one pixel soft: the reference supersamples, a Remotion frame does not
float px;float on(float d){return 1.-smoothstep(-px,px,d);}
${FABRIC_HEAD}
vec3 warmSkin(vec2 p){float h=p.y/.47+.5*p.x;return skinTint*mix(mix(vec3(.988,.839,.639),vec3(.996,.953,.714),.75*smoothstep(0.,.75,h)),vec3(.992,.812,.62),smoothstep(-.2,-.8,h));}
vec3 beanFace(vec2 p,vec3 c){
 float side=sign(p.x);vec2 q=vec2(abs(p.x),p.y);vec3 eyeInk=pal[6],lips=pal[7],skin=warm?warmSkin(p):pal[0];
 vec2 e=q-vec2(.148,-.014);
 if(stache){vec2 b=vec2(q.x-.058,p.y+.122+.5*q.x*q.x*4.);c=mix(c,pal[3],on((length(b*vec2(.8,2.1))-.062)*.5));}bool worried=mood==2||mood==6,knit=who==14.,own=who==20.;
 float slope=worried?-.38:mood==7?.62:mood==4?.43:mood==8?-.05:.19,lift=mood==8?.02:0.;
 c=mix(c,eyeInk,on(bar(e,vec2(-.076,.125+lift-.076*slope),vec2(.074,.125+lift+.074*slope))-.015));
 if(mood==8&&shut<.5){c=mix(c,eyeInk,on(abs(e.y-.03+7.*e.x*e.x)-.015)*on(abs(e.x)-.072));}
 else if(mood==5||mood==3||shut>.72){float y=mood==3?abs(e.y):e.y;c=mix(c,eyeInk,on(abs(y-.018+.46*e.x*(mood==3?1.:.35))-.014)*on(abs(e.x)-.07));}
 else{
  float d=length(e*vec2(1.,.91));vec3 under=c;
  if(worried||knit||who==15.||own){c=mix(c,eyeInk,on(d-.094));c=mix(c,vec3(1.),on(d-.071));}
  vec2 pupil=e+vec2(.011*side,.008)-vec2(look.x*side,look.y)*.024;
  c=mix(c,eyeInk,on(length(pupil*vec2(1.,.78))-.047));c=mix(c,vec3(1.),on(length(pupil-vec2(-.009*side,.024))-.014));
  bool lid=mood==4||mood==7||(!worried&&who!=16.);
  // the lid also carries the blink: it comes down over the same eye instead of swapping the drawing
  if(lid||shut>.02){float s=lid?slope:0.,y=e.y-(lid?.018:.1)-s*e.x+shut*(lid?.085:.17);c=mix(c,skin,on(-y)*on(d-.103));c=mix(c,eyeInk,on(abs(y)-.014)*on(abs(e.x)-.093)*on(d-.115));}
 }
 if(knit){vec2 n=(p+vec2(0.,.079))*vec2(.8,1.);c=mix(c,lips,on(length(n)-.032));c=mix(c,vec3(.93,.52,.27),on(length(n)-.021));
  c=mix(c,vec3(.71,.248,.126),on(length(vec2(mod(q.x-.007,.038)-.019,q.y+.108+.011*cos(85.*q.x)))-.009)*on(abs(q.x-.268)-.054));}
 if(who==15.||own&&noseK==1)c=mix(c,lips,on(bar(p,vec2(.005,-.044),vec2(-.013,-.106))-.009));
 if(own){
  if(noseK==2){vec2 n=(p+vec2(0.,.079))*vec2(.85,1.);c=mix(c,mix(skin*.62,lips,.25),on(length(n)-.027));c=mix(c,mix(skin,pal[5],.55),on(length(n)-.018));}
  if(freckle)c=mix(c,skin*vec3(.62,.45,.40),on(length(vec2(mod(q.x-.007,.038)-.019,q.y+.108+.011*cos(85.*q.x)))-.008)*on(abs(q.x-.268)-.054));
  if(lashes){float u=mood==5||mood==3||mood==8||shut>.72?-.045:0.;c=mix(c,eyeInk,on(min(bar(e,vec2(.082,.047+u),vec2(.128,.083+u)),bar(e,vec2(.094,.018+u),vec2(.142,.036+u)))-.0085));}
  if(glass>0){vec3 fr=alt[7];vec2 g=q-vec2(.152,-.018);float d=glass==1?length(g)-.128:length(max(abs(g)-vec2(.088,.062),0.))-.045;
   if(glass==3){c=mix(c,vec3(.10,.09,.16)+.22*on(abs(g.x+.55*g.y)-.02),on(d));}else c=mix(c,vec3(1.),.10*on(d));
   c=mix(c,fr,on(abs(d)-.011));c=mix(c,fr,on(bar(q,vec2(0.,.012),vec2(.028,.006))-.010));c=mix(c,fr,on(bar(q,vec2(.283,.012),vec2(.46,.045))-.010));}
 }
 vec3 tongue=vec3(.90,.36,.36);
 if(mood==8||talk>.04&&mood!=2){ // open mouth: laugh and speech share one shape, so talking never pops
  float o=max(talk,mood==8?.75:0.),wd=mix(.085,mood==8?.135:.1,o),y=p.y+.172,h=.03+.105*o;
  float top=y-.012+(mood==1||mood==8?-1.1:.9)*q.x*q.x,ell=length(vec2(p.x/wd,min(y,0.)/h));
  float m=on(top)*on((ell-1.)*.05);c=mix(c,lips,m);c=mix(c,tongue,on((length(vec2(p.x/(wd*.72),(y+h)/(h*.5)))-1.)*.05)*on((ell-.9)*.05));
  if(mood==1||mood==8)c=mix(c,vec3(1.),on(top+.012)*on(-(y+.022))*on((ell-.86)*.05));
 }else if(mood==2||mood==3){float o=mood==2?1.+.35*talk:1.;c=mix(c,lips,on(length((p+vec2(0.,.199))*vec2(1.,.84))-.061*o));if(mood==2)c=mix(c,tongue,on(length((p+vec2(0.,.228))*vec2(.8,1.))-.026*o));}
 else if(mood==1||mood==5){float y=p.y+.17-.065*p.x;
  if(knit)c=mix(c,lips,on(abs(y+.044-4.*q.x*q.x)-.013)*on(q.x-.108));
  else{c=mix(c,lips,on(q.x-.143)*on(y-.014)*on(4.65*q.x*q.x-.084-y));c=mix(c,vec3(1.),on(y+.009)*on(4.65*q.x*q.x-.059-y));}}
 else c=mix(c,lips,on(q.x-.087)*on(abs(p.y+.195+(mood==6||mood==7?3.:0.)*q.x*q.x)-.012));
 return c;}
// a ghost's face: ashen skin that dies away to black, two hollow eyes of different size with a small red light in each, black tears, a grin torn to the cheeks
float h1(float x){return fract(sin(x*91.7)*437.5);}
vec3 scaryFace(vec2 p,vec3 c){
 c*=mix(1.,.22,smoothstep(.20,.46,length(p*vec2(1.,.92)+vec2(0.,.02))));vec3 dark=vec3(.035,.012,.03);
 for(int i=0;i<7;i++){float f=float(i),a=.35+f*.9,s=h1(f+2.);vec2 d=vec2(cos(a),sin(a)),n=vec2(-d.y,d.x),q=p-vec2(0.,.03);float t=dot(q,d),w=dot(q,n)+.018*sin(t*38.+f*3.)+.010*sin(t*91.);c=mix(c,c*.35,on(abs(w)-.006*(1.-t))*step(.20+.08*s,t)*step(t,.47));} // cracks
 for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 o=i==0?vec2(-.155,.055):vec2(.150,.085);float r=i==0?.118:.092;vec2 e=p-o;
  float an=atan(e.y,e.x),d=length(e*vec2(1.,.86+.10*s))-r-.007*sin(an*3.+s)-.0025*sin(an*13.);
  c=mix(c,c*.30,1.-smoothstep(-.01,.075,d));
  for(int j=0;j<3;j++){float x=(float(j)-1.)*.045+.012*s,len=.13+.11*h1(float(j)+3.*s+5.);c=mix(c,dark,on(abs(e.x-x-.006*sin(e.y*40.))-.0095*sat(1.2+(e.y+r)/len))*step(e.y,0.)*step(-r-len,e.y));}
  c=mix(c,dark,on(d));
  vec2 u=e-vec2(look.x,look.y)*.045;float g=length(u),open=1.-shut;c+=vec3(1.,.10,.03)*.55*exp(-g*g*700.)*open*on(d);c=mix(c,vec3(1.,.16,.07),on(g-.021)*open);c=mix(c,vec3(1.,.86,.55),on(g-.009)*open);
 }
 c=mix(c,dark,on(length((vec2(abs(p.x),p.y)-vec2(.020+.18*(p.y+.06),-.062))*vec2(1.6,.62))-.015));
 float o=max(talk,mood==2?1.:mood==8?.8:mood==7?.65:mood==1||mood==5?.45:mood==3?.25:.3),W=mood==2?.27:.335,x=p.x/W,k=sat(1.-x*x),up=mood==6?-.05:.115;
 float top=-.165+up*x*x+.012*sin(p.x*23.),H=(.095+.115*o)*pow(k,.55),bot=top-H,m=max(max(p.y-top,bot-p.y),abs(p.x)-W);
 c=mix(c,dark,on(m-.014)); vec3 in_=mix(vec3(.20,.01,.03),dark,sat((top-p.y)/max(H,.01)));c=mix(c,in_,on(m));
 for(int j=0;j<2;j++){float N=.068+.012*float(j),q=p.x/N+.5*float(j)+20.,id=floor(q),f=abs(fract(q)-.5)*2.,L=H*(j==0?.80:.62)*(.62+.38*h1(id+7.*float(j))),y=j==0?top-p.y:p.y-bot,t=y-L*(1.-pow(f,1.25));
  float tooth=on(t*.55+.001)*on(m);c=mix(c,dark,on(t*.55-.006)*on(m));vec3 iv=mix(vec3(.93,.88,.70),vec3(.60,.43,.24),sat(1.-y/max(L,.01))*.75);c=mix(c,iv,tooth);}
 return c;}
float rect(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;return max(d.x,d.y);}
float ring(float d,float w){return on(abs(d)-w);}
/** pattern of a tee, dress or skirt */
vec3 printed(vec3 b,vec3 t,vec2 p,float a){
 if(printK==1){vec2 g=vec2(a*2.6,p.y*9.);g.x+=.5*mod(floor(g.y),2.);return mix(b,t,1.-smoothstep(.20,.27,length(fract(g)-.5)));}
 if(printK==3){float u=step(.5,fract(a*1.6)),v=step(.5,fract(p.y*5.));return mix(b,t,.32*(u+v));}
 return b;}
vec3 tieOn(vec3 c,vec2 p,float lo){vec3 t=alt[0];float w=.030+.034*sat((1.-p.y)*2.);float d=max(abs(p.x)-(p.y<lo+.06?w*(p.y-lo)/.06:w),lo-p.y);d=min(d,rect(p,vec2(0.,1.0),vec2(.042,.045)));c=mix(c,ink,on(d-.011));return mix(c,mix(t,t*.72,step(.62,fract((p.y+p.x*.8)*7.))*.8),on(d));}
/** an open front: shirt and tie in a V, ink-edged lapels */
vec3 jacket(vec3 b,vec3 shirt,vec2 p,float low,float slope,bool coat){
 float v=abs(p.x)-(coat?max(.055,(p.y-low)*slope):(p.y-low)*slope);vec3 c=b;
 float lap=v-(.05+.055*sat((p.y-low)*2.));bool up=coat?p.y>low:p.y>low-.02;opn(v);
 if(up){lay(lap);c=mix(c,mix(b,vec3(1.),.10),on(lap));c=mix(c,ink,ring(lap,.0065));}
 vec3 s=shirt;if(tie)s=tieOn(s,p,low+.03);else s=mix(s,ink,on(abs(p.x)-.005)*.7);
 c=mix(c,ink,on(v-.012));c=mix(c,s,on(v));return c;}
const vec3 cream0=vec3(.97,.90,.72);float threads0(float d,float along,float w){float e=max(w,px*.9);return (1.-smoothstep(e*.6,e,abs(d)))*smoothstep(.22,.28,fract(along*15.))*(1.-smoothstep(.94,1.,fract(along*15.)));}
/** a woven check, drawn flat: two dark bands and a thin light line */
vec3 checked(vec3 b,vec2 q){q/=.155;vec2 f=abs(fract(q+.5)-.5),w=min(vec2(.12),fwidth(q)*.9+.004),d=1.-smoothstep(.16-w,.16+w,f),t=1.-smoothstep(.026-w*.5,.026+w*.5,abs(f-.335));b=mix(b,alt[7],.50*(d.x+d.y));return mix(b,cream0,.66*max(t.x,t.y));}
vec3 outfit(){
 vec3 b=pal[1],in_=pal[2],ac=alt[0],bt=alt[1],mt=alt[3];vec2 p=Q.xy;float a=atan(Q.x,Q.z);bool front=Q.z>0.;vec3 c=b;float ax=abs(p.x);int g=garment;
 // 0 tee 1 shirt 2 suit 3 labcoat 4 scrubs 5 hoodie 6 stripes 7 uniform 8 chef 9 hivis 10 overalls 11 apron 12 cardigan 13 pinafore 14 jersey 15 explorer 16 firecoat 17 jumpsuit 18 dress 19 blouse 20 raincoat 21 robe
 if(g==0){c=printed(b,in_,p,a);c=mix(c,in_,on(.965-p.y));if(front&&printK==2){vec2 d=p-vec2(0.,.62);float t=abs(fract(atan(d.x,d.y)/1.2566+.5)-.5)*2.;c=mix(c,in_,on(length(d)-.13*.45/(.45*cos(.6283*t)+.62*sin(.6283*t)+1e-4)*1.));}if(front&&printK==4){vec2 d=p-vec2(0.,.62);c=mix(c,in_,on(length(d*vec2(1.,1.))-.13));c=mix(c,b,on(rect(d,vec2(.01,0.),vec2(.02,.075))));}}
 else if(g==1){if(front){c=mix(c,ink,on(abs(p.x)-.005)*.55);float bu=length(vec2(p.x-.03,mod(p.y,.17)-.085));c=mix(c,vec3(1.),on(btn(bu-.014)));lay(max(max(.90-p.y,ax-.20),-(ax-(p.y-.86)*.55)));float col=abs(p.x)*.75+(p.y-1.0);c=mix(c,mix(b,vec3(1.),.35),on(.90-p.y+0.*col)*on(ax-.20)*on(-(ax-(p.y-.86)*.55)));if(tie)c=tieOn(c,p,.36);c=mix(c,ink,ring(pkt(rect(p,vec2(.2,.68),vec2(.058,.062))),.005)*.7);}}
 else if(g==2){if(front){c=jacket(b,in_,p,.42,.36,false);if(p.y<.42){c=mix(c,ink,on(abs(p.x-.012)-.0055));c=mix(c,ink,on(length(p-vec2(.045,.34))-.019));}c=mix(c,ac,on(rect(p,vec2(.225,.70),vec2(.045,.018))));c=mix(c,ink,ring(rect(p,vec2(ax==p.x?.22:-.22,.27),vec2(.07,.008)),.004));}}
 else if(g==3){if(front){c=jacket(b,in_,p,.36,.34,true);c=mix(c,ink,ring(pkt(rect(p,vec2(.225,.62),vec2(.062,.066))),.0055));c=mix(c,ac,on(rect(p,vec2(.215,.70),vec2(.010,.045))));c=mix(c,vec3(.2,.35,.8),on(rect(p,vec2(.245,.695),vec2(.009,.04))));c=mix(c,ink,ring(pkt(rect(p,vec2(sign(p.x)*.235,.27),vec2(.06,.06))),.005)*.8);}}
 else if(g==4){if(front){float v=ax-(p.y-.76)*.62;opn(v);c=mix(c,ink,on(v-.030));c=mix(c,in_,on(v-.018));c=mix(c,pal[0],on(v+.012));c=mix(c,ink,ring(pkt(rect(p,vec2(.2,.58),vec2(.07,.075))),.0055));c=mix(c,vec3(1.),on(rect(p,vec2(-.19,.66),vec2(.058,.034))));c=mix(c,ac,on(rect(p,vec2(-.19,.68),vec2(.058,.013))));}if(p.y<.12)c*=.82;}
 else if(g==5){if(front){float k=max(abs(p.x)-.23+.35*max(0.,p.y-.27),abs(p.y-.27)-.12);c=mix(c,b*.80,on(k));c=mix(c,ink,ring(pkt(k),.0055));c=mix(c,in_,on(bar(vec2(ax,p.y),vec2(.06,.97),vec2(.075,.74))-.011));if(printK==2)c=mix(c,in_,on(length(p-vec2(0.,.60))-.085));}if(p.y<.11)c=b*.7;}
 else if(g==6)c=mix(b,in_,smoothstep(-px*29.,px*29.,sin(29.*p.y)));
 else if(g==7){if(front){if(tie)c=tieOn(c,p,.38);c=mix(c,ink,on(abs(p.x)-.005)*(tie?0.:.6));for(int i=0;i<2;i++){float s=i==0?1.:-1.;float pk=rect(p,vec2(.185*s,.60),vec2(.066,.07));pkt(pk);c=mix(c,b*.86,on(pk));c=mix(c,ink,ring(pk,.005));c=mix(c,ink,on(rect(p,vec2(.185*s,.645),vec2(.066,.004))));}
   vec2 d=p-vec2(.19,.77);c=mix(c,ink,on(length(d*vec2(1.1,.95))-.058));c=mix(c,mt,on(length(d*vec2(1.1,.95))-.045));c=mix(c,vec3(1.),on(length(d)-.015));c=mix(c,mt,on(rect(p,vec2(-.19,.74),vec2(.05,.013))));}
  if(p.y>.93&&ax>.17)c=mix(c,mt,step(.5,fract(p.x*14.)));}
 else if(g==8){if(front){float d=p.x+.10-.22*max(0.,p.y-.75);c=mix(c,ink,on(abs(d)-.0055)*step(.12,p.y));for(int i=0;i<4;i++){float y=.30+.16*float(i);c=mix(c,ac,on(btn(length(vec2(abs(p.x-.02)-.115,p.y-y))-.021)));}}if(p.y>.95)c=mix(vec3(1.),ac,.0);}
 else if(g==9){c=mix(in_,b,front?on(.045-ax)*(1.-on(.25-ax)*on(.80-p.y)):1.);float band=min(abs(p.y-.36),abs(p.y-.62))-.045;c=mix(c,mix(vec3(.93,.95,.90),b,on(-(band+.030))*0.),on(band)*(front?on(.045-ax):1.));c=mix(c,ink,ring(band,.005)*(front?on(.045-ax):1.)*.6);if(front)c=mix(c,ink,on(abs(ax-.045)-.006));}
 else if(g==10){c=in_;if(printK==3)c=mix(in_,in_*.62,.5*(step(.5,fract(a*2.2))+step(.5,fract(p.y*6.))));float bib=front?min(p.y-.34,rect(p,vec2(0.,.5),vec2(.215,.27))):p.y-.40;float st=max(abs(ax-.18)-.034,.6-p.y);bib=min(bib,st);lay(bib);c=mix(c,ink,on(bib-.012));c=mix(c,b,on(bib));if(front){c=mix(c,mt,on(length(vec2(ax-.18,p.y-.735))-.024));c=mix(c,ink,ring(pkt(rect(p,vec2(0.,.60),vec2(.095,.075))),.0055));}}
 else if(g==11){c=in_;if(front){float bib=min(rect(p,vec2(0.,.55),vec2(.20,.24)),max(p.y-.40,ax-.33));float st=max(abs(ax-.165)-.02,.7-p.y);bib=min(bib,st);lay(bib);c=mix(c,ink,on(bib-.012));c=mix(c,b,on(bib));c=mix(c,ink,ring(pkt(rect(p,vec2(0.,.26),vec2(.13,.09))),.0055));}else c=mix(c,b,on(abs(p.y-.37)-.03));}
 else if(g==12){c=b*(.93+.07*sin(p.y*120.));if(front){float v=ax-max(.0,(p.y-.36)*.40);if(p.y>.36)opn(v);c=mix(c,b*.72,on(v-.045));c=mix(c,ink,on(v-.008));vec3 s=in_;if(tie)s=tieOn(s,p,.44);c=mix(c,s,on(v));c=mix(c,mt,on(length(vec2(p.x-.0,mod(p.y,.13)-.065))-.017)*step(p.y,.36));}if(p.y<.09)c=b*.72;}
 else if(g==13){c=b;if(front){float v=ax-(p.y-.66)*.68;opn(v);c=mix(c,ink,on(v-.012));vec3 s=in_;if(tie)s=tieOn(s,p,.70);c=mix(c,s,on(v));c=mix(c,mt,on(length(p-vec2(-.18,.60))-.034));}c=mix(c,in_,on(-(ax-.27))*on(.86-p.y));c=mix(c,ink,on(abs(p.y-.235)-.022)*.65);}
 else if(g==14){float sd=abs(abs(a)-1.5708);c=mix(c,in_,on(sd-.16));if(front){float v=ax-(p.y-.90)*.9;c=mix(c,in_,on(v-.03));vec2 d=p-vec2(0.,.56);float n=min(rect(d,vec2(-.07,0.),vec2(.022,.115)),min(rect(vec2(d.x,abs(d.y)),vec2(.065,.097),vec2(.055,.019)),min(rect(d,vec2(.065,0.),vec2(.05,.017)),rect(d,vec2(.105,0.),vec2(.018,.115)))));c=mix(c,in_,on(n));}}
 else if(g==15){if(front){float v=ax-(p.y-.80)*.6;c=mix(c,in_,on(v));c=mix(c,ink,ring(v,.006));c=mix(c,ink,on(abs(p.x)-.005)*step(p.y,.8)*.7);for(int i=0;i<2;i++){float s=i==0?1.:-1.;float pk=rect(p,vec2(.19*s,.60),vec2(.075,.075));pkt(pk);c=mix(c,b*.84,on(pk));c=mix(c,ink,ring(pk,.0055));c=mix(c,mt,on(length(p-vec2(.19*s,.645))-.014));}}}
 else if(g==16){float band=min(abs(p.y-.33),abs(p.y-.72))-.055;c=mix(c,in_,on(band));c=mix(c,vec3(.93,.95,.95),on(band+.034));if(front){c=mix(c,ink,on(abs(p.x)-.007));for(int i=0;i<3;i++)c=mix(c,mt,on(rect(p,vec2(0.,.22+.30*float(i)),vec2(.055,.017))));}if(p.y>.95)c=in_;}
 else if(g==17){if(front){c=mix(c,mt,on(abs(p.x)-.012));c=mix(c,ink,ring(abs(p.x)-.02,.004));vec2 d=p-vec2(.19,.70);c=mix(c,ac,on(length(d)-.062));c=mix(c,in_,on(length(d-vec2(.01,.0))-.032));c=mix(c,in_,on(rect(p,vec2(-.19,.72),vec2(.075,.03))));}if(p.y>.94)c=in_;if(abs(p.y-.24)<.03)c=mix(in_,ink,.25);}
 else if(g==18){c=printed(b,in_,p,a);if(front){float v=length((p-vec2(0.,1.06))*vec2(1.,1.1))-.17;c=mix(c,in_,on(v-.02));c=mix(c,pal[0],on(v));}c=mix(c,ac,on(abs(p.y-.27)-.032));c=mix(c,ink,ring(abs(p.y-.27)-.032,.005));}
 else if(g==19){if(front){float col=max(.86-p.y,abs(ax-.10)-.09-.3*(p.y-.86));lay(col);c=mix(c,in_,on(col));c=mix(c,ink,ring(col,.005));c=mix(c,ink,on(abs(p.x)-.004)*.5*step(p.y,.86));c=mix(c,mt,on(length(vec2(p.x-.0,mod(p.y,.15)-.075))-.013)*step(p.y,.84));}}
 else if(g==20){if(front){c=mix(c,ink,on(abs(p.x-.03)-.0055));for(int i=0;i<4;i++)c=mix(c,in_,on(btn(length(p-vec2(-.03,.18+.2*float(i)))-.022)));c=mix(c,ink,ring(rect(p,vec2(sign(p.x)*.21,.30),vec2(.07,.008)),.005));}if(p.y>.93)c=mix(b,vec3(1.),.18);}
 else if(g==21){if(front){float v=ax-.05-.10*sat(p.y-.4);c=mix(c,ac,on(v));c=mix(c,ink,ring(v,.006));c=mix(c,ink,on(abs(p.x)-.005));}}
 // the period costumes: 22 frock 23 waistcoat 24 bodice 25 artisan 26 duster 27 western 28 railman
 else if(g==22){if(front){float v=ax-(.085+.075*sq(1.-p.y));opn(v+.012);vec3 s=in_;s=mix(s,mt,on(p.y<.62?btn(length(vec2(p.x,mod(p.y-.02,.155)-.0775))-.021):9.));float cv=max(max(abs(p.x)-.115+.02*cos(p.y*42.),.66-p.y-.05*cos(p.x*24.)),p.y-1.2);s=mix(s,ink,on(cv-.012));s=mix(s,vec3(.97,.96,.98),on(cv));s=mix(s,ink,ring(p.y-.835+.45*ax,.005)*on(cv));
   c=mix(c,mt,on(v-.026));c=mix(c,s,on(v));for(int i=0;i<4;i++){float y=.27+.165*float(i),x0=.12+.075*sq(1.-y);c=mix(c,mt,on(bar(vec2(ax,p.y),vec2(x0,y),vec2(.235,y))-.0075)*step(0.,v));c=mix(c,mt,on(btn(length(vec2(ax-.245,p.y-y))-.022)));}}else c=mix(c,ink,on(ax-.005)*step(p.y,.6)*.8);if(p.y>.955)c=mix(c,vec3(.97,.96,.98),front?on(ax-.2):1.);}
 else if(g==23){if(front){float v=ax-(p.y-.60)*.42;opn(v);c=mix(c,ink,on(v-.013));c=mix(c,mix(vec3(.98,.97,.95),vec3(.80,.79,.86),smoothstep(.0,.12,p.x)),on(v));float bw=max(ax-.105,abs(p.y-.945)-.012-.42*ax);c=mix(c,ink,on(bw));c=mix(c,ink,on(length(p-vec2(0.,.945))-.026));c=mix(c,ink,on(abs(p.x)-.004)*step(p.y,.60)*step(.1,p.y));
   for(int i=0;i<4;i++){float d=btn(length(p-vec2(0.,.175+.125*float(i)))-.021);c=mix(c,ink,on(d-.008));c=mix(c,mt,on(d));}
   for(int i=0;i<2;i++){float s=i==0?1.:-1.;c=mix(c,ink,on(rect(p,vec2(.205*s,.36),vec2(.058,.007))));c=mix(c,ink,on(rect(p,vec2(.205*s,.63),vec2(.050,.006))));}
   float ch=p.x>0.?p.y-(.375-.085*sin(sat(p.x/.205)*3.14159)):9.;float lk=on(abs(ch)-.013)*step(p.x,.205);c=mix(c,ink,on(abs(ch)-.020)*step(p.x,.205));c=mix(c,mt*(.72+.45*step(.42,fract(p.x*34.))),lk);}
  if(p.y<.10)c=mix(ink*1.3,ink,on(abs(p.y-.095)-.006));}
 else if(g==24){if(front){float v=max(ax-.055-.055*sat((p.y-.56)*2.4),.56-p.y);opn(v);c=mix(c,ink,on(v-.012));c=mix(c,vec3(.97,.96,.94),on(v));float nk=length((p-vec2(0.,1.07))*vec2(1.,1.35))-.18;c=mix(c,ink,on(nk-.013));c=mix(c,pal[0],on(nk));for(int i=0;i<3;i++)c=mix(c,ink,on(btn(length(p-vec2(0.,.27+.105*float(i)))-.023)));}else for(int i=0;i<5;i++)c=mix(c,ink,on(bar(p,vec2(-.05,.35+.1*float(i)),vec2(.05,.40+.1*float(i)))-.005));}
 else if(g==25){vec3 leather=ac;if(front){float v=ax-.075-.10*sat((p.y-.40)*1.5);opn(v);c=mix(c,ink,on(v-.013));c=mix(c,vec3(.97,.96,.94),on(v));}
   float ap=front?max(p.y-.50,ax-.31+.10*p.y):p.y-.12,sr=max(abs(ax-.205)-.026,.48-p.y);c=mix(c,ink,on(sr-.011));c=mix(c,mix(leather,cream0,.35),on(sr));c=mix(c,cream0,threads0(ax-.205,p.y,.0055)*on(sr));if(front)lay(ap);c=mix(c,ink,on(ap-.013));c=mix(c,leather,on(ap));
   if(front){float dn=on(ap);vec2 q=p-vec2(-.17,.25);float sm=min(bar(q,vec2(-.045,.055),vec2(.03,-.045)),bar(q,vec2(.005,.07),vec2(.065,-.025)));c=mix(c,alt[7],on(sm-.013-.004*sin(q.y*60.))*dn);q=p-vec2(.17,.20);sm=min(bar(q,vec2(-.06,.03),vec2(.055,.055)),bar(q,vec2(-.055,-.025),vec2(.03,-.005)));c=mix(c,alt[7],on(sm-.012-.004*sin(q.x*60.))*dn);for(int i=0;i<3;i++)c=mix(c,ink,on(btn(length(p-vec2(0.,.17+.125*float(i)))-.023)));c=mix(c,mt,on(rect(vec2(ax,p.y),vec2(.205,.505),vec2(.030,.022))));}}
 else if(g==26){if(front){float v=ax-.150-.05*sq(p.y-.5);opn(v);c=mix(c,ink,on(v-.014));c=mix(c,cream0,threads0(v-.052,p.y,.0060)*step(.0,v));c=mix(c,in_,on(v));c=mix(c,ink,on(rect(vec2(ax,p.y),vec2(.285,.47),vec2(.045,.007))));for(int i=0;i<2;i++){float d=btn(length(p-vec2(.225,.36+.17*float(i)))-.024);c=mix(c,ink,on(d-.008));c=mix(c,mt,on(d));}
   float bl=max(abs(p.y-.155)-.050,v);c=mix(c,ink,on(bl-.010)*step(v,.0));c=mix(c,vec3(.40,.24,.15),on(bl));float bk=length((p-vec2(0.,.155))*vec2(.72,1.))-.066;c=mix(c,ink,on(bk-.010));c=mix(c,mt,on(bk));c=mix(c,mt*.72,ring(bk+.022,.005));}
  else c=mix(c,cream0,threads0(p.y-.80,a*.33,.0055));}
 else if(g==27){float yk=p.y-(front?.80-.10*sat(1.-ax*4.):.76);c=mix(c,b*.82,on(-yk));c=mix(c,ink,on(abs(yk)-.007));float fr=fract(a*4.6);c=mix(c,cream0,on(max(abs(fr-.5+.12*sin(p.y*60.))-.13,abs(yk+.045)-.036)*.14));if(front){c=mix(c,ink,on(abs(p.x)-.004)*step(yk,0.)*.5);for(int i=0;i<3;i++){float d=btn(length(p-vec2(0.,.31+.165*float(i)))-.023);c=mix(c,ink,on(d-.010));c=mix(c,vec3(1.),on(d));}}
  if(p.y<.225){c=p.y>.212?ink:vec3(.27,.22,.23);c=mix(c,cream0,threads0(abs(p.y-.13)-.062,a*.33,.0052));float bx=fract(a*3.2)-.5;if(abs(a)>.42&&p.y>.09)c=mix(c,mt,on((abs(bx)-.20)*.10));if(front){float bk=length(p-vec2(0.,.13))-.072;c=mix(c,ink,on(bk-.011));c=mix(c,mt,on(bk));vec2 d=p-vec2(0.,.13);float t=abs(fract(atan(d.x,d.y)/1.2566+.5)-.5)*2.;c=mix(c,ink,on(length(d)-.046*.45/(.45*cos(.6283*t)+.62*sin(.6283*t)+1e-4)));}}}
 else if(g==28){if(front){for(int i=0;i<2;i++){float s=i==0?1.:-1.,d=abs(p.x-.115*s)-.024;c=mix(c,ink,on(d));c=mix(c,cream0*.8,threads0(p.x-.115*s,p.y,.0055));}for(int i=0;i<3;i++){float d=btn(length(p-vec2(0.,.27+.16*float(i)))-.022);c=mix(c,ink,on(d-.009));c=mix(c,vec3(.93,.95,1.),on(d));}
   float pk=pkt(rect(p,vec2(.235,.62),vec2(.055,.058)));c=mix(c,b*.86,on(pk));c=mix(c,ink,ring(pk,.006));c=mix(c,mt,on(rect(vec2(ax,p.y),vec2(.115,.185),vec2(.034,.020))));
   float nk=max(ax-(p.y-.70)*.62,.70-p.y);c=mix(c,ink,on(nk-.012));vec2 g2=p*16.;g2.x+=.5*mod(floor(g2.y),2.);c=mix(c,mix(ac,vec3(1.),1.-smoothstep(.17,.24,length(fract(g2)-.5))),on(nk));}if(p.y>.95)c=ac;if(p.y<.15)c=p.y>.135?ink:vec3(.36,.24,.19);}
 // the main character's 90s clothes, worn like everybody's: 29 open check shirt over the channel tee, 30 colour-block anorak, 31 denim vest over the channel tee
 else if(g==29||g==31){bool den=g==31;c=den?b:checked(b,vec2(a*.36,p.y));if(front){float v=ax-(.158+.030*p.y);opn(v);vec3 t=in_;float nk=length((p-vec2(0.,1.07))*vec2(1.,1.30))-.17;t=mix(t,t*vec3(.80,.79,.88),on(nk-.030));t=mix(t,ink,on(nk-.011));t=mix(t,pal[0],on(nk));vec4 l=texture(logo,vec2((p.x+.150)/.300,.25+.75*(p.y-.455)/.300));if(abs(p.x)<.150&&abs(p.y-.605)<.150)t=mix(t,l.rgb,l.a);t*=1.-.20*on(-v-.030)*step(0.,p.x)*0.;t=mix(t*vec3(.80,.78,.88),t,on(v+.022));
   float bl=abs(p.y-.115)-.040;t=mix(t,ink,on(bl-.011));t=mix(t,vec3(.36,.22,.14),on(bl));t=mix(t,ink,on(rect(p,vec2(0.,.115),vec2(.050,.050))));t=mix(t,mt,on(rect(p,vec2(0.,.115),vec2(.040,.040))));t=mix(t,vec3(.36,.22,.14),on(rect(p,vec2(0.,.115),vec2(.020,.020))));if(p.y<.075)t=bt;
   float lp=max(max(.80-p.y,v-.085+.42*(1.-p.y)*0.),-(v+0.))+0.;float lap=max(v-.105*sat((p.y-.70)*4.5),.70-p.y);lay(lap);c=mix(c,ink,on(lap-.012)*on(-v));c=mix(c,den?b*1.18:checked(b*1.10,vec2(p.x*.8+p.y*.6,p.y*.8-p.x*.6)),on(lap));
   if(den){c=mix(c,cream0,threads0(v-.030,p.y,.0055)*step(p.y,.70));float pk=rect(vec2(ax,p.y),vec2(.262,.565),vec2(.052,.062));c=mix(c,b*.88,on(pk));c=mix(c,ink,ring(pk,.006));c=mix(c,ink,on(abs(p.y-.590)-.004)*on(pk));c=mix(c,mt,on(btn(length(vec2(ax-.262,p.y-.572))-.013)));
     vec2 d=p-vec2(.262,.345);float sm=length(d)-.046;c=mix(c,ink,on(sm-.010));c=mix(c,vec3(1.,.84,.16),on(sm));c=mix(c,ink,on(length(vec2(abs(d.x)-.016,d.y-.012))-.0075));c=mix(c,ink,on(abs(length(d-vec2(0.,.004))-.026)-.005)*step(d.y,-.004));}
   else{for(int i=0;i<4;i++){float d=btn(length(p-vec2(-(.158+.030*p.y)-.030,.20+.15*float(i)))-.0155);c=mix(c,ink,on(d-.008));c=mix(c,vec3(.98,.95,.86),on(d));}float pk=pkt(rect(p,vec2(.258,.56),vec2(.048,.056)));c=mix(c,checked(b*.92,p.yx),on(pk));c=mix(c,ink,ring(pk,.0055));}
   c=mix(c,ink,on(v-.012));c=mix(c,t,on(v));}
  else if(den){c=mix(c,ink,on(abs(p.y-.78)-.005));c=mix(c,cream0,max(threads0(p.y-.76,a*.33,.0055),threads0(abs(ax-.17-.05*p.y)-.0,p.y,.0055)*step(p.y,.76)));}
  if(p.y>.965&&!(front&&ax<.17))c=mix(c,ink,on(abs(p.y-.965)-.006));if(den&&p.y<.10)c=mix(b*.82,ink,on(abs(p.y-.098)-.006));}
 else if(g==30){float z=p.y+.055*(front?1.:-1.)*(abs(fract(a*1.35+.25)-.5)*4.-1.);float up=.690-z,lo=z-.420;c=mix(in_,ac,on(up));c=mix(c,b,on(lo));c=mix(c,mt,on(abs(z-.390)-.020));c=mix(c,ink,on(min(min(abs(z-.690),abs(z-.420)),abs(z-.360))-.006));
  if(front){vec4 l=texture(logo,vec2((p.x+.270)/.540,.25*(p.y-.482)/.138));float bd=max(ax-.270,abs(p.y-.551)-.068);if(bd<0.)c=mix(c,l.rgb,l.a);float zp=max(ax-.017,.735-p.y);c=mix(c,ink,on(zp-.010));c=mix(c,mix(vec3(.62,.64,.70),vec3(.93),step(.5,fract(p.y*30.))),on(zp));c=mix(c,ink,on(rect(p,vec2(0.,.715),vec2(.021,.036))));c=mix(c,mt,on(rect(p,vec2(0.,.715),vec2(.011,.026))));
   float pk=pkt(rect(p,vec2(0.,.235),vec2(.165,.078)));c=mix(c,b*.90,on(pk));c=mix(c,ink,ring(pk,.006));c=mix(c,ink,on(rect(p,vec2(0.,.272),vec2(.165,.005))));}
  if(p.y>.93)c=mix(ink,ac*.86,on(.942-p.y));if(p.y<.105)c=mix(ac*.86*(.86+.14*step(.5,fract(a*9.))),ink,on(abs(p.y-.102)-.006));}
 // tucked in: the waist of the trousers or skirt, with a belt
 bool tuck=g==1||g==7||g==14&&false||g==15||g==19;if(tuck&&p.y<.235){c=p.y<.165?bt:ink*1.4;if(front&&p.y>.165&&ax<.045)c=mt;}
 else if(p.y<.07&&g!=3&&g!=20&&g!=16&&g!=21&&g!=18&&g!=13&&g!=17&&g!=10&&g<22)c=mix(c,bt,step(p.y,.035));
 if(lanyard&&front){c=mix(c,ac,on(abs(ax-(p.y-.50)*.36)-.012)*step(.50,p.y));float k=rect(p,vec2(0.,.45),vec2(.062,.075));c=mix(c,ink,on(k-.009));c=mix(c,vec3(1.),on(k));c=mix(c,alt[1],on(rect(p,vec2(0.,.475),vec2(.03,.03))));c=mix(c,ink,on(rect(p,vec2(0.,.41),vec2(.04,.006))));}
 if(straps&&(front||p.y>.8)){float d=abs(ax-.215)-.034;if(p.y>.24){c=mix(c,ink,on(d-.009));c=mix(c,alt[6],on(d));}}
 return c;}
vec3 slot(float s){int i=int(s+.5);return i<8?pal[i]:alt[i-8];}
vec3 clothes(){vec3 base=pal[1],trim=pal[2];if(who==20.&&k==5)return outfit();
 if((k==24||k==20)&&garment==29&&int(sd+.5)==12)return checked(pal[1],k==24?vec2(Q.x*.075,Q.y):Q.xy);
 if(k==20||k==24)return slot(sd);
 if(k==21&&strands)return pal[3]*.5;
 if(k==21)return pal[3]*(.92+.16*sin(atan(Q.x,Q.z)*23.+Q.y*5.)*smoothstep(-.6,.3,Q.y))+(vec3(.10)+.35*pal[3])*smoothstep(.12,.46,Q.y)*smoothstep(.05,.45,Q.z);
 if(k==22){float a=atan(Q.x,Q.z);vec3 c=slot(sd);if(sd>8.5){if(garment==18)c=printed(pal[1],pal[2],Q.xy,a);else if(garment==13)c=pal[1];else if(printK==3)c=printed(c,alt[0],Q.xy,a);if(garment==24){float ap=Q.z>0.?max(abs(Q.x)-.185-.10*sat(-Q.y),-.60-Q.y):9.;c=mix(c,c*.66,on(abs(fract(a*2.55)-.5)*.14-.012));c=mix(c,ink,on(ap-.014));c=mix(c,mix(vec3(.97,.96,.99),vec3(.70,.67,.86),smoothstep(-.02,.26,Q.x)),on(ap));}if(bottom==3)c*=.86+.14*smoothstep(-.5,.4,cos(18.*a));}
  else if(garment==16){float d=abs(Q.y+.12)-.05;c=mix(c,pal[2],on(d));c=mix(c,vec3(.93,.95,.95),on(d+.032));}else if(garment==21&&Q.z>0.){float v=abs(Q.x)-.05;c=mix(c,alt[0],on(v));c=mix(c,ink,ring(v,.006));}
  else if(garment==3&&Q.z>0.)c=mix(c,ink,ring(max(abs(abs(Q.x)-.25)-.05,abs(Q.y+.02)-.055),.006)*.7);else if(garment==20&&Q.z>0.)c=mix(c,ink,on(abs(Q.x-.03)-.0055));return c;}
 if(k==6){if(who==14.)return pal[4]*(.7+.3*smoothstep(.03,.07,abs(sin(atan(Q.x,Q.z)*9.))));return pal[3]+vec3(.24,.16,.13)*smoothstep(.15,.43,Q.y)*smoothstep(.13,.5,Q.z);}
 if(k==7){vec3 c=pal[4]+.16*smoothstep(.05,.4,Q.x);if(abs(Q.x+.161)<.06&&Q.z>.27)c=abs(Q.x+.161)>.045?ink:vec3(1.,.94,.76);if(abs(Q.y-.288)<.005)c+=.25;return c;}
 if(who==13.){if(Q.z>0.){vec2 d=Q.xy-vec2(0.,.701);base=mix(base,vec3(1.,.92,.74),on(length(d)-.145));base=mix(base,trim,on(length(d)-.124)*(1.-on(abs(d.y+.031)-.012))*(1.-on(abs(d.y+.081)-.008)));}
  if(Q.y<.122)base*=.54;if(Q.y>.87&&abs(Q.x)>.21)base=vec3(1.,.89,.69);}
 else if(who==14.)base=mix(base,trim,smoothstep(-px*29.,px*29.,sin(29.*Q.y)));
 else if(who==15.){base=mix(base,vec3(.98,.874,.691),on(abs(Q.x+.68*(Q.y-.88))-.061));float sash=abs(Q.x-.52*(Q.y-.55));base=mix(base,ink,on(sash-.102));base=mix(base,trim,on(sash-.079));if(Q.y<.175)base=vec3(.708,.255,.128);if(Q.y<.15&&abs(Q.x)<.084&&Q.z>0.)base=trim;}
 if(who==16.&&(Q.y<.122||Q.y>.9))base=trim;return base;}
vec3 linear(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 unACES(vec3 c){
 const mat3 I=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
 vec3 y=clamp(inverse(O)*c,0.,.985),a=1.-.983729*y,b=.0245786-.4329510*y,d=-(.000090537+.238081*y);
 return max(vec3(0.),inverse(I)*((-b+sqrt(max(vec3(0.),b*b-4.*a*d)))/(2.*a)))*.6/expo;}
${FABRIC_GLSL}
void main(){
 vec3 V=normalize(cameraPosition-P),n=normalize(N);px=max(.0006,.75*length(fwidth(Q.xy))*.5);
 float nv=sat(dot(n,V)),nl=dot(n,light),high=pow(sat(dot(normalize(V+light),n)),46.),dist=length(cameraPosition-P);
 float rim=(1.-smoothstep(.08,.38,nv))*smoothstep(-.46,.63,nl+.17*n.y);
 vec3 edge=mix(mix(vec3(.82,.949,1.22),vec3(1.38,1.05,.62),dawn),vec3(.39,.792,1.52),storm);
 vec3 sideLight=light-V*dot(light,V);float sweep=dot(n,normalize(sideLight+vec3(0.,.001,0.)));
 float line=smoothstep(.04,.55,-sweep+.26*n.y)*(1.-smoothstep(.31+.078*storm,.47+.036*storm,nv));vec3 col=ink;
 if(k==4){
  vec2 p=Q.xy*vec2(.51,.47),q=vec2(abs(p.x),p.y);px=max(.0006,.75*max(length(dFdx(p)),length(dFdy(p))));
  col=mix(warm?warmSkin(p):pal[0],vec3(.788,.786,.922),who==13.?smoothstep(.27,.31,p.y+.043*p.x):0.);
  if(paper){ // white skin: a clear oval blush for girls, almost none for the others; anger can rise from the chin
   col=mix(col,vec3(1.,.375,.37)-vec3(.01,.165,.13)*smoothstep(-.10,-.32,p.y),flush*smoothstep(.05,-.05,p.y+.045-.16*p.x));
   col=mix(col,pal[5],(lashes?.92:.14)*(1.-flush)*(1.-smoothstep(.034,.072,length((q-vec2(.285,-.128))*vec2(.92,1.75)))));
  }else col=mix(col,pal[5],.46*exp(-sq((q.x-.285)*11.)-sq((q.y+.132)*19.)));if(beard&&Q.z>-.3){float f=q.y+.135-.55*max(0.,q.x-.2)+.03*sq(max(0.,.2-q.x)*5.);col=mix(col,pal[3],on(max(f,-(length((p+vec2(0.,.19))*vec2(1.,1.5))-.115))));}if(Q.z>.05)col=scary?scaryFace(p,col):beanFace(p,col);
  float key=smoothstep(-.49,.32,sweep+.05);vec3 sh=mix(vec3(.368,.364,.562),vec3(.432,.302,.459),dawn),kt=mix(vec3(1.09,1.016,.93),vec3(1.19,.996,.76),dawn);
  if(warm)col*=mix(vec3(.93,.855,.78),vec3(1.),smoothstep(-.85,-.15,sweep))*mix(vec3(1.),vec3(.985,.955,.91),smoothstep(-.10,-.46,Q.y));
  else if(paper)col*=mix(vec3(.875,.84,.93),vec3(1.),smoothstep(-.85,-.15,sweep))*mix(vec3(1.),vec3(.965,.935,.978),smoothstep(-.10,-.46,Q.y))*mix(vec3(1.),vec3(.95,.945,.975),smoothstep(.24,.47,Q.y));
  else col*=mix(sh,kt,key)*mix(vec3(1.),vec3(.698,.682,.831),smoothstep(.11,.47,Q.y+.04*Q.x+.05*Q.z));col+=vec3(.079,.081,.123)*sat(-n.y)*col;col=mix(col,ink,1.-smoothstep(.042,.104,nv+.034*Q.y));
 }else if(k==23){ // matte strands: each has its own tone, two soft highlights run across them, the lower layers are dark
  vec3 S=normalize(Q),HV=normalize(V+light);float far=smoothstep(4.,16.,dist/.56),t=mix(sd,.86,.55*far),v=t-.85,lit=smoothstep(-.55,.55,sweep);
  float d1=dot(normalize(S+n*(.10+.5*v)),HV),d2=dot(normalize(S+n*(-.18+.5*v)),HV),a1=pow(max(0.,1.-d1*d1),17.+30.*fract(sd*37.)),a2=pow(max(0.,1.-d2*d2),4.5),up=smoothstep(-.15,.75,nl);
  col=pal[3]*t*mix(vec3(.50,.47,.60),vec3(1.12,1.06,1.),lit);col+=up*t*(a1*(vec3(.045)+.30*pal[3])*mix(1.,.6,far)+a2*(vec3(.018)+.16*pal[3]));
 }else if(k<=7||k>=20){if(fabric){float hg;col=clothes();col=cloth(col,hg);vec3 nb=bumped(n,hg),R=normalize(cross(V,vec3(0.,1.,0.)));col=satin(col,-dot(nb,R),n.y);}else col=clothes();if(!fabric)col*=mix(vec3(.48,.462,.677),vec3(1.16,1.057,.981),smoothstep(-.63,.43,sweep));
  if(!fabric)col*=1.+.037*sin(163.*Q.y)*cos(152.*Q.x+44.*Q.z)*(1.-smoothstep(3.,10.,dist/.56))*(k>=20?.4:1.);if(k==22&&!gl_FrontFacing)col*=.34;if(k==20&&sd==11.)col+=.35*high;if(k==5){col*=1.-.25*smoothstep(.73,1.03,Q.y);if(Q.y>.998)col=ink;}
 }else{if(k==17)col=pal[3];if(k==8)/* limbs: source colour is bluer; the reference's own finish pass warms it, matched here by eye to its render */col=warm?skinTint*vec3(.955,.765,.56):paper?vec3(.305,.197,.147):sd==2.?vec3(.23,.105,.148):sd<0.?vec3(.285,.205,.262):vec3(.170,.118,.172);if(k==11)col=vec3(1.,.663,.168);if(warm&&k==8){col*=mix(vec3(.88,.82,.76),vec3(1.),smoothstep(-.7,.3,nl));}else col=col*(.83+.216*nl)+.21*high*gold+.12*rim*edge;}
 col*=mix(vec3(1.),vec3(1.076,.959,.879),dawn);col+=vec3(.035,.058,.094)*sat(n.y)*col;col*=mix(vec3(1.),paper&&(k==4||(warm&&k==8))?vec3(.84,.88,1.):vec3(.66,.745,.972),storm);
 vec3 strip=mix(mix(vec3(1.39,1.159,.758),vec3(1.73,1.051,.419),dawn),vec3(.574,1.23,1.84),storm);
 if(warm&&k==8)col=mix(ink,col,smoothstep(.30,.46,nv));else col=mix(col,strip,(fabric&&k!=4&&k!=23&&k!=8?.55*storm:1.)*(k==22&&!gl_FrontFacing?0.:1.)*rimGain*line*(paper&&(k==4||(warm&&k==8))?.10+.35*storm:1.)*(k==4?smoothstep(.081,.16,nv)*.91:k==8?.63:k==23?.22:.87));
 vec3 c=(col-.43)*1.063+.429;if(!(paper&&k==4))c+=vec3(.014,.019,.042)*(1.-smoothstep(.11,.42,c.r));if(!(paper&&k==4))c=min(c,vec3(.891))+.126*(1.-exp(-max(c-.891,0.)*7.98));
 c=mix(c,fogC,fogR.y>0.?smoothstep(fogR.x,fogR.y,dist)*.8:0.);c=clamp(c,vec3(0.),paper&&k==4?(tone==1?(warm?vec3(.985,.97,.965):vec3(.925,.938,.965)):vec3(.995)):vec3(.965)); /* white stays under the bloom, and a little cool: the grade warms it back to neutral */
 color=linearToOutputTexel(vec4(tone==1?unACES(linear(c)):linear(c),1.));
}`;
let logoTex: T.CanvasTexture | undefined;
/** the channel name as a print: PLOT / TWIST / 2407 in the upper three quarters, on one line in the lowest quarter */
function logo() { if (logoTex) return logoTex; const cv = document.createElement("canvas"); cv.width = cv.height = 1024; const g = cv.getContext("2d")!, word = (t: string, y: number, px: number, wide: number) => { g.font = `900 italic ${px}px Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; const k = Math.min(1, wide / g.measureText(t).width); g.save(); g.translate(512, y); g.scale(k, 1); g.lineWidth = px * 0.2; g.strokeStyle = "#24152b"; g.strokeText(t, 0, 0); g.fillStyle = "#e3262f"; g.fillText(t, 0, 0); g.restore(); };
  word("PLOT", 155, 300, 830); word("TWIST", 415, 300, 880); g.font = "900 italic 170px Arial"; g.fillStyle = "#24152b"; g.fillText("2407", 512, 650); word("PLOT TWIST", 896, 200, 930); logoTex = new T.CanvasTexture(cv); logoTex.colorSpace = T.NoColorSpace; logoTex.anisotropy = 8; return logoTex; }
function lookUniforms(s: BeanSpec, rgb: (h: string) => T.Vector3) { const L = s.look, v = (x: unknown) => ({ value: x }), has = (e: string) => !!L?.extras.includes(e as never);
  return { fabric: v(!!L?.fabric), hardHat: v(["hardhat", "firehelmet", "crown"].includes(L?.hat ?? "")), strands: v(!!L?.strands), paper: v(s.skin.toLowerCase() === PAPER || s.skin.toLowerCase() === WARM), warm: v(s.skin.toLowerCase() === WARM), flush: v(0), scary: v(s.face === "scary"), skinTint: v(new T.Vector3(...(s.tint ?? [1, 1, 1]))), alt: v((L ? [L.accent, L.bottomColor, L.shoes, L.metal, L.sleeveColor, L.band, L.bag, L.frame] : Array(8).fill("#000000")).map(rgb)), garment: v(L ? TOPS.indexOf(L.top) : 0), bottom: v(L ? BOTTOMS.indexOf(L.bottom) : 0), printK: v(["none", "dots", "star", "check", "number"].indexOf(L?.print ?? "none")), noseK: v(["none", "line", "dot"].indexOf(L?.nose ?? "none")), glass: v(L?.glasses ? ["", "round", "square", "sun"].indexOf(L.glasses) : 0), tie: v(!!L?.tie), lashes: v(!!L?.lashes), beard: v(!!L?.beard), stache: v(!!L?.moustache), freckle: v(!!L?.freckles), straps: v(has("backpack")), lanyard: v(has("lanyard")) }; }
export function beanMaterial(s: BeanSpec) {
  const rgb = (h: string) => new T.Vector3(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number]);
  return new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: vert, fragmentShader: frag, side: T.DoubleSide, uniforms: { pal: { value: [s.skin, s.body, s.clothes, s.hair, s.hat, s.cheek, s.eyes, s.mouth].map(rgb) }, light: { value: new T.Vector3(0.5, 0.7, 0.5) }, fogC: { value: new T.Vector3() }, fogR: { value: new T.Vector2() }, look: { value: new T.Vector2() }, ...lookUniforms(s, rgb), logo: { value: NINETIES.includes(s.look?.top ?? "tee") ? logo() : null }, who: { value: s.look ? 20 : WHO[s.style] }, dawn: { value: 0 }, storm: { value: 0 }, rimGain: { value: 1 }, shut: { value: 0 }, talk: { value: 0 }, expo: { value: 1 }, mood: { value: 1 }, tone: { value: 1 } } });
}
const inkFrag = `uniform float expo;uniform int tone;out vec4 color;void main(){color=vec4(vec3(.0195,.0095,.0245)*(tone==1?.6:1.),1.);color=linearToOutputTexel(color);}`;
export const inkMaterial = () => new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: inkFrag, side: T.BackSide, uniforms: { expo: { value: 1 }, tone: { value: 1 } } });
