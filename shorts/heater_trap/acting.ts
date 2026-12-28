import {peopleKit,stressed,type Key} from "../../kit/film/people"
import {withLife} from "../../kit/character/life"
import {who,B_SMILE as M,B_LAUGH as L,B_SAD as D,B_SURPRISED as O,B_SQUINT as Q,B_DETERMINED as A,B_NEUTRAL as N} from "./cast"
import {W,S,WORDS,camAt,D_SCALE,car,drive,suv,bus,tow,exit,blast,load,cut} from "./layout"
const seat=(f:number)=>{const [x,y,z]=car(f),a=drive(f)*Math.PI/2;return {x:x+.5*Math.sin(a),y:y+.07,z:z+.5*Math.cos(a)}}
const friend=(f:number)=>({x:0,y:.16,z:suv(f)+.51})
const people:Record<string,Key[]>={
hero:[{f:0,path:seat,act:'rideFind',face:D,yaw:1.25,nod:.12},{f:W(0,'heater'),act:'ride',face:Q},{f:W(0,'heat'),face:D,turn:-.45},{f:W(0,'climbs'),act:'ridePhone',face:O},{f:W(1,'blocks'),act:'rideShrug',turn:.26},{f:S[2],act:'ride',face:A},{f:W(2,'workshop'),turn:.47},{f:W(2,"needle's"),face:D,act:'rideFind'},{f:S[3],act:'ride',turn:-.65,face:Q},{f:S[5],turn:0,face:N},{f:S[7],face:O},{f:W(9,'needle'),act:'rideCall',face:D},{f:W(9,'red'),act:'ride',face:O},{f:W(10,'AC'),act:'rideFind',face:A},{f:W(10,'windows'),act:'ridePhone',face:Q},{f:W(10,'fan'),act:'ride',face:A},{f:W(11,'burns'),face:Q,act:'rideShrug',turn:-.33},{f:W(11,'budge'),act:'ride',face:D},{f:W(12,'heater'),act:'rideCall',face:O},{f:cut,act:'ride',face:A},{f:W(14,'heat'),act:'ridePhone',face:Q},{f:W(15,'fan'),act:'ride',face:N},{f:W(15,'lap'),act:'rideShrug',face:O},{f:load,act:'rideCall',face:Q},{f:W(16,'load'),act:'ride',face:D},{f:W(17,'dips'),face:M},{f:W(17,'moves'),yaw:1.57,face:A},{f:W(18,'off'),yaw:3.14,d:61,face:M},{f:S[19],act:'rideBack',turn:-.8}],
friend:[{f:0,path:friend,act:'ride',face:N,yaw:1.3},{f:S[3],face:M,turn:-.48},{f:W(3,'laughs'),act:'rideShrug',face:L},{f:S[4],act:'rideCall',face:M},{f:W(4,'roasting'),act:'rideFind',face:L},{f:W(5,'AC'),turn:0,act:'ride',face:A},{f:W(5,'grins'),face:M,act:'rideShrug'},{f:W(5,'hair'),face:L,act:'ride',turn:-.37},{f:W(6,'alarm'),act:'rideCall',face:O},{f:W(6,'steam'),act:'ride',turn:0,face:D},{f:W(7,'over'),act:'rideFind',face:A},{f:W(7,'down'),act:'rideShrug',face:O},{f:exit+10,path:null,at:[.35,7.04],y:.03,act:'torch',yaw:.42,face:D,d:23},{f:W(8,'open'),at:[1.26,7.04],act:'torch',face:A,d:32},{f:blast+4,act:'fear',face:O,yaw:.53,d:6},{f:W(8,'backward'),at:[-.09,7.41],act:'both',face:O,d:32},{f:S[9]+15,act:'hips',face:D},{f:load,path:f=>({x:tow(f)+2.81,y:.77,z:.57}),act:'ride',face:Q,d:1,yaw:.97},{f:W(20,'front'),act:'rideShrug',face:D},{f:W(20,'roasting'),act:'rideCall',face:Q},{f:W(20,'fanning'),act:'rideFind',face:D},{f:W(20,'bill'),act:'rideShrug',face:Q}],
busDriver:[{f:0,path:f=>({x:bus(f)+3.05,y:.87,z:-3.67}),act:'ride',yaw:1.36,face:A},{f:W(1,'blocks'),act:'ridePhone',face:O},{f:S[2],act:'ride',face:N},{f:S[17],act:'rideFind',face:A}],
towDriver:[{f:0,path:f=>({x:tow(f)+2.8,y:.77,z:-.55}),act:'ride',yaw:1.51,face:A},{f:S[20],face:M,turn:-.32}]}
export const P=peopleKit({people,who,dScale:D_SCALE,camAt}),{personAt,sees}=P
const living=withLife(P.castAt,{dScale:D_SCALE,look:(id,f)=>id==='friend'&&f>exit&&f<S[9]?[2,1.5,5.8]:id==='hero'&&f<S[3]?[.36,1.3,.87]:camAt(f).pos,
speech:[{id:'friend',f0:S[4],f1:S[5]-6,beats:stressed(WORDS,S[4],S[5]),hand:'R'}],hold:(id,f)=>id==='friend'&&f>=exit?'R':null,events:[{f:blast,at:[2,6],power:1}],idle:{hero:['peek'],friend:['chin']}})
// Small grip changes, scanning traffic, and an increasingly frantic fan stroke.
export function castAt(f:number){
 const scene=living(f)
 for(const {pose:p,id} of scene.actors){
 if(id==='friend'&&f>exit&&f<load)continue
 const t=f*.104+id.length
 p.handL[1]+=.053*Math.sin(t)
 p.handL[2]+=.042*Math.cos(t)
 p.nod=(p.nod??0)+.042*Math.sin(t*.81)
 if(id==='friend'&&f>=W(20,'fanning')){
 p.handR[1]+=.13*Math.sin(.35*f)
 p.handR[2]+=.14*Math.cos(.35*f)
 }
 }
 return scene
}
