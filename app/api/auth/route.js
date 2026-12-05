import {sign,COOKIE} from '@/lib/auth';import {timingSafeEqual} from 'crypto';import {cookies} from 'next/headers';
const tries=new Map();
export async function POST(req){const ip=req.headers.get('x-forwarded-for')||'x',t=tries.get(ip)||{n:0,u:0};
 if(t.n>=5&&Date.now()<t.u)return Response.json({error:'Too many attempts. Try again later.'},{status:429});
 const {password=''}=await req.json().catch(()=>({}));const a=Buffer.from(String(password)),b=Buffer.from(process.env.ADMIN_PASSWORD||'');
 const ok=b.length>0&&a.length===b.length&&timingSafeEqual(a,b);
 if(!ok){tries.set(ip,{n:t.n+1,u:Date.now()+9e5});await new Promise(r=>setTimeout(r,800));return Response.json({error:'Invalid credentials'},{status:401})}
 tries.delete(ip);cookies().set(COOKIE,await sign(),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:28800});
 return Response.json({ok:true})}
export async function DELETE(){cookies().delete(COOKIE);return Response.json({ok:true})}
