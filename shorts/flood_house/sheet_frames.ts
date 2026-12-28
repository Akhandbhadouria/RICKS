import fs from 'node:fs'
import {CAM_KEYS,SENT,FRAMES} from './layout'
const lines=fs.readFileSync('shorts/flood_house/voice_en.txt','utf8').trim().split('\n')
const frames=[...new Set([...CAM_KEYS.map(k=>k.f),...CAM_KEYS.slice(1).map((k,i)=>Math.round((k.f+CAM_KEYS[i].f)/2)),377,139,1189,1583,FRAMES-1])].sort((a,b)=>a-b)
fs.writeFileSync('shorts/flood_house/sheet_frames.json',JSON.stringify(frames.map((f,i)=>{const s=SENT.filter(a=>a<=f).length-1;return {n:i+1,f,s,t:lines[s]}})))
console.log(frames.join(' '))
