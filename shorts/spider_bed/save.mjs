import http from 'node:http'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {buildSync} from 'esbuild'
const width=process.argv[2], dir='out/spider_bed/'+width
fs.mkdirSync(dir,{recursive:true})
const js=buildSync({entryPoints:['shorts/spider_bed/offline.ts'],bundle:true,write:false}).outputFiles[0].text
const selection=process.argv.slice(3).map(Number)
let child,count=0
const server=http.createServer(async(req,res)=>{
 if(req.url.split('?')[0]==='/'){res.end('<body><script src="/app.js"></script>');return}
 if(req.url==='/app.js'){res.end(js);return}
 if(!/^\/\d+$/.test(req.url)){res.end();return}
 let data='';for await(const chunk of req)data+=chunk
 const i=Number(req.url.slice(1))
 fs.writeFileSync(dir+'/'+String(i+1).padStart(2,'0')+'_'+String(i*3).padStart(2,'0')+'s.png',Buffer.from(data.split(',')[1],'base64'))
 console.log(i,data.length);res.end('ok')
 if(++count===(selection.length||20)){child.kill();server.close()}
})
server.listen(0,'127.0.0.1',()=>{child=spawn('node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell',['--use-angle=metal','--enable-unsafe-swiftshader','http://127.0.0.1:'+server.address().port+'/?'+selection.join(',')+'#'+width],{stdio:'inherit'})})
