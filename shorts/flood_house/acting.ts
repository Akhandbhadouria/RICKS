import {peopleKit,stressed,type Key} from '../../kit/film/people'
import {withLife} from '../../kit/character/life'
import {who,B_NEUTRAL as N,B_SURPRISED as U,B_DETERMINED as D,B_SAD as S,B_SQUINT as Q,B_SMILE as M,B_LOOK_UP as L,B_LAUGH as H,B_ANGRY as A} from './cast'
import {camAt,WORDS,base,roof,ramp,type V3} from './layout'
type Act=NonNullable<Key['act']>
const k=(f:number,act:Act,face:Key['face'],yaw:number,at?:[number,number],y?:number,d=10):Key=>({f,act,face,yaw,d,...(at?{at,y}:{})})
const hero:Key[]=[
 k(0,'brace',U,.08,[-2,2.42]),k(13,'lay',Q,.04),k(36,'wipe',S,.15),k(57,'fear',U,.52),
 k(80,'point',U,1.07),k(105,'shrug',Q,.8),k(134,'back',U,.64),k(166,'squeeze',D,.97),
 k(210,'squeeze',D,1.05,[.96,2.43],0,34),k(240,'squeeze',S,.76),k(265,'shrug',Q,.5),k(299,'hips',A,.36),k(319,'turn',U,-.54),
 k(362,'stand',U,-.48,[-2,2.28],0,36),k(374,'fear',U,0,undefined,undefined,5),k(393,'back',Q,-.35),
 k(414,'press',D,-.48,[-3.13,1],.28,20),k(434,'bend',Q,-.49),k(446,'both',U,-.16),
 k(471,'pull',D,-.97,[-3.68,-.63],.93,24),k(504,'pull',Q,-1.13,[-2.77,-.63],1.57,32),
 k(534,'tug',A,-1.15,[-2.05,-.63],2.12,29),k(550,'pry',D,-.96),k(573,'fear',U,-.64),k(604,'both',Q,-.19),
 k(629,'palm',U,-.35),k(653,'cup',S,-.07),k(681,'sip',U,.08),k(701,'toast',M,.18),k(729,'call',D,.07),
 k(745,'climbL',L,.85),k(771,'climbR',D,.86,[-.6,-.57],3.38,25),
 k(791,'cup',S,.34,[-.32,1.21],roof,19),k(812,'search',U,1.15),k(851,'point',Q,1.14),k(889,'shrug',N,1),k(922,'cup',L,.73),
 k(951,'back',U,.8),k(985,'point',Q,1),k(1015,'shrug',U,.55),k(1034,'bend',Q,.5),k(1055,'cup',U,.32),k(1085,'palm',L,.56),
 k(1117,'point',U,1.17),k(1150,'cup',N,.77),k(1190,'search',Q,1),k(1230,'cup',S,.56),k(1265,'point',U,1),k(1309,'cup',L,.8),
 k(1333,'both',U,.69),k(1372,'search',Q,.8),k(1410,'point',N,1.12),k(1445,'cup',L,.65),
 k(1486,'cup',M,.69,[.42,1.02],roof,32),k(1511,'palm',U,.83),k(1540,'cup',M,1),k(1570,'palm',Q,1.04),k(1600,'cup',M,.86),k(1642,'sip',H,.45),k(1677,'toast',M,.38),k(1710,'laugh',H,.62),k(1750,'cup',M,.81)]
const room=(x:number,z:number)=>(f:number)=>({x,y:base(f),z})
const parent:Key[]=[k(0,'hips',M,-.32,[2,2.42]),k(34,'point',Q,-.7),k(61,'bend',N,0),k(80,'dig',D,.04),k(105,'pull',M,.21),k(133,'shrug',H,.1),k(159,'hips',M,-.41),k(191,'stand',N,-.7),k(228,'wave',M,-.6),k(245,'palm',M,-.54),k(265,'laugh',H,-.31),k(282,'jab',M,-.46),k(315,'shrug',Q,-.47),k(347,'wave',M,-.34),
 {...k(411,'sit',N,.53),path:room(4,-1.04),d:1},k(805,'sitWarm',M,.6),k(834,'sit',Q,.62),k(870,'sitWarm',H,.59),k(905,'sit',M,.4),
 {...k(934,'stand',N,-.05),path:room(4,-.37),d:24},k(951,'wave',H,-.12),k(970,'waves',M,-.28),k(998,'hips',M,-.44),k(1030,'point',Q,-.55),k(1060,'laugh',H,-.32),k(1099,'palm',N,-.38),k(1140,'point',M,-.4),k(1176,'bend',Q,0),k(1200,'search',N,-.37),k(1230,'shrug',H,-.13),k(1265,'bend',M,.23),k(1309,'waves',H,0),k(1345,'hips',M,.28),k(1372,'point',Q,.73),k(1402,'wave',M,.59),k(1423,'stand',N,-.56),
 {...k(1466,'walk',M,-1.38),path:f=>room(4-2.5*ramp(f,1425,1466),-.37)(f),d:40},
 {...k(1486,'cup',M,-.26),path:room(1.48,-.28)},k(1511,'toast',H,-.44),k(1531,'cup',M,-.43),k(1554,'pour',Q,-.26),k(1599,'pour',M,-.48),k(1621,'cup',H,-.29),k(1650,'wave',M,-.33),k(1682,'hips',M,-.39),k(1710,'laugh',H,-.27),k(1750,'wave',M,-.19)]
export const P=peopleKit({people:{hero,parent},who,dScale:.56,camAt}),{sees,personAt}=P
const live=withLife(P.castAt,{dScale:.56,look:(id,f)=>id==='hero'?(f<57||f>340&&f<789||f>1032&&f<1085?camAt(f).pos as V3:P.head('parent',f)):f>400&&f<926?[5.21,base(f)+1,-.5]:P.head('hero',f),idle:{hero:['hip','peek'],parent:['chin','rock']},events:[{f:370,at:[-2,3],power:1},{f:568,at:[-3,-.6],power:.7}],speech:[{id:'parent',f0:282,f1:326,hand:'R',beats:stressed(WORDS,282,326)}],hold:(id,f)=>id==='hero'?(f>620?'L':f>155&&f<252?'both':null):f>1458?'R':null})
// Carry the china level. At the pour both wrists converge on the same service point.
export const castAt=(f:number)=>{
 const c=live(f)
 for(const a of c.actors){
 const p=a.pose as unknown as {handR:V3,handL:V3},h=a.id==='hero'
 function reach(i:number,v:V3,t:number){const hand=i?"handL":"handR";p[hand]=p[hand].map((x,j)=>x+(v[j]/.56-x)*t) as V3}
 if(h&&f<55){for(const i of [0,1])reach(i,[-2+(i?.22:-.22),.99,2.95],1-ramp(f,22,37))}
 if(!h&&f>62&&f<111){
 const t=ramp(f,62,78)*(1-ramp(f,97,110))
 for(const i of [0,1])reach(i,[2+(i?.2:-.2)+.95*ramp(f,98,121),.84+.35*ramp(f,75,96),2.86-.37*ramp(f,76,99)],t)}
 if(h&&f>=395&&f<=440)reach(0,[-3.58,1.07,1.21],ramp(f,395,411)*(1-ramp(f,418,438)))
 if(h&&f>=462&&f<568){
 const drag=ramp(f,464,538)
 for(const i of [0,1])reach(i,[-3.87+1.66*drag,1.58+1.19*drag,-.69+(i?.2:-.2)],ramp(f,462,477)*(1-ramp(f,548,568)))}
 if(h&&f>=619){
 const q=personAt('hero',f)!,y=q.y+1.09+.18*ramp(f,652,696)-.18*ramp(f,701,720)
 reach(1,[q.x+.26,y,q.z+.27],ramp(f,619,634))
 reach(1,[.94,5.4,.54],ramp(f,1530,1565)*(1-ramp(f,1607,1630)))
 reach(0,[q.x-.24,q.y+1.47,q.z+.08],ramp(f,716,729)*(1-ramp(f,742,754)))
 }
 if(!h)reach(0,[1.31,5.79,.12],ramp(f,1535,1560)*(1-ramp(f,1606,1620)))
 }
 return c
}
