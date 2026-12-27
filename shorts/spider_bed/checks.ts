// Run with node shorts/spider_bed/checks.ts after continuous.mjs one_take.
import {readFileSync,existsSync} from 'node:fs'
const dir='out/spider_bed/one_take/'
const rows=JSON.parse(readFileSync(dir+'trace.json','utf8'))
const test=(v,name)=>{console.log(v?'PASS':'FAIL',name);if(!v)process.exitCode=1}
test(rows.length===1800&&rows.every((row,i)=>row.every(Number.isFinite)&&existsSync(dir+String(i).padStart(4,'0')+'.jpg')),'1800 rendered frames')
const dist=(a,b,i)=>Math.hypot(...a.slice(i,i+3).map((v,j)=>v-b[i+j]))
const diff=(fn)=>rows.slice(1).map((row,i)=>fn(row,rows[i]))
const move=diff((a,b)=>dist(a,b,0))
const degrees=diff((a,b)=>360/Math.PI*Math.acos(Math.min(1,Math.abs(a.slice(3,7).reduce((q,v,j)=>q+v*b[3+j],0)))))
test(Math.max(...move)<2&&Math.max(...degrees)<7,'camera continuity, peak '+Math.max(...move).toFixed(3)+' units and '+Math.max(...degrees).toFixed(2)+' degrees/frame')
test(move.every((v,i)=>v+degrees[i]>1e-9),'no camera holds')
test(diff((a,b)=>dist(a,b,7)).every(v=>v>1e-7),'actor motion throughout')
const at=t=>rows[Math.round(t*30)]
test(at(9.36)[11]>at(7.6)[11]+1&&at(13.5)[11]<.1&&at(15.2)[11]>7&&at(17.6)[11]<4.1&&at(23.46)[11]>6,'climb / slip / ceiling / face / umbrella')
test(at(38.5)[15]<1.83&&at(39.6)[15]>1.83,'mosquito crosses net before close')
test(existsSync('out/spider_bed/spider_bed_mix.wav'),'new stereo mix')

// Run cinema.mjs lighttest first. Fixed-pose probes isolate light response
// from facial animation. Measure only the original white face and black ink.
if(process.argv.includes('--lighting')){
 const {execFileSync}=await import('node:child_process')
 const crop=(path:string)=>execFileSync('ffmpeg',['-v','error','-i','out/spider_bed/cinema/'+path+'.jpg','-vf','crop=540:500:270:430','-pix_fmt','rgb24','-f','rawvideo','-'])
 const old=crop('revised/0976')
 const means=[2000,2001,2002,2003,2004].map(f=>{
  const sample=crop('lighttest/'+f)
  const sum=[0,0,0]
  let pixels=0,dark=0,ink=0
  for(let k=0;k<old.length;k+=3){
   if(Math.max(old[k],old[k+1],old[k+2])<6){
    ink++
    if(Math.max(sample[k],sample[k+1],sample[k+2])<15)dark++
   }
   if(Math.min(old[k],old[k+1],old[k+2])<247)continue
   for(let j=0;j<3;j++)sum[j]+=sample[k+j]
   pixels++
  }
  test(pixels>10000&&ink>1000&&dark/ink>.97,'face and black ink '+f)
  return sum.map(v=>v/pixels)
 })
 const [cool,shade,lamp,warm,dim]=means
 test(cool[2]>cool[0]+10&&warm[0]>cool[0]+10,'blue night and warmer key')
 test(lamp[0]>lamp[2]&&lamp[0]>cool[0]+20,'warm lamp contribution')
 test(shade[1]<cool[1]-15&&dim[1]<shade[1]*.55,'canopy occlusion and low light')
}
