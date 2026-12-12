// Local stand-in for Vercel: runs middleware.js on each request, then serves the static file when it says "next"
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
import os from 'node:os';import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
// middleware.js is an ES module without a package.json saying so: load a copy named .mjs
const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'brs-auth-')),'mw.mjs');fs.copyFileSync(ROOT+'/middleware.js',tmp);
const mw=(await import(tmp)).default;
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.md':'text/plain','.json':'application/json','.css':'text/css'};
export function start(port){return new Promise(res=>{const srv=http.createServer(async(req,rs)=>{
  const chunks=[];for await(const c of req)chunks.push(c);const body=Buffer.concat(chunks);
  const r=new Request('http://localhost:'+port+req.url,{method:req.method,headers:req.headers,body:['GET','HEAD'].includes(req.method)?undefined:body});
  const out=await mw(r);
  if(out.headers.get('x-middleware-next')!=='1'){const h={};out.headers.forEach((v,k)=>h[k]=v);rs.writeHead(out.status,h);rs.end(Buffer.from(await out.arrayBuffer()));return}
  let p=decodeURIComponent(new URL(req.url,'http://x').pathname);if(p==='/')p='/index.html';
  let f=path.join(ROOT,p);if(!fs.existsSync(f)&&fs.existsSync(f+'.html'))f+='.html';
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){rs.writeHead(404);rs.end('not found');return}
  rs.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(rs)});
  srv.listen(port,()=>res(srv))})}
