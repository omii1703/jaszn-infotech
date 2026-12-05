import {read,write} from '@/lib/db';import {randomUUID} from 'crypto';
const hits=new Map();
export async function POST(req){const ip=req.headers.get('x-forwarded-for')||'x',n=(hits.get(ip)||0)+1;hits.set(ip,n);setTimeout(()=>hits.delete(ip),36e5);
 if(n>5)return Response.json({error:'Too many requests. Please try later.'},{status:429});
 const b=await req.json().catch(()=>({}));if(b.website)return Response.json({ok:true});
 const c=k=>String(b[k]||'').trim().slice(0,k==='message'?2000:200);
 const l={id:randomUUID(),name:c('name'),email:c('email'),company:c('company'),service:c('service'),message:c('message'),status:'new',at:new Date().toISOString()};
 if(!l.name||!/^\S+@\S+\.\S+$/.test(l.email)||!l.message)return Response.json({error:'Please enter your name, a valid email and a message.'},{status:400});
 const all=await read('leads');all.unshift(l);await write('leads',all.slice(0,2000));return Response.json({ok:true})}
