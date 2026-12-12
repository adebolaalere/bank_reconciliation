// A stand-in for Neon's SQL-over-HTTPS endpoint, backed by an in-memory Postgres (pg-mem), so the checks run with no
// real database and no network. It answers the same requests the middleware sends: {query, params} or {queries: [...]}.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {newDb} from 'pg-mem';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
export const FAKE_URL='postgresql://tester:not-a-real-password@ep-fake-123456.eu-west-2.aws.neon.tech/neondb?sslmode=require';
export async function fakeNeon(){
  const db=newDb();
  // Postgres has the ~ regex operator built in; pg-mem needs to be told
  db.public.registerOperator({operator:'~',left:'text',right:'text',returns:'bool',implementation:(a,b)=>new RegExp(b).test(a)});
  db.public.registerFunction({name:'length',args:['text'],returns:'integer',implementation:s=>s.length});
  db.public.none(fs.readFileSync(ROOT+'/db/schema.sql','utf8'));
  const {Client}=db.adapters.createPg();const c=new Client();await c.connect();
  const calls={n:0,down:false};
  const txt=v=>v===null||v===undefined?null:typeof v==='boolean'?(v?'t':'f'):v instanceof Date?v.toISOString().replace('T',' ').replace('Z','+00'):String(v);
  const type=v=>typeof v==='boolean'?16:typeof v==='number'?23:25;
  async function one({query,params}){const r=await c.query(query,params||[]);const rows=r.rows||[];
    const names=rows.length?Object.keys(rows[0]):(r.fields||[]).map(f=>f.name);
    return {fields:names.map(n=>({name:n,dataTypeID:type(rows.find(x=>x[n]!==null&&x[n]!==undefined)?.[n])})),rows:rows.map(x=>names.map(n=>txt(x[n])))}}
  const real=globalThis.fetch;
  globalThis.fetch=async(u,o={})=>{
    const url=String(u);if(!/^https:\/\/api\.[^/]*neon\.tech\/sql$/.test(url))return real(u,o);
    calls.n++;
    if(calls.down)return new Response(JSON.stringify({message:'endpoint is disabled'}),{status:503});
    if(o.headers['Neon-Connection-String']!==FAKE_URL)return new Response(JSON.stringify({message:'bad connection string'}),{status:400});
    const b=JSON.parse(o.body);
    try{
      if(b.queries){const results=[];for(const x of b.queries)results.push(await one(x));return new Response(JSON.stringify({results}))}
      return new Response(JSON.stringify(await one(b)));
    }catch(e){return new Response(JSON.stringify({message:e.message.split('\n')[0],code:e.code||(/duplicate key/i.test(e.message)?'23505':undefined)}),{status:400})}
  };
  return {client:c,calls,restore:()=>{globalThis.fetch=real}};
}
