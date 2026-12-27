import http from 'node:http'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {build} from 'esbuild'
const mode=process.argv[2]||'first'
if(!['lighttest','relit','netcheck','revised','final','staging','first','second','control','preview','referenceRig','boards','mascot','gasp','natural','dismount','proof'].includes(mode))throw Error('Unknown test')
const labels=['Turnaround','Expressions','Actions']
const dir=mode==='gasp'?'out/spider_bed/mascot/mascot':['referenceRig','boards','mascot'].includes(mode)?'out/spider_bed/mascot/'+mode:'out/spider_bed/cinema/'+(mode==='dismount'?'natural':mode)
fs.mkdirSync(dir,{recursive:true})
const verify=mode==='referenceRig'
const baseline={name:'read-original-joints',setup(build){
 build.onLoad({filter:/\/(take|build_toon|look5)\.ts$/},args=>{
 const file=args.path.split('/').pop()
 const contents=fs.readFileSync('out/spider_bed/mascot/backup/'+file,'utf8').replace('  // --- 1. SLEEK','  root.userData.baseline=[hips,shR,shL,aR.joint,aL.joint,aR.tip,aL.tip,lR.joint,lL.joint,lR.tip,lL.tip];\n  // --- 1. SLEEK')
 return {contents,loader:'ts'}
 })
}}
const js=(await build({plugins:verify?[baseline]:[],entryPoints:[verify?'shorts/spider_bed/verify_mascot.ts':mode==='boards'?'shorts/spider_bed/boards.ts':mode==='proof'?'kit/cinema/ground_test.ts':'shorts/spider_bed/cinema.ts'],bundle:true,write:false})).outputFiles[0].text
let child,count=0,start=Date.now()
const server=http.createServer(async(req,res)=>{
 if(req.url==='/'){res.end('<body><script src="/app.js"></script>');return}
 if(req.url==='/app.js'){res.end(js);return}
 const list=[];for await(const chunk of req)list.push(chunk)
 if(req.url==='/error'||req.url==='/stats'){
 if((mode==='gasp'||mode==='dismount')&&req.url==='/stats'){const file=dir+'/stats.json',rows=JSON.parse(fs.readFileSync(file));for(const r of JSON.parse(Buffer.concat(list).toString()))rows[r.f-(mode==='gasp'?270:0)]=r;fs.writeFileSync(file,JSON.stringify(rows))}else fs.writeFileSync(dir+'/stats.json',Buffer.concat(list));if(req.url==='/error'){console.log(Buffer.concat(list).toString());process.exitCode=1}
 console.log(count,(Date.now()-start)/1000);res.end();child.kill();server.close();return}
 if(mode==='boards'&&/^\/(vector)?[0-2]$/.test(req.url)){fs.writeFileSync(dir+'/'+labels[Number(req.url.at(-1))]+(req.url.includes('vector')?'.svg':'.png'),Buffer.concat(list));res.end();return}
 if(!/^\/[0-9]+$/.test(req.url)){res.end();return}
 fs.writeFileSync(dir+'/'+req.url.slice(1).padStart(4,'0')+'.jpg',Buffer.concat(list))
 res.end('ok');count++
 if(count%90===0)console.log(count,(Date.now()-start)/1000)
})
server.listen(0,'127.0.0.1',()=>{child=spawn('node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell',['--use-angle=metal','--enable-unsafe-swiftshader','http://127.0.0.1:'+server.address().port+'/#'+mode],{stdio:'inherit'})})
