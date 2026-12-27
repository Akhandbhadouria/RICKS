import fs from 'node:fs';
import {SENT} from './timing';
const path='shorts/midnight_chase/',script=fs.readFileSync(path+'voice_en.txt','utf8').trim().split('\n');
const rows=[0,25,46,92,127,151,196,239,280,313,328,343,383,395,418,432,479,505,532,551,580,643,665,689,743,761,784,813,883,939,989,1001,1019,1049,1067,1115,1157,1195,1208,1226,1248,1260,1303,1337,1360,1372,1381,1405,1445,1474,1503,1543,1615,1652,1686,1711,1746,1762,1782,1805].map((f,i)=>{const s=SENT.filter(q=>q<=f).length-1;return {n:i+1,f,s,t:script[s]}});
fs.writeFileSync(path+'sheet_frames.json',JSON.stringify(rows,null,1));console.log(rows.map(q=>q.f).join(' '));
