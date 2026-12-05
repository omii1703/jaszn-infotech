import {read} from '@/lib/db';
import {Annotator,CarViewer,Fusion,Stats} from '@/components/Scenes';
import Contact from '@/components/Contact';
export const dynamic='force-dynamic';
const SV=[['2D bounding boxes','Tight, class-accurate boxes on camera frames.'],['3D LiDAR cuboids','Oriented boxes on point clouds with size, yaw and track IDs.'],['Semantic segmentation','Per-pixel and per-point labels for roads, vehicles and people.'],['QA and export','Multi-stage review, delivered as JSON, KITTI or custom formats.']];
export default async function Home(){const stats=await read('stats');return <>
 <nav><a href="#top" className="brand"><img src="/mark.png" alt=""/><span>JASZN <i>INFOTECH</i></span></a><div><a href="#try">Try it</a><a href="#services">Services</a><a href="#fusion">Fusion</a><a href="#stats">Results</a><a href="#contact" className="cta">Contact</a></div></nav>
 <header id="top" className="hero"><iframe src="/hero.html" title="LiDAR annotation 3D scene"/></header>
 <div id="try" className="band soft"><section className="s"><Annotator/></section></div>
 <section id="services" className="s"><h2>Our <em>services</em></h2><p className="sub">Data annotation that gives autonomous-driving and robotics AI a clear view of the world.</p>
  <div className="grid">{SV.map(([t,d])=><div className="card" key={t}><h3>{t}</h3><p>{d}</p></div>)}</div><div style={{height:24}}/><CarViewer/></section>
 <div id="fusion" className="band dark"><section className="s"><Fusion/></section></div>
 <section id="stats" className="s"><Stats stats={stats}/></section>
 <div id="contact" className="band soft"><section className="s"><Contact/></section></div>
 <footer><img src="/logo.png" alt="JASZN Infotech" height="64"/><p>© {new Date().getFullYear()} JASZN Infotech · Coimbatore, Tamil Nadu</p></footer></>}
