import {at,marks,FRAMES,camAt} from './layout'
import fs from 'node:fs'
const data=at.map((f,i)=>({f,line:marks[i][0],action:marks[i][8],word:marks[i][1]}))
fs.writeFileSync('shorts/balloon_rocket/sheet_frames.json',JSON.stringify(data,null,1))
console.log(at.join(' '))
