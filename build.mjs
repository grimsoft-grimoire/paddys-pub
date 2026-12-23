import {build} from 'esbuild';
import {readFileSync, writeFileSync, renameSync} from 'node:fs';
const target=process.argv[2];
const snapshot=target&&/^\d\d-[a-z0-9-]+$/.test(target);
if(target && target!=='preview' && !snapshot)throw Error('Expected preview or a version like 01-fringe');
const result=await build({entryPoints:['walk.mjs'],define:{__PARQUET__:JSON.stringify("data:image/png;base64,"+readFileSync("parquet.png").toString("base64")), __PRINTS__:JSON.stringify("data:image/png;base64,"+readFileSync('ephemera.png').toString('base64'))},bundle:true,minify:true,write:false,legalComments:'inline'});
const template=readFileSync('viewer.html','utf8');
const html=template.replace('/* bundle */',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script'));
if(snapshot){
  if(html!==readFileSync('preview.html','utf8'))throw Error('Preview this build first');
  writeFileSync(target+'.html',html,{flag:'wx'});
}
const name=target==='preview'?'preview':'Paddys-Pub';
writeFileSync(name+'.tmp',html);
renameSync(name+'.tmp',name+'.html');
console.log('Built',target||name);
