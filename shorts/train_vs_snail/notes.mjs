import fs from 'node:fs';
const file='shorts/train_vs_snail/cast.json', c=JSON.parse(fs.readFileSync(file));
const notes=['Black tuxedo, bow tie, rose and dress shoes','Navy suit, copper curls, round glasses, bow tie','Ivory bridal gown, flower, pearls and veil','Teal blouse, silver bob, square glasses','Wine waistcoat, bowler, moustache','Lilac dots, side braid, pleats'];
if(c.members.length!==6)throw Error('cast size');
c.members.forEach((m,i)=>m.note=notes[i]);fs.writeFileSync(file,JSON.stringify(c,null,1));
