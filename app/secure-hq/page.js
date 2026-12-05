'use client';import {useEffect,useState} from 'react';
const api=(m,b)=>fetch('/api/admin',{method:m,headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(r=>r.json());
export default function Admin(){const [d,setD]=useState(null),[st,setSt]=useState({}),[msg,setMsg]=useState('');
 const load=()=>fetch('/api/admin').then(r=>r.json()).then(j=>{setD(j);setSt(j.stats)});useEffect(()=>{load()},[]);
 if(!d)return <div className="adm">Loading…</div>;
 const L=d.leads,cnt=s=>L.filter(l=>l.status===s).length;
 const csv=()=>{const q=v=>{v=String(v||'');if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
  const t=[['Date','Name','Email','Company','Service','Message','Status'],...L.map(l=>[l.at,l.name,l.email,l.company,l.service,l.message,l.status])].map(r=>r.map(q).join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='leads.csv';a.click()};
 return <div className="adm"><div className="row" style={{alignItems:'center'}}><h2 style={{flex:3}}>JASZN Infotech · <em>Admin</em></h2>
  <button className="sm" onClick={()=>fetch('/api/auth',{method:'DELETE'}).then(()=>location.reload())}>Log out</button></div>
  <div className="grid">{[['Total leads',L.length],['New',cnt('new')],['Contacted',cnt('contacted')],['Closed',cnt('closed')]].map(([k,v])=><div className="card" key={k}><p>{k}</p><h3 style={{fontSize:30}}>{v}</h3></div>)}</div>
  <h3>Inquiries <button className="sm" onClick={csv}>Export CSV</button></h3>
  <div className="scroll"><table><thead><tr><th>Date</th><th>Contact</th><th>Service</th><th>Message</th><th>Status</th><th></th></tr></thead><tbody>
  {L.map(l=><tr key={l.id}><td>{new Date(l.at).toLocaleDateString()}</td><td>{l.name}<br/><a href={'mailto:'+l.email} style={{color:'var(--brand)'}}>{l.email}</a><br/>{l.company}</td><td>{l.service}</td><td style={{maxWidth:320}}>{l.message}</td>
  <td><select value={l.status} onChange={e=>api('PATCH',{id:l.id,status:e.target.value}).then(load)}><option>new</option><option>contacted</option><option>closed</option></select></td>
  <td><button className="sm" onClick={()=>confirm('Delete this lead?')&&api('DELETE',{id:l.id}).then(load)}>Delete</button></td></tr>)}
  {!L.length&&<tr><td colSpan="6">No inquiries yet.</td></tr>}</tbody></table></div>
  <h3>Homepage statistics</h3><div className="row">{['boxes','accuracy','clients','countries'].map(k=><label key={k}>{k}<input type="number" value={st[k]??''} onChange={e=>setSt({...st,[k]:e.target.value})}/></label>)}</div>
  <p><button className="sm" onClick={()=>api('PUT',st).then(()=>setMsg('Saved – homepage updated'))}>Save statistics</button> {msg}</p>
  <h3>Security</h3><div className="card"><p>Secret URL · signed httpOnly session (8h) · login rate-limit · hidden from search engines · direct /secure-hq access returns 404. Rotate ADMIN_PASSWORD and JWT_SECRET in .env.local to sign everyone out.</p></div></div>}
