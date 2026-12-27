import http from 'node:http'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {buildSync} from 'esbuild'
const mode=process.argv[2]||'test', dir='out/spider_bed/'+(mode==='test'?'stills/continuous':mode==='pickup'?'one_take':mode)
fs.mkdirSync(dir,{recursive:true})
const js=buildSync({entryPoints:['shorts/spider_bed/continuous.ts'],bundle:true,write:false}).outputFiles[0].text
let child,count=0,start=Date.now()
const server=http.createServer(async(req,res)=>{
 if(req.url==='/'){res.end('<body><script src="/app.js"></script>');return}
 if(req.url==='/app.js'){res.end(js);return}
 const list=[];for await(const chunk of req)list.push(chunk)
 if(req.url==='/patch'){const file=dir+'/trace.json',data=JSON.parse(fs.readFileSync(file));data.splice(264,108,...JSON.parse(Buffer.concat(list).toString()));fs.writeFileSync(file,JSON.stringify(data));res.end();return}
 if(req.url==='/trace'){fs.writeFileSync(dir+'/trace.json',Buffer.concat(list));res.end();return}
 if(req.url==='/error'){console.log(Buffer.concat(list).toString());child.kill();server.close();process.exitCode=1;res.end();return}
 if(!/^\/\d+$/.test(req.url)){res.end();return}
 fs.writeFileSync(dir+'/'+req.url.slice(1).padStart(4,'0')+'.jpg',Buffer.concat(list))
 res.end('ok');count++
 if(count%90===0||count===10)console.log(count,(Date.now()-start)/1000)
 if(count===(mode==='test'?60:mode==='pickup'?108:1800)){child.kill();server.close()}
})
server.listen(0,'127.0.0.1',()=>{child=spawn('node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell',['--use-angle=metal','--enable-unsafe-swiftshader','http://127.0.0.1:'+server.address().port+'/#'+mode],{stdio:'inherit'})})
