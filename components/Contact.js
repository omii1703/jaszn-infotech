'use client';import {useState} from 'react';
const SV=['2D bounding boxes','3D LiDAR cuboids','Semantic segmentation','Sensor fusion QA'];
export default function Contact(){const [m,setM]=useState(''),[ok,setOk]=useState(false),[sv,setSv]=useState([SV[1]]);
 const tog=s=>setSv(v=>v.includes(s)?v.filter(i=>i!==s):[...v,s]);
 const go=async e=>{e.preventDefault();const f=e.target;setM('Sending…');
  const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(f)),service:sv.join(', ')||'General'})}),j=await r.json();
  r.ok?setOk(true):setM(j.error||'Something went wrong')};
 return <div className="ct"><aside><h2>Let’s label your <em>data</em></h2><p>Tell us about your dataset and we’ll come back with a plan for a pilot batch.</p>
 <ol><li><b>1</b>Share a sample of your data</li><li><b>2</b>Review a pilot batch</li><li><b>3</b>Scale up with QA</li></ol><small>📍 Coimbatore, Tamil Nadu</small></aside>
 {ok?<div className="ok"><svg viewBox="0 0 52 52" width="64"><circle cx="26" cy="26" r="24" fill="none" stroke="#FFA94D" strokeWidth="3"/><path d="M14 27l8 8 16-17" fill="none" stroke="#FF7A1A" strokeWidth="4" strokeDasharray="40" strokeDashoffset="40"><animate attributeName="stroke-dashoffset" to="0" dur=".6s" fill="freeze"/></path></svg><h3>Thank you!</h3><p>We’ve received your inquiry and will reply soon.</p></div>
 :<form onSubmit={go}><div className="two"><label className="f">Name<input name="name" required/></label><label className="f">Work email<input name="email" type="email" required/></label></div>
 <label className="f">Company<input name="company"/></label>
 <div className="f">What do you need?<div className="chips">{SV.map(s=><label key={s}><input type="checkbox" checked={sv.includes(s)} onChange={()=>tog(s)}/><span>{s}</span></label>)}</div></div>
 <label className="f">About your dataset<textarea name="message" rows={4} placeholder="Sensor type, volume, classes, deadline…" required/></label>
 <input className="hp" name="website" tabIndex={-1} autoComplete="off"/><button className="pri">Send inquiry →</button><p className="msg">{m}</p></form>}</div>}
