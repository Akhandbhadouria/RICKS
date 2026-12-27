import { WORDS,SENT,TOTAL } from './timing';
import {shot,tidy,filmCamera,clock} from '../../kit/film/direct';
import {track} from '../../kit/film/acts';
import {storyBeats,type Secret,type Withheld,type BeatKind} from '../../kit/film/story';
export {WORDS,SENT};
export const FPS=30,FRAMES=TOTAL,WIDTH=1080,HEIGHT=1920,D_SCALE=.56;
export type V3=[number,number,number];
const {wordOf:W,wordF}=clock(WORDS);
export {wordF};
// The template reserves empty camera intervals for the bakery story. None apply here.
// Anchor absent intervals entirely before frame zero. Unknown story words still throw.
export const wordOf=(s:number,t:string,n=0)=>['2:tower','3:roof,','3:sixty','5:climb'].includes(s+':'+t)?-100:W(s,t,n);
export const nightAt=track([[0,.81],[542,.38,47],[785,.52,60],[1190,.74,55]]);
export const orbit=track([[0,0],[799,1,22],[839,0,15]]);
export const Z=(f:number)=>(f-530)*.24;
export const cab:V3=[110,99,175];
export const reveal=W(10,'nightclub'),drop=W(11,'drops'),bill=W(14,'bill');
export const PARTY=(f:number)=>f>=reveal;
const k=shot.at;
const plane=(f:number,x:number,dx:number,h:number,z:number,tx=0,ty=0,tz=0,fov=54)=>k(f,[x+dx,100+h,Z(f)+z],[x+tx,100+ty,Z(f)+tz],fov);
const room=(f:number,dx:number,h:number,z:number,tx=0,ty=1.22,tz=0,fov=54)=>k(f,[110+dx,99+h,175+z],[110+tx,99+ty,175+tz],fov);
export const CAM_KEYS=tidy([
 k(0,[.17,1.62,1.68],[0,1.43,0]),k(19,[-.19,1.5,2.24],[0,1.33,0]),
 k(37,[-.5,1.04,4.8],[0,1.9,-.65]),k(46,[0,1.12,6],[0,2.18,-1]),k(92,[1.1,1.33,6.7],[0,2.44,-1.2]),
 k(127,[.6,2,4.25],[0,2.15,-1]),k(151,[0,3.6,2.6],[0,3.48,-2.5]),
 k(183,[-1,3.9,3.8],[-1,3.48,-2.5]),k(196,[-2.7,4.4,5.9],[-1.9,3.38,-2.5]),
 k(239,[-6,6.1,8],[-3.9,2.1,-2]),k(271,[-4.5,3.3,3.3],[-4,3.05,-2.5]),k(290,[-3.8,3.22,1.4],[-4,3.05,-2.5]),
 k(311,[.2,1.6,4],[0,1.27,0]),k(328,[1.3,2.2,5],[1.3,1.22,0]),k(343,[5.19,2.13,5.86],[3.03,1.018,.93],57),
 k(361,[3.4,1.76,3.1],[2.72,1.36,0]),k(383,[5.52,2.92,6.19],[3.14,1,.47]),k(395,[7,9,10],[3,0,-.8],62),
 k(418,[3.9,3.4,6],[1.7,1.1,0]),k(432,[.5,1.35,4],[.13,1.4,0]),k(451,[.2,1.15,4.4],[0,1.82,-.2]),
 k(479,[2.9,1.63,2.53],[2.7,1.44,0]),k(490,[3.1,1.86,3.35],[2.7,1.33,0]),
 k(505,[5,14,13],[2,2,-4]),k(516,[9,60,26],[1,93,-5]),plane(532,0,14,10,40),plane(551,0,10,4,29,0,0,3),
 plane(580,0,-4,2,17,0,.4,6),plane(605,0,-18,8,34),plane(643,0,-24,16,28),plane(666,0,-9,4,24,0,0,3),
 plane(689,0,0,2,15,0,.4,6),plane(707,0,13,13,31),plane(729,38,-12,10,37),
 plane(743,38,-6,5,32),plane(761,38,3,12,31),plane(784,38,12,6,28),
 plane(813,38,2,2,38,0,4,0,59),plane(832,38,-3,5,25,0,1,4),
 plane(861,38,-2,3.3,13,0,1.44,5.6),plane(883,38,0,2,9,0,1.5,5.6),plane(899,38,.3,1.9,8.7,0,1.5,5.6),
 plane(905,38,1,4,13,0,1,5),plane(939,38,12,5.3,25),plane(960,38,18,9,30,0,2,7),
 plane(989,38,37,18,44,0,4,13,60),plane(1001,38,42,15,38,0,4,13,60),
 plane(1019,38,22,9,20,0,4,10),plane(1049,38,16,6,12,0,3.4,7),plane(1067,38,9,7,3,0,1.9,1),
 plane(1091,38,25,12,24,0,2,4,60),plane(1115,38,13,6.3,26),plane(1133,38,7,11,25),plane(1157,38,17,7,32),
 room(1175,-22,6,31,-10,3,0,60),room(1195,0,2,32,0,1.5),room(1208,0,2.32,13),room(1216,0,1.65,8.2),room(1226,0,1.6,4.1,0,1.42),
 room(reveal,0,1.55,3.6,0,1.45,-.6),room(1260,0,1.75,5.4,0,1.49,-.6,60),
 room(1273,.32,1.6,4.8),room(1303,.62,1.6,2.45,0,1.45),room(1315,.35,2.15,3.2,0,2.2,-2),
 room(1337,0,2.77,1.6,0,2.85,-3.7),room(1360,0,2.87,.54,0,2.85,-3.7),
 room(1372,-.51,2.26,-.28,-.66,1.39,-2.38),room(drop,-.61,1.92,-.48,-.66,1.49,-2.38),
 room(1392,-.52,2.86,.85,-.59,1.5,-1.6),room(1405,-.8,1.38,4.7,0,1.39,-.2,60),room(1445,.22,1.03,4.9,0,1.5,-.25,62),
 room(1474,1.04,2,4.3,0,1.52,-.35,60),room(1503,.24,2.2,3.6,0,2,-1.5),
 room(1543,-.2,1.26,4.54,0,1.55,-.5,61),room(1573,-.7,1.76,3.5,0,1.3),
 room(1615,.25,2.82,5.4,0,1,-.7,62),room(1652,.85,1.59,4.65,0,1.39,-.4,62),
 room(1686,.25,1.32,2.74,0,1.35),room(1711,-.18,1.55,2.05,0,1.42),
 room(1736,.05,1.62,2.86,0,1.18),room(bill,0,1.55,3.22,0,1.12),room(1772,0,1.5,2.82,0,1.07),room(1805,.17,1.62,1.68,0,1.43)
]);
export const camAt=filmCamera(CAM_KEYS),SWEEPS=[{f0:490,f1:532},{f0:1157,f1:1195}];
const beats:[BeatKind,number,string,string][]=[
 ['hook',0,'celebrate','hero under midnight clock'],['stakes',1,'midnight','one hour to beat the next clock'],['attempt',2,'car','leap into convertible'],['rehook',3,'traffic','crane over queue'],['attempt',4,'airplane','climb through cloud deck'],['headfake',5,'fast','plane falls behind'],['rehook',6,'jet','delta wing overtakes'],['rehook',7,'fuel','gauge falls'],['attempt',8,'refuel','follow boom connection'],['rehook',9,'impossible','bank away'],['reveal',10,'nightclub','cabin lights up'],['mechanism',11,'countdown','clock resets'],['rehook',11,'party','confetti shower'],['payoff',12,'congratulations','24th celebration'],['payoff',14,'bill','receipt unfurls']];
export const STORY=storyBeats(W,beats.map(([kind,s,word,note])=>({kind,s,word,note})));
export const SECRETS:Secret[]=[{name:'DJ',at:[109.34,100.55,172.62],radius:.4,from:reveal,visibleFrom:reveal}];
export const WITHHELD:Withheld[]=[{name:'club lights',shown:PARTY,from:reveal}];
