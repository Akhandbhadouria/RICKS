import {burn} from './exhaust'
import {at,FRAMES} from './layout'
import assert from 'node:assert/strict'
for(let f=0;f<FRAMES;f++){
 const a=burn(f,false),b=burn(f,true)
 assert(a>=0&&a<=1&&b>=0&&b<=1)
 assert(!a||!b)
 if(f>=at[28])assert.equal(a,0)
 if(f<at[31]-4||f>=at[33])assert.equal(b,0)
 if(f>=at[19]+7&&f<at[22]-4)assert.equal(a,0)
}
for(const i of [14,15,16,17,18,22,27,31,32])assert(burn(at[i],i>=31)>.85)
console.log('PASS: '+FRAMES+' frames. No simultaneous jets, spent-stage thrust, or thrust during re-entry.')
