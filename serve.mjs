import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';

createServer(async (req,res)=>{
  const route=req.url;
  const file=route==='/'?'Paddys-Pub':/^\/(baseline|preview|\d\d-[a-z0-9-]+)$/.test(route)?route.slice(1):null;
  try{
    if(file && ['GET','HEAD'].includes(req.method)){
      const bytes=await readFile(new URL('./'+file+'.html',import.meta.url));
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Length':bytes.length});
      res.end(bytes);return;
    }
  }catch(e){if(e.code!=='ENOENT'){res.writeHead(500);res.end();return}}
  res.writeHead(404);res.end();
}).listen(8766,'127.0.0.1',()=>console.log('Open http://127.0.0.1:8766/ in your browser. Close this process to stop.'));
