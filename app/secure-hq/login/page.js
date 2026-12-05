'use client';import {useState} from 'react';
export default function Login(){const [p,setP]=useState(''),[e,setE]=useState('');
 const go=async ev=>{ev.preventDefault();const r=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:p})});r.ok?location.reload():setE((await r.json()).error)};
 return <div className="login"><h2>Admin <em>sign in</em></h2><form onSubmit={go}><input type="password" autoComplete="current-password" placeholder="Password" value={p} onChange={x=>setP(x.target.value)}/><button className="pri">Sign in</button>{e&&<p>{e}</p>}</form></div>}
