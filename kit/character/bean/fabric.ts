// OLD-TIME CARTOON CLOTHES, FOR EVERY BEAN (the owner's reference pictures, 2026-12-27; Look.fabric): clean saturated colour, a satin light band with a deep cool side, one white brush stroke,
// a firm dark outline, gold trim and buttons, cream dashed stitches on work clothes. No weave and hardly a crease (both were tried and turned down). FABRIC_GLSL is used by material.ts.
import { add3, ap, cross, mix3, mul3, sub3, unit, type M3, type V } from "./mesh"; import type { Look, Top } from "./look";
/** a sleeve or a trouser leg: paint = angle around, D along the limb, share of the piece 0..1 */
export const LIMB_CLOTH = 24;
const { sin, cos, PI, min, max, abs, exp, hypot } = Math, sm = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, line = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
/** the owner asked for lighter creases and threads (2026-12-27): 1 = the first version, folds like real cloth; now clean cartoon cloth with only a hint */
const CREASE = 0.12;
const ridge = (x: number) => 1 - 1.55 * Math.sqrt(sin(x) ** 2 + 0.012), dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** the period costumes: thin dark sleeves and legs, no loose cuffs */
export const NINETIES: Top[] = ["flannel", "anorak", "denimvest"], RETRO: Top[] = [...NINETIES, "frock", "waistcoat", "bodice", "artisan", "duster", "western", "railman"];
/** how much a garment creases */
const SOFT: Partial<Record<Top, number>> = { suit: 0.6, labcoat: 0.7, firecoat: 0.6, chef: 0.75, uniform: 0.75, hoodie: 1.15, robe: 1.1, raincoat: 0.8 }, TUCKED: Top[] = ["shirt", "uniform", "explorer", "blouse"];
/** folds of the torso at angle a and height y, D */
export function bodyFold(L: Look, a: number, y: number) {
  const s = SOFT[L.top] ?? 1, side = abs(sin(a)), t = TUCKED.includes(L.top), low = t ? 0.25 : 0.1;
  return CREASE * s * (0.0085 * ridge(a * 7 + 0.9 * sin(y * 15 + a)) * sm(low, low + 0.05, y) * sm(low + 0.24, low + 0.06, y)            // gathers above the hem or the belt
    + 0.0085 * ridge(y * 15 - side * 4.6 + 0.7 * sin(a * 3)) * sm(0.42, 0.58, y) * sm(0.93, 0.78, y) * sm(0.3, 0.75, side)        // pulled from the armpit
    + 0.007 * ridge(y * 19 + 1.5 * sin(a * 2 + 0.6)) * sm(0.24, 0.32, y) * sm(0.52, 0.4, y) * sm(0.2, 0.7, side)                // the waist
    + (t ? 0.011 * sm(0.235, 0.262, y) * sm(0.36, 0.275, y) : 0.006 * exp(-(((y - 0.09) / 0.03) ** 2))));                         // cloth over the belt; a hem with thickness
}
/** the hanging folds of a skirt or a coat tail; u = 0 at the top, 1 at the hem */
export const hangFold = (a: number, u: number, s = 1) => CREASE * s * (0.0095 * u * sin(a * 9 + 1.1 * sin(a * 2) + 0.7) + 0.004 * u * sin(a * 17 + 2)) + 0.006 * exp(-(((u - 0.975) / 0.03) ** 2));
/** share -1 (in a fold) .. 1 (on a ridge), stored next to the colour slot of a vertex */
export const depth = (d: number, k = 0.009) => max(-1, min(1, d / k));
/** a sleeve or trouser leg on the same curve as Mesh.leg, with folds that deepen where the limb bends. B = body frame: the cloth turns with the body, not with the world */
export function limbCloth(a: V, joint: V, b: V, r: number, t0: number, t1: number, flare: number, B: M3, o: { arm: boolean; side: number; soft?: number; cuff?: boolean }) {
  const bend = sub3(joint, mul3(add3(a, b), 0.5)), span = hypot(...sub3(b, a)), bent = min(1, hypot(...bend) / (0.3 * max(0.2, span))), inner = hypot(...bend) > 1e-4 ? unit(mul3(bend, -1)) : ([0, 0, 1] as V), R = o.arm ? 34 : 38, C = 27, ang = line(0, 2 * PI, C), L = o.arm ? 0.965 : 1.36, s = (o.soft ?? 1) * CREASE;
  // the frame starts as the smallest turn from a rest direction of the limb and is carried along it, so the weave neither slides nor spins
  const rest = ap(B, unit(o.arm ? [o.side * 0.5, -0.5, 0.7] : [0, 0.8, 0.6])), x0 = ap(B, unit(o.arm ? [0.7, 0, -o.side * 0.5] : [1, 0, 0])), carry = (v: V, p: V, q: V): V => { const w = cross(p, q), c = dot(p, q), k = 1 / max(0.02, 1 + c), wv = cross(w, v); return add3(add3(v, wv), cross(w, wv), k); };
  let axis = rest, x = x0; const P: V[][] = [], uv: V[][] = [], fold: number[][] = [];
  for (let i = 0; i < R; i++) { const u = i / (R - 1), t = t0 + (t1 - t0) * u, c = add3(mix3(a, b, t), bend, 4 * t * (1 - t)), next = unit(add3(sub3(b, a), bend, 4 * (1 - 2 * t))); x = carry(x, axis, next); axis = next; x = unit(add3(x, axis, -dot(x, axis))); const z = cross(x, axis);
    const end = o.arm ? 1 - u : u, cuff = o.cuff === false ? 0 : sm(0.085, 0.07, end), above = sm(0.08, 0.12, end) * sm(0.36, 0.16, end), mid = exp(-(((t - 0.5) / 0.15) ** 2)), top = o.arm ? sm(0.04, 0.12, u) * sm(0.42, 0.2, u) : sm(0.72, 0.85, u) * sm(1, 0.95, u), row: V[] = [], q: V[] = [], f: number[] = [];
    for (const w of ang) { const wo = w + o.side * PI / 2, n = add3(mul3(x, sin(wo)), z, cos(wo)), into = 0.2 + 0.8 * sm(-0.3, 0.8, dot(n, inner));
      let d = s * (1 - cuff) * ((0.0026 + 0.0092 * bent) * into * mid * ridge(t * 30 + 1.5 * sin(w + 0.8) + 0.7 * sin(w * 2 + o.side)) + 0.0044 * above * ridge(end * 44 + 2.2 * sin(w + o.side * 2) + sin(t * 23)) + 0.0036 * top * ridge(t * 24 + 2.4 * sin(w + 1.7))) + 0.0065 * cuff;
      if (d < -0.012) d = -0.012; row.push(add3(c, n, r + flare * (1 - u) + d)); q.push([w, t * L, u]); f.push(cuff > 0.5 ? 0.25 : depth(d)); }
    P.push(row); uv.push(q); fold.push(f); }
  // a turned-in hem at both ends, so the outline closes cleanly
  const turn = (i: number) => { const n = P[i].length - 1, m = mul3(P[i].slice(0, n).reduce((q, v) => add3(q, v), [0, 0, 0] as V), 1 / n); return P[i].map((v) => mix3(v, m, 0.45)); }, first = turn(0), last = turn(P.length - 1);
  P.unshift(first); uv.unshift(uv[0]); fold.unshift(fold[0]); P.push(last); uv.push(uv[uv.length - 1]); fold.push(fold[fold.length - 1]);
  return { P, uv, fold };
}
/** heights are in D; needs P, Q, k, sd, px, garment, on(), sq() and the globals of FABRIC_HEAD */
export const FABRIC_HEAD = `uniform bool fabric,hardHat;
float pkD=9.,lapD=9.,opD=9.,btD=9.;float pkt(float d){pkD=min(pkD,d);return d;}float lay(float d){lapD=min(lapD,d);return d;}float opn(float d){opD=min(opD,d);return d;}float btn(float d){btD=min(btD,d);return d;}`;
export const FABRIC_GLSL = `float threads(float d,float along,float w){float e=max(w,px*.9);return (1.-smoothstep(e*.6,e,abs(d)))*smoothstep(.22,.28,fract(along*15.))*(1.-smoothstep(.94,1.,fract(along*15.)))*min(1.,w/px*1.4);}
const vec3 cream=vec3(.97,.90,.72);
/** clean cartoon cloth: flat colour, cream stitches on work clothes, a soft shadow under sewn-on layers. hg = height for the light, D */
vec3 cloth(vec3 c,out float hg){hg=0.;int g=garment;if(k!=5)return c;if(distance(c,alt[3])<.03){hg=.003;return c;}
 bool sewn=g==0||g==4||g==5||g==9||g==10||g==11||g==15||g==17||g==25||g==26||g==31;float st=0.,al=Q.x+Q.y;
 if(lapD<8.&&opD>0.){float in_=on(lapD);hg+=.004*(1.-smoothstep(-.008,.004,lapD));if(sewn)st=max(st,threads(lapD+.024,Q.y,.0055));c*=1.-.22*exp(-max(lapD,0.)/.02)*(1.-in_);}
 if(pkD<8.){float in_=on(pkD);hg+=.004*(1.-smoothstep(-.007,.004,pkD));if(sewn)st=max(st*(1.-in_),threads(pkD+.020,al,.0055));c*=1.-.18*exp(-max(pkD,0.)/.018)*(1.-in_);}
 if(opD<0.)c*=1.-.20*exp(opD/.03);if(btD<8.)hg+=.004*(1.-smoothstep(-.008,.002,btD));
 return mix(c,cream,st);}
vec3 bumped(vec3 n,float h){vec3 sx=dFdx(P),sy=dFdy(P),r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1);vec2 g=vec2(dFdx(h),dFdy(h))*.56;return normalize(abs(d)*n-sign(d)*(g.x*r1+g.y*r2)+n*1e-9);}
/** drawn like satin: a soft light band left of the middle, a deep cool side on the right, and one white brush stroke. s = -1 left .. 1 right edge as the camera sees it */
vec3 satin(vec3 c,float s,float up){
 float band=exp(-sq((s+.42)/.34));vec3 deep=c*mix(vec3(.60,.52,.68),vec3(.72,.66,.80),dot(c,vec3(.33)));
 c=mix(c,deep,smoothstep(.02,.92,s))*mix(vec3(1.),vec3(.86,.82,.90),smoothstep(-.72,-1.,s));c+=(c*.22+.045)*band;
 if(k==5){float y=Q.y,x=s+.74-.10*sq((y-.62)*3.),w=.052*smoothstep(.40,.56,y)*smoothstep(.90,.80,y);float e=max(px*2.,.012);float m=(1.-smoothstep(w-e,w+e*.3,abs(x)))*step(.004,w);m=max(m,1.-smoothstep(.030,.030+px*3.,length(vec2((s+.70)*.36,y-.335))*1.35));c=mix(c,vec3(1.,.985,.97),m*(garment==3||garment==8?.0:.90));}
 else if(k==20&&(int(sd)==4||int(sd)==13&&hardHat)){float x=s+.60,w=.05*smoothstep(.12,.30,up)*smoothstep(.62,.46,up);c=mix(c,vec3(1.,.985,.97),(1.-smoothstep(w-.016,w+.006,abs(x)))*step(.004,w)*.85);}
 return c;}`;
