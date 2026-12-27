import http from 'node:http'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {build} from 'esbuild'
const full=process.argv.includes('--film'),proof=process.argv.includes('--proof')
const motion=process.argv.includes('--motion')
const dir=process.argv.includes('--patch')?'out/beach_whistle/pickups':full?'out/beach_whistle/render':proof?'out/beach_whistle/proof':motion?'review/beach_whistle/cinema/motion':'review/beach_whistle/frames',src='shorts/beach_whistle'
fs.mkdirSync(dir,{recursive:true})
const js=(await build({entryPoints:[src+'/frames.ts'],bundle:true,write:false})).outputFiles[0].text
let child
const server=http.createServer(async(req,res)=>{
 const u=req.url
 if(u==='/')return res.end('<body><script src="/app.js"></script>')
 if(u==='/app.js')return res.end(js)
 if(/^\/(remote|shark|whistle)\.glb$/.test(u))return res.end(fs.readFileSync(src+'/models'+u))
 let list=[];for await(const chunk of req)list.push(chunk)
 res.end('ok')
 const data=Buffer.concat(list)
 if(u==='/error'||u==='/done'){
  if(u==='/error'){console.log(data.toString());process.exitCode=1}
  if(u==='/done')fs.writeFileSync(dir+'/timings.json',data);child.kill();server.close()
 }else if(/^\/\d+$/.test(u))fs.writeFileSync(dir+'/'+u.slice(1).padStart(full||proof?5:2,'0')+'.jpg',data)
})
server.listen(0,'127.0.0.1',()=>{child=spawn('node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell',['--use-angle=metal','--enable-unsafe-swiftshader','http://127.0.0.1:'+server.address().port+(process.argv.includes('--bench')?'#film-bench':process.argv.includes('--patch')?'#film-patch':full?'#film':proof?'#film-proof':motion?'#motion':process.argv.includes('--fit')?'#fit':'')],{stdio:'inherit'})})
