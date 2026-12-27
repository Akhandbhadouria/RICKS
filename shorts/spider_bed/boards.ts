import {svg,wrap,layers,head,expression,oval,path,type Mood} from '../../kit/character/toon/vector/art'
import {moves,sample} from '../../kit/character/toon/vector/pose'
const txt=(x:number,y:number,t:string,size:number,color:string,anchor='start')=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+size+'" fill="'+color+'" font-weight="bold" text-anchor="'+anchor+'">'+t+'</text>'
const ink='#172632',teal='#176963'
function sheet(n:number,title:string,names:string[],cols:number,H:number){
 const rows=Math.ceil(names.length/cols),W=cols*300+60,ht=rows*H+158
 let out='<rect width="100%" height="100%" fill="#F7F4EA"/>'+txt(34,44,'SPIDER BED    /    MASCOT     +     0'+n,17,teal)+txt(32,98,title,46,ink)+txt(W-34,95,'DESIGN REVIEW     /     V.01',16,teal,'end')
 const centers:number[]=[]
 names.forEach((name,i)=>{
 const x=i%cols*300+180,y=124+Math.floor(i/cols)*H
 out+='<rect x="'+(x-144)+'" y="'+y+'" width="288" height="'+(H-12)+'" rx="15" fill="'+(n===2?'#E1EAE6':'#E2E9E9')+'"/>'
 let art=''
 if(n===2){
 art=wrap(head({mood:name as Mood}),x,y+134,0,1.83,1.83)
 }else{
 const a=n===1?'Turn':name
 const yaw=n===1?[0,41,-90,90,139,180][i]:['Walk','Run','Sneak','Sit'].includes(a)?58:0
 const b=sample(a,yaw),l=layers(b),base=y+H-69
 const fy=Math.max(...b.feet.map(v=>v[1]))
 let g=oval(0,fy+4,a==='Jump'?27:58,6,'#BCCBCB')
 if(a==='Jump')g=oval(0,119,29,4,'#BCCBCB')
 if(a==='Sit')g+=path('M-48 24H28V34H-48Z M-36 34 V70 H-28 V34 M12 34V70 H20V34','#B88760',3)
 g+=l.body+l.face
 if(a==='Hold')g+=path('M-26 -57H26V-16H-26Z','#D89346')+path('M-5 -56H5V-39H-5Z','#FFF2CC',1.7)
 g+=l.hands
 const sc=n===1?1.16:1.02
 art=wrap(g,x,base-(a==='Jump'?119:fy)*sc,0,sc,sc)
 }
 out+=art+txt(x,y+H-30,name.toUpperCase(),16,ink,'middle')
 })
 return svg(out,'0 0 '+W+' '+ht,W*2,ht*2)
}
async function main(){
 const pages=[sheet(1,'Character turnaround',['Front','Three-quarter','Left profile','Right profile','Rear three-quarter','Back'],3,476),sheet(2,'Expressions',Object.keys(expression),7,300),sheet(3,'Action and posture',moves,6,423)]
 for(const [i,page] of pages.entries()){
 await fetch('/vector'+i,{method:'POST',body:page})
 const img=new Image();img.src=URL.createObjectURL(new Blob([page],{type:'image/svg+xml'}));await img.decode()
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height;c.getContext('2d')!.drawImage(img,0,0)
 await fetch('/'+i,{method:'POST',body:await new Promise<Blob>(r=>c.toBlob(b=>r(b!)))})
 }
 await fetch('/stats',{method:'POST',body:'{}'})
}
main().catch(e=>fetch('/error',{method:'POST',body:String(e)}))
