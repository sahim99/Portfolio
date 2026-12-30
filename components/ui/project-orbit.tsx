import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

export const orbitProjects = [
  {title:"DocOps", kind:"Document intelligence",slug:"docops",url:"https://rag-based-docops.vercel.app/"},
  {title:"RepoGuard AI",kind:"Repository maintenance",slug:"repoguard",url:"https://repoguard-web-gateway.vercel.app/"},
  {title:"Winder Enterprise",kind:"E-commerce + assistant",slug:"winder",url:"https://winder-enterprise.vercel.app/"},
  {title:"Evidence Lens",kind:"Evaluation UI concept",slug:"evidence",url:"https://evidence-lens-openfinsearch.vercel.app/"},
  {title:"Agentic Trading",kind:"Synthetic paper-trading demo",slug:"trading",url:"https://agentic-trading-vercel-preview.vercel.app/"},
];

export default function ProjectOrbit(){
 const stage=useRef<HTMLDivElement>(null);
 const cards=useRef<(HTMLAnchorElement|null)[]>([]);
 const position=useRef(0),size=useRef({width:0,height:0});
 const [active,setActive]=useState(0);const activeRef=useRef(0);
 const manualAt=useRef<number|null>(null);
 const mobile=()=>window.matchMedia("(max-width:700px), (pointer:coarse)").matches;
 function paint(value:number){
  position.current=Math.max(0,Math.min(orbitProjects.length-1,value));
  const current=Math.round(position.current);
  if(activeRef.current!==current){activeRef.current=current;setActive(current)}
  const {width,height}=size.current;
  cards.current.forEach((card,i)=>{
   if(!card)return;
   if(mobile()){card.removeAttribute("style");card.removeAttribute("tabindex");card.removeAttribute("aria-hidden");return}
   const delta=i-position.current,abs=Math.abs(delta);
   const shown=abs<1.58;
   // A rising/falling helix: side, depth and vertical position share one scroll coordinate.
   const phase=delta*Math.PI*.82;
   const side=i%2===0?1:-1;
   const x=width*side*(.305+.018*Math.cos(phase));
   const y=height*Math.max(-.34,Math.min(.34,delta*.245));
   const isActive=i===current;
   const scale=isActive?1-Math.min(.5,abs)*.07:1-Math.min(1.5,abs)*.19;
   card.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) perspective(850px) rotateX(${(-delta*12).toFixed(1)}deg) rotateY(${(-side*8).toFixed(1)}deg) scale(${scale.toFixed(3)})`;
   const layer=String(isActive?12:4-Math.min(2,Math.round(abs))),opacity=shown?(isActive?"1":String(Math.max(.66,1-abs*.23))):"0";
   if(card.style.zIndex!==layer)card.style.zIndex=layer;
   if(card.style.opacity!==opacity)card.style.opacity=opacity;
   card.style.visibility=shown?"visible":"hidden";
   card.tabIndex=shown?0:-1;card.setAttribute("aria-hidden",shown?"false":"true");
  })
 }
 useLayoutEffect(()=>{
  const el=stage.current;if(!el)return;
  const measure=()=>{size.current={width:el.clientWidth,height:el.clientHeight};paint(position.current)};
  measure();const ro=typeof ResizeObserver==="undefined"?undefined:new ResizeObserver(measure);
  ro?.observe(el);window.addEventListener("resize",measure,{passive:true});return()=>{ro?.disconnect();window.removeEventListener("resize",measure)}
 },[]);
 useEffect(()=>{
  const el=stage.current;if(!el)return;
  let frame=0,visible=false;
  const update=()=>{frame=0;if(!visible||mobile())return;
   if(manualAt.current!==null){if(Math.abs(window.scrollY-manualAt.current)<24)return;manualAt.current=null}
   const bounds=el.getBoundingClientRect();
   const p=Math.max(0,Math.min(1,(window.innerHeight*.82-bounds.top)/(bounds.height*.84+window.innerHeight*.62)));
   const value=p*(orbitProjects.length-1);
   paint(window.matchMedia("(prefers-reduced-motion: reduce)").matches?Math.round(value):value)
  };
  const onScroll=()=>{if(!frame&&visible&&!mobile())frame=requestAnimationFrame(update)};
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)onScroll()},{threshold:.01});
  io.observe(el);window.addEventListener("scroll",onScroll,{passive:true});
  return()=>{io.disconnect();window.removeEventListener("scroll",onScroll);cancelAnimationFrame(frame)}
 },[]);
 const turn=(direction:number)=>{manualAt.current=window.scrollY;paint(activeRef.current+direction)};
 const current=orbitProjects[active];
 return <div className="orbit-showcase">
  <div className="orbit-intro"><div><p className="section-index">01 / SELECTED WORK</p><h2>Ideas, in <em>orbit.</em></h2><p>Five projects across intelligent systems, product engineering and automation.</p></div><a className="text-link" href="https://github.com/sahim99" target="_blank" rel="noreferrer">All repositories <ArrowUpRight size={16}/></a></div>
  <div ref={stage} className="orbit-stage vertical-orbit" data-orbit-active={active}>
   <div className="orbit-ground" aria-hidden="true"/>
   <div className="orbit-label orbit-label-top"><i/> PORTFOLIO / SELECTED PROJECTS</div>
   <div className="orbit-label orbit-label-bottom"><ArrowDownRight size={14}/> SCROLL TO REVEAL EACH PROJECT</div>
   <div className="orbit-center"><img src={import.meta.env.BASE_URL+"orbit-portrait.webp"} alt="MD Sahimuzzaman" loading="lazy" decoding="async"/></div>
   {orbitProjects.map((p,i)=><a key={p.slug} ref={el=>{cards.current[i]=el}} className="orbit-tile" href={p.url} target="_blank" rel="noreferrer" aria-label={p.title+" — "+p.kind+" (opens in new tab)"}>
   <div className="orbit-tile-window"><span/><span/><span/><i>{p.slug}</i></div><img loading="lazy" decoding="async" src={import.meta.env.BASE_URL+"project-shots/"+p.slug+".webp"} alt={p.title+" actual public demo screenshot"}/><div className="orbit-tile-caption"><div><strong>{p.title}</strong><small>{p.kind}</small></div><ArrowUpRight size={15}/></div></a>)}
  </div>
  <div className="orbit-controls"><div className="orbit-nav"><button onClick={()=>turn(-1)} disabled={active===0} aria-label="Previous project"><ChevronLeft size={18}/></button><button onClick={()=>turn(1)} disabled={active===orbitProjects.length-1} aria-label="Next project"><ChevronRight size={18}/></button></div><div className="orbit-active-detail"><strong>{current.title}</strong><span>{current.kind}</span></div><p><span className="orbit-count">0{active+1} / 05</span></p></div>
  <div className="orbit-project-links">{orbitProjects.map(p=><a key={p.slug} href={p.url} target="_blank" rel="noreferrer">{p.title}<ArrowUpRight size={14}/></a>)}</div>
 </div>
}
