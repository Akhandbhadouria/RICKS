import fs from "node:fs"
import {CAM_KEYS,WORDS,FRAMES} from "./layout"
const lines=fs.readFileSync("shorts/heater_trap/voice_en.txt","utf8").trim().split("\n")
const list=CAM_KEYS.map(k=>k.f)
const J=list.map((f,i)=>{const s=WORDS.filter(q=>q.f0<=f).pop()?.s??0;return {s,t:lines[s],f,n:i+1}})
fs.writeFileSync("shorts/heater_trap/sheet_frames.json",JSON.stringify(J))
console.log(list.join(" "))
