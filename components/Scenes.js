'use client';
import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';

/* 2. Rotating annotated car */
export function CarViewer(){const m=useRef();
 useEffect(()=>{const el=m.current,W=()=>el.clientWidth,Hh=420;
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(W(),Hh);el.prepend(r.domElement);
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,W()/Hh,.1,100);cam.position.set(7,3.5,7);
  const c=new OrbitControls(cam,r.domElement);c.autoRotate=true;c.autoRotateSpeed=1.8;c.enableZoom=false;c.enablePan=false;c.target.set(0,.9,0);r.domElement.style.touchAction='pan-y';
  const mat=new THREE.MeshBasicMaterial({color:0xff7a1a,wireframe:true,transparent:true,opacity:.55});
  const add=(g,x,y,z)=>{const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);sc.add(o);return o};
  add(new THREE.BoxGeometry(4.4,.9,1.9,11,2,5),0,.75,0);add(new THREE.BoxGeometry(2.3,.8,1.7,6,2,4),-.2,1.6,0);
  [[-1.4,.9],[1.4,.9],[-1.4,-.9],[1.4,-.9]].forEach(([x,z])=>add(new THREE.CylinderGeometry(.42,.42,.3,16),x,.42,z).rotation.x=Math.PI/2);
  const b=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(4.8,1.9,2.2)),new THREE.LineBasicMaterial({color:0xffffff}));b.position.y=.95;sc.add(b);
  const P=[];for(let i=0;i<1400;i++)P.push((Math.random()-.5)*4.6,Math.random()*1.9,(Math.random()-.5)*2.1);
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));sc.add(new THREE.Points(pg,new THREE.PointsMaterial({color:0xffa94d,size:.045})));
  sc.add(new THREE.GridHelper(16,32,0xff7a1a,0x2a2a2e));
  let id;(function f(){c.update();r.render(sc,cam);id=requestAnimationFrame(f)})();
  const rs=()=>{r.setSize(W(),Hh);cam.aspect=W()/Hh;cam.updateProjectionMatrix()};addEventListener('resize',rs);
  return()=>{cancelAnimationFrame(id);removeEventListener('resize',rs);r.dispose();r.domElement.remove()}},[]);
 return <div className="car" ref={m}><div className="tg">Car · 0.98 — drag to rotate</div></div>}

/* 3. Camera + LiDAR fusion: one sweep detects objects in the LiDAR bird's-eye view and links them to the camera image */
export function Fusion(){const c=useRef();
 useEffect(()=>{const x=c.current.getContext('2d'),W=1000,H=460,hy=150,f=430,cx=280,CH=1.5,ex=790,ey=440,S=7.5,D=Math.PI/180;
  const O=[[-3.2,14,1.9,4.4,1.5,'Car'],[3.4,21,1.9,4.4,1.5,'Car'],[.4,32,2.5,8,3,'Truck'],[-6,9,.6,.6,1.8,'Pedestrian'],[5.8,11,.6,.6,1.8,'Pedestrian'],[-3.6,27,1.9,4.4,1.5,'Car']].map(([X,Z,w,l,h,t],i)=>({X,Z,w,l,h,t,i,b:Math.atan2(Z,X)/D,
   P:Array.from({length:t==='Truck'?220:t==='Car'?130:40},(_,k)=>{const u=(k*.618)%1,s=k%4;return[s<2?(u-.5)*w:(s-2.5)*w,s<2?(s-.5)*l:(u-.5)*l]})}));
  const G=Array.from({length:900},(_,k)=>{const r=4+(k%22)*2.4,a=30+((k*.618)%1)*120;return[r*Math.cos(a*D),r*Math.sin(a*D),a]});
  const chip=(s,px,py,al,bg)=>{x.globalAlpha=al;x.font='600 11px system-ui,sans-serif';const w=x.measureText(s).width+10;x.fillStyle=bg;x.fillRect(px,py,w,16);x.fillStyle='#fff';x.fillText(s,px+5,py+12);x.globalAlpha=1};
  const cam=o=>({l:cx+f*(o.X-o.w/2)/o.Z,r:cx+f*(o.X+o.w/2)/o.Z,bot:hy+f*CH/o.Z,top:hy+f*(CH-o.h)/o.Z});
  const t0=performance.now();let id;
  (function fr(){const t=((performance.now()-t0)/1000)%8,ph=t/6,th=ph<1?150-120*ph:30;
   x.clearRect(0,0,W,H);x.save();x.beginPath();x.rect(0,0,560,H);x.clip();
   const g=x.createLinearGradient(0,0,0,hy);g.addColorStop(0,'#ffd9b8');g.addColorStop(1,'#fff4ea');x.fillStyle=g;x.fillRect(0,0,560,hy);
   x.fillStyle='#d9cfc4';[[0,70],[70,50],[130,95],[215,45],[400,65],[470,100]].forEach(([bx,bh])=>x.fillRect(bx,hy-bh,75,bh));
   x.fillStyle='#2a3140';x.fillRect(0,hy,560,H-hy);
   const pr=(X,Z)=>[cx+f*X/Z,hy+f*CH/Z];
   x.fillStyle='#3b4456';x.beginPath();[[-7,3],[7,3],[7,90],[-7,90]].forEach(([X,Z],i)=>{const[p,q]=pr(X,Z);i?x.lineTo(p,q):x.moveTo(p,q)});x.fill();
   x.strokeStyle='#e8eefc';x.lineWidth=2;for(let z=4;z<60;z+=6){const a=pr(0,z),b=pr(0,z+3);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
   const det=O.map(o=>Math.min(1,Math.max(0,(o.b-th)/6)));
   O.slice().sort((a,b)=>b.Z-a.Z).forEach(o=>{const a=det[o.i],{l,r,bot,top}=cam(o),w=r-l,h=bot-top;
    x.fillStyle=o.t==='Car'?['#d9e2f2','#374151','#e5e7eb'][o.i%3]:o.t==='Truck'?'#f1f5f9':'#475569';x.fillRect(l,top,w,h);
    if(o.t!=='Pedestrian'){x.fillStyle='#0f172a';x.fillRect(l+w*.1,top+h*.12,w*.8,h*.3);x.fillStyle='#ef4444';x.fillRect(l+2,bot-h*.25,w*.14,h*.1);x.fillRect(r-2-w*.14,bot-h*.25,w*.14,h*.1)}
    if(a>0){x.globalAlpha=a;x.strokeStyle='#FFA94D';x.lineWidth=2;x.strokeRect(l-2,top-2,w+4,h+4);x.globalAlpha=1;chip(o.t+' '+(.9+(o.i*7%9)/100).toFixed(2),l-2,top-20,a,'#FF7A1A')}});
   x.restore();
   x.fillStyle='#0E0E10';x.fillRect(580,0,420,H);x.strokeStyle='rgba(255,140,50,.25)';x.lineWidth=1;[10,20,30,40,50].forEach(r=>{x.beginPath();x.arc(ex,ey,r*S,-150*D,-30*D);x.stroke()});
   x.fillStyle='#E8731A';G.forEach(([X,Z,a])=>{if(a>=th)x.fillRect(ex+X*S,ey-Z*S,1.6,1.6)});
   if(ph<1){x.fillStyle='rgba(255,169,77,.14)';x.beginPath();x.moveTo(ex,ey);x.arc(ex,ey,55*S,-(th+10)*D,-th*D);x.fill();x.strokeStyle='#FFA94D';x.beginPath();x.moveTo(ex,ey);x.lineTo(ex+55*S*Math.cos(th*D),ey-55*S*Math.sin(th*D));x.stroke()}
   O.forEach(o=>{const a=det[o.i];if(!a)return;const bx=ex+(o.X-o.w/2)*S,by=ey-(o.Z+o.l/2)*S,cb=cam(o);
    x.globalAlpha=a;x.fillStyle='#FFA94D';o.P.forEach(([u,v])=>x.fillRect(ex+(o.X+u)*S,ey-(o.Z+v)*S,2,2));
    x.strokeStyle='#fff';x.lineWidth=1.5;x.strokeRect(bx,by,o.w*S,o.l*S);x.setLineDash([3,4]);x.strokeStyle='rgba(255,169,77,.5)';x.beginPath();x.moveTo(bx,ey-o.Z*S);x.lineTo(cb.r,(cb.top+cb.bot)/2);x.stroke();x.setLineDash([]);x.globalAlpha=1;
    chip('#'+(o.i+1),bx,by-18,a,'#FF7A1A')});
   x.fillStyle='#fff';x.fillRect(ex-7,ey-13,14,26);
   x.font='700 12px system-ui,sans-serif';x.fillStyle='#0a1a3a';x.fillText('CAMERA · 2D BOXES',16,24);x.fillStyle='#fff';x.fillText('LIDAR BIRD’S-EYE · 3D CUBOIDS',600,24);
   x.fillStyle='#FFA94D';x.fillText('Detected '+det.filter(d=>d>.3).length+' / '+O.length+' objects',600,42);
   id=requestAnimationFrame(fr)})();return()=>cancelAnimationFrame(id)},[]);
 return <><h2>Camera + LiDAR <em>fusion</em></h2><p className="sub">One LiDAR sweep finds each object in 3D; the same object is then labelled in 2D on the camera image, so both datasets stay perfectly matched.</p>
 <canvas ref={c} width="1000" height="460"/></>}

/* 4. Accuracy gauge + counters over a rotating LiDAR-ring background */
const F={boxes:v=>v>=1e6?(v/1e6).toFixed(1).replace('.0','')+'M+':Math.round(v).toLocaleString()+'+',clients:v=>Math.round(v)+'+',countries:v=>Math.round(v)+'+'};
export function Stats({stats}){const ref=useRef(),cv=useRef(),[go,setGo]=useState(false),[n,setN]=useState(0);
 useEffect(()=>{const o=new IntersectionObserver(([e])=>e.isIntersecting&&setGo(true),{threshold:.3});o.observe(ref.current);return()=>o.disconnect()},[]);
 useEffect(()=>{if(!go)return;let s,id;const f=t=>{s=s||t;const p=Math.min(1,(t-s)/2000);setN(1-Math.pow(1-p,3));if(p<1)id=requestAnimationFrame(f)};id=requestAnimationFrame(f);return()=>cancelAnimationFrame(id)},[go]);
 useEffect(()=>{const c=cv.current,x=c.getContext('2d');let id,w,h;const rs=()=>{w=c.width=c.clientWidth;h=c.height=c.clientHeight};rs();addEventListener('resize',rs);
  (function f(){x.clearRect(0,0,w,h);const cx=w*.2,cy=h*.5,t=Date.now()/5000;
   for(let r=1;r<=7;r++){const R=r*Math.max(w,h)*.09;x.strokeStyle='rgba(255,140,50,.16)';x.beginPath();x.arc(cx,cy,R,0,6.283);x.stroke();x.fillStyle='rgba(255,169,77,.7)';
    for(let k=0;k<r*9;k++){const a=k/(r*9)*6.283+t*(r%2?1:-1)*.6;x.fillRect(cx+R*Math.cos(a),cy+R*Math.sin(a),2.2,2.2)}}
   id=requestAnimationFrame(f)})();return()=>{cancelAnimationFrame(id);removeEventListener('resize',rs)}},[]);
 const A=stats.accuracy*n,C=2*Math.PI*76;
 return <div className="stats" ref={ref}><canvas ref={cv}/><div className="sg"><div className="gauge"><svg viewBox="0 0 180 180"><defs><linearGradient id="gg" x1="0" x2="1"><stop offset="0" stopColor="#FFA94D"/><stop offset="1" stopColor="#FF7A1A"/></linearGradient></defs>
  <circle cx="90" cy="90" r="76" fill="none" stroke="#2a2a2e" strokeWidth="12"/><circle cx="90" cy="90" r="76" fill="none" stroke="url(#gg)" strokeWidth="12" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C*(1-A/100)} transform="rotate(-90 90 90)"/></svg>
  <div className="gv"><b>{A.toFixed(1)}%</b><span>Annotation accuracy</span></div></div>
  <div className="sc">{[['boxes','Boxes labelled'],['clients','Clients'],['countries','Countries']].map(([k,l])=><div className="card2" key={k}><div className="num">{F[k](stats[k]*n)}</div><b>{l}</b></div>)}</div></div></div>}

/* 0. Interactive annotation playground: draw a box, get an IoU score against ground truth */
const GT=[[80,228,190,112,'Car'],[430,214,150,96,'Car'],[352,196,34,84,'Pedestrian']],JIT=[[4,-3,-6,5],[-3,4,5,-4],[2,-2,-3,4]];
const iou=(a,b)=>{const w=Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])),h=Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])),i=w*h;return i/(a[2]*a[3]+b[2]*b[3]-i)};
function demo(t){const T=2.4,n=GT.length,tt=t%(T*(n+1)),k=Math.floor(tt/T),p=Math.min(1,(tt%T)/1.3);
 const mk=i=>{const g=GT[i],j=JIT[i],r=[g[0]+j[0],g[1]+j[1],g[2]+j[2],g[3]+j[3]];return{r,cl:g[4],s:iou(r,g)}};
 const list=[];for(let i=0;i<k;i++)list.push(mk(i));if(k<n&&p>=1)list.push(mk(k));
 let drag=null;if(k<n&&p<1){const g=mk(k).r,e=1-Math.pow(1-p,3);drag=[g[0],g[1],g[0]+g[2]*e,g[1]+g[3]*e]}
 return{list,drag}}
export function Annotator(){const c=useRef(),B=useRef([]),D=useRef(null),U=useRef(false),CL=useRef('Car'),LR=useRef([]),[cl,setCl]=useState('Car'),[mt,setMt]=useState(false),[,tk]=useState(0),rd=()=>tk(n=>n+1);
 const pick=v=>{setCl(v);CL.current=v},pt=e=>{const b=c.current.getBoundingClientRect();return[(e.clientX-b.left)*720/b.width,(e.clientY-b.top)*420/b.height]};
 useEffect(()=>{setMt(true);const x=c.current.getContext('2d'),t0=performance.now();let id,key=-1;
  (function f(){const t=(performance.now()-t0)/1000,dm=U.current?null:demo(t),L=dm?dm.list:B.current,dr=dm?dm.drag:D.current;LR.current=L;if(dm&&dm.list.length!==key){key=dm.list.length;rd()}
   const g=x.createLinearGradient(0,0,0,150);g.addColorStop(0,'#ffd9b8');g.addColorStop(1,'#fff4ea');x.fillStyle=g;x.fillRect(0,0,720,150);
   x.fillStyle='#d9cfc4';[[0,70],[80,48],[160,96],[260,52],[450,66],[540,100],[640,60]].forEach(([a,h])=>x.fillRect(a,150-h,85,h));
   x.fillStyle='#4a4a50';x.fillRect(0,150,720,270);x.fillStyle='#3a3a40';x.beginPath();x.moveTo(300,150);x.lineTo(420,150);x.lineTo(720,420);x.lineTo(0,420);x.fill();
   x.strokeStyle='#f5f5f5';x.lineWidth=3;x.setLineDash([14,16]);x.beginPath();x.moveTo(360,150);x.lineTo(360,420);x.stroke();x.setLineDash([]);
   GT.forEach(([a,b,w,h,k],i)=>{x.fillStyle=k==='Pedestrian'?'#6b7280':['#e5e7eb','#c2410c'][i];x.fillRect(a,b,w,h);
    if(k!=='Pedestrian'){x.fillStyle='#111827';x.fillRect(a+w*.1,b+h*.12,w*.8,h*.3);x.fillStyle='#ef4444';x.fillRect(a+3,b+h*.7,w*.14,h*.1);x.fillRect(a+w-3-w*.14,b+h*.7,w*.14,h*.1)}});
   L.forEach(q=>{const[a,b,w,h]=q.r,s=q.cl+' '+q.s.toFixed(2);x.strokeStyle='#FF7A1A';x.lineWidth=2.5;x.strokeRect(a,b,w,h);x.font='600 12px system-ui,sans-serif';x.fillStyle=q.s>=.5?'#FF7A1A':'#6b7280';x.fillRect(a-1,b-19,x.measureText(s).width+12,18);x.fillStyle='#fff';x.fillText(s,a+5,b-6)});
   if(dr){x.setLineDash([6,4]);x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(dr[0],dr[1],dr[2]-dr[0],dr[3]-dr[1]);x.setLineDash([]);x.fillStyle='#FF7A1A';x.fillRect(dr[2]-4,dr[3]-4,8,8)}
   id=requestAnimationFrame(f)})();return()=>cancelAnimationFrame(id)},[]);
 const dn=e=>{U.current=true;c.current.setPointerCapture(e.pointerId);const p=pt(e);D.current=[p[0],p[1],p[0],p[1]];rd()};
 const mv=e=>{if(D.current){const p=pt(e);D.current[2]=p[0];D.current[3]=p[1]}};
 const up=()=>{const d=D.current;D.current=null;if(!d)return;const r=[Math.min(d[0],d[2]),Math.min(d[1],d[3]),Math.abs(d[2]-d[0]),Math.abs(d[3]-d[1])];if(r[2]<10||r[3]<10)return;
  let s=0;GT.forEach(g=>{if(g[4]===CL.current)s=Math.max(s,iou(r,g))});B.current.push({r,cl:CL.current,s});rd()};
 const L=mt?LR.current:[],avg=L.length?L.reduce((a,b)=>a+b.s,0)/L.length:0;
 return <><h2>Try it: <em>label an image</em></h2><p className="sub">Drag a box around each vehicle or pedestrian. Your box is scored against the ground truth using IoU (intersection over union), the standard way annotation accuracy is measured.</p>
 <div className="ann"><canvas ref={c} width="720" height="420" onPointerDown={dn} onPointerMove={mv} onPointerUp={up} onPointerCancel={up}/>
 <div className="pan"><div className="chips">{['Car','Truck','Pedestrian'].map(v=><label key={v}><input type="radio" name="cls" checked={cl===v} onChange={()=>pick(v)}/><span>{v}</span></label>)}</div>
  <div className="score"><small>Average IoU</small><b>{avg.toFixed(2)}</b></div>
  <pre>{L.length?L.slice(-3).map(q=>JSON.stringify({class:q.cl,bbox:[q.r[0],q.r[1],q.r[0]+q.r[2],q.r[1]+q.r[3]].map(Math.round),iou:+q.s.toFixed(2)})).join('\n'):'// drag a box on the image'}</pre>
  <small>{U.current?'Your turn: drag a box around a vehicle or pedestrian.':'Watching a demo. Click and drag on the image to try it yourself.'}</small>
  <div className="row"><button className="sm" onClick={()=>{B.current.pop();rd()}}>Undo</button><button className="sm" onClick={()=>{B.current=[];rd()}}>Clear</button><button className="sm" onClick={()=>{U.current=false;B.current=[];rd()}}>Watch demo</button></div></div></div></>}
