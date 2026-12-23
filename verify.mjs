import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
for(const file of readdirSync('.').filter(s=>/^(Paddys-Pub|baseline|\d\d-[a-z0-9-]+)\.html$/.test(s))){
 const route=file==='Paddys-Pub.html'?'':file.slice(0,-5);
 const res=await fetch('http://127.0.0.1:8766/'+route);
 assert.equal(res.status,200);
 assert(Buffer.from(await res.arrayBuffer()).equals(readFileSync(file)),file);
 console.log('Verified /'+route,file);
}
for(const route of ['scene.mjs','README.md','preview.html','99-missing']){
 assert.equal((await fetch('http://127.0.0.1:8766/'+route)).status,404);
}
