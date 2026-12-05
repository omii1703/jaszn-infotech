import {read,write} from '@/lib/db';
export const dynamic='force-dynamic';
export async function GET(){return Response.json({leads:await read('leads'),stats:await read('stats')})}
export async function PATCH(req){const {id,status}=await req.json();if(!['new','contacted','closed'].includes(status))return Response.json({error:'bad'},{status:400});
 const l=await read('leads'),x=l.find(i=>i.id===id);if(x)x.status=status;await write('leads',l);return Response.json({ok:true})}
export async function DELETE(req){const {id}=await req.json();await write('leads',(await read('leads')).filter(i=>i.id!==id));return Response.json({ok:true})}
export async function PUT(req){const b=await req.json(),s={};for(const k of['boxes','accuracy','clients','countries'])s[k]=Math.max(0,Number(b[k])||0);await write('stats',s);return Response.json({ok:true})}
