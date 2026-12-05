import {NextResponse as N} from 'next/server';
import {valid,COOKIE} from './lib/auth';
// The admin lives at /<ADMIN_SLUG> only. Internal route /secure-hq is never reachable directly.
export async function middleware(req){
 const p=req.nextUrl.pathname,slug='/'+(process.env.ADMIN_SLUG||'admin-disabled-x9q'),ok=()=>valid(req.cookies.get(COOKIE)?.value);
 if(p.startsWith('/secure-hq'))return new N('Not found',{status:404});
 if(p===slug||p===slug+'/'){const r=N.rewrite(new URL((await ok())?'/secure-hq':'/secure-hq/login',req.url));
  r.headers.set('X-Robots-Tag','noindex, nofollow');r.headers.set('Cache-Control','no-store');return r}
 if(p.startsWith('/api/admin')&&!(await ok()))return N.json({error:'unauthorized'},{status:401});
}
export const config={matcher:['/((?!_next|.*\\..*).*)']};
