import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export const orbitProjects = [
  {title:"DocOps", kind:"Document intelligence",slug:"docops",url:"https://rag-based-docops.vercel.app/"},
  {title:"RepoGuard AI",kind:"Repository maintenance",slug:"repoguard",url:"https://repoguard-web-gateway.vercel.app/"},
  {title:"Winder Enterprise",kind:"E-commerce + assistant",slug:"winder",url:"https://winder-enterprise.vercel.app/"},
  {title:"Evidence Lens",kind:"Evaluation UI concept",slug:"evidence",url:"https://evidence-lens-openfinsearch.vercel.app/"},
  {title:"Agentic Trading",kind:"Synthetic paper-trading demo",slug:"trading",url:"https://agentic-trading-vercel-preview.vercel.app/"},
];

export default function ProjectOrbit(){
  const stage=useRef<HTMLDivElement>(null);
  const [motion,setMotion]=useState(()=>!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [hover,setHover]=useState(false);
  const [focus,setFocus]=useState(false);
  const [visible,setVisible]=useState(false);
  const [angle,setAngle]=useState(-Math.PI/3);
  useEffect(()=>{
    const io=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.05});
    if(stage.current)io.observe(stage.current);
    const m=window.matchMedia("(prefers-reduced-motion: reduce)");const change=(e:MediaQueryListEvent)=>{if(e.matches)setMotion(false)};
    m.addEventListener("change",change);
    return()=>{io.disconnect();m.removeEventListener("change",change)};
  },[]);
  useEffect(()=>{
    if(!motion||hover||focus||!visible)return;
    let prev=performance.now();
    const timer=window.setInterval(()=>{
      const now=performance.now(),elapsed=Math.min(100,now-prev);prev=now;
      if(!document.hidden)setAngle(a=>a+elapsed*Math.PI*2/46000);
    },40);
    return()=>window.clearInterval(timer);
  },[motion,hover,focus,visible]);
  const turn=(direction:number)=>setAngle(a=>a+direction*Math.PI*2/orbitProjects.length);
  return <div className="orbit-showcase">
    <div className="orbit-intro"><div><p className="section-index">01 / SELECTED WORK</p><h2>Ideas, in <em>orbit.</em></h2><p>Five projects across intelligent systems, product engineering and automation.</p></div><a className="text-link" href="https://github.com/sahim99" target="_blank" rel="noreferrer">All repositories <ArrowUpRight size={16}/></a></div>
    <div ref={stage} className="orbit-stage" data-orbit-running={motion&&!hover&&!focus&&visible} data-orbit-visible={visible} data-orbit-hover={hover} data-orbit-focus={focus} onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocusCapture={()=>setFocus(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocus(false)}}>
      <div className="orbit-ground" aria-hidden="true"/>
      <div className="orbit-label orbit-label-top"><i/> PORTFOLIO / SELECTED PROJECTS</div>
      <div className="orbit-label orbit-label-bottom"><ArrowDownRight size={14}/> SELECT A SCREEN TO EXPLORE</div>
      <div className="orbit-center"><img src={import.meta.env.BASE_URL+"orbit-portrait.webp"} alt="MD Sahimuzzaman" loading="lazy"/></div>
      {orbitProjects.map((p,i)=>{
        const theta=angle+i*Math.PI*2/orbitProjects.length;
        const x=Math.sin(theta),z=Math.cos(theta);
        const front=z>0;
        const distance=0.29+0.065*Math.abs(x);
        const left=50 + (x<0?-1:1)*distance*100*Math.max(.67,Math.abs(x));
        return <a key={p.slug} className="orbit-tile" href={p.url} target="_blank" rel="noreferrer"
          style={{left:left+"%",top:(51+z*13)+"%",transform:`translate(-50%,-50%) perspective(800px) rotateY(${-x*30}deg) rotateZ(${x*4}deg) scale(${.83+z*.13})`,zIndex:front?10+Math.round(z*5):2,opacity:front?1:.78}}
          aria-label={p.title+" — "+p.kind+" (opens in new tab)"}>
          <div className="orbit-tile-window"><span/><span/><span/><i>{p.slug}</i></div><img loading="lazy" src={import.meta.env.BASE_URL+"project-shots/"+p.slug+".webp"} alt={p.title+" actual public demo screenshot"}/><div className="orbit-tile-caption"><div><strong>{p.title}</strong><small>{p.kind}</small></div><ArrowUpRight size={15}/></div>
        </a>
      })}
    </div>
    <div className="orbit-controls"><div className="orbit-nav"><button onClick={()=>turn(-1)} aria-label="Previous project"><ChevronLeft size={18}/></button><button onClick={()=>setMotion(v=>!v)} aria-label={motion?"Pause project orbit":"Play project orbit"}>{motion?<Pause size={15}/>:<Play size={15}/>}</button><button onClick={()=>turn(1)} aria-label="Next project"><ChevronRight size={18}/></button></div><p>Explore the live demos <span className="orbit-count">01 — 05</span></p></div>
    <div className="orbit-project-links">{orbitProjects.map(p=><a key={p.slug} href={p.url} target="_blank" rel="noreferrer">{p.title}<ArrowUpRight size={14}/></a>)}</div>
  </div>
}
