// Preserve the plan's explanatory layer while redrawing actual collision outlines.
import {readFileSync,writeFileSync} from 'node:fs';
import {solids,views} from './layout.mjs';
await import('./check-walk.mjs');
let svg=readFileSync('plan.svg','utf8');
const colour={wall:'#1d352d',post:'#2b2623',bar:'#8b5d40',table:'#b37d42',seat:'#953e40',fixture:'#516168',pool:'#236a55'};
const fmt=v=>Number(v.toFixed(3));
const shapes=solids.map(b=>'<rect x="'+fmt(81+51*(b.d-b.l/2))+'" y="'+fmt(534+51*(b.x-b.w/2))+'" width="'+fmt(b.l*51)+'" height="'+fmt(b.w*51)+'" fill="'+(colour[b.kind]||'#b3a18a')+'"/>').join('');
const start=svg.indexOf('<rect x="81" y="355.5"'), end=svg.indexOf('<text x="380"');
if(start<0||end<=start)throw Error('Plan landmarks not found');
svg=svg.slice(0,start)+shapes+svg.slice(end);
const markers=[0,2,4].map((id,k)=>{
  const [,x,d]=views[id],u=fmt(81+d*51),v=fmt(534+x*51);
  return '<circle cx="'+u+'" cy="'+v+'" r="12.5" fill="#1d5272" stroke="#fff" stroke-width="2"/><text x="'+fmt(u-5)+'" y="'+fmt(v+5)+'" font-size="14" font-weight="700" fill="#ffffff">'+'ABC'[k]+'</text>';
}).join('');
if(!svg.includes('<circle'))throw Error('Camera layer not found');
writeFileSync('plan.svg',svg.replace(/<circle[\s\S]*?>C<\/text>/,markers));
