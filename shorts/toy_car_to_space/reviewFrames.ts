import {at,marks,FRAMES,camAt} from './layout'
import fs from 'node:fs'
const data=at.map((f,i)=>({f,line:marks[i][0],action:marks[i][8],word:marks[i][1]}))
fs.writeFileSync('shorts/toy_car_to_space/sheet_frames.json',JSON.stringify(data,null,1))
console.log(at.join(' '))
