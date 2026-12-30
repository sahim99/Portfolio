import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

type OrbitProject={title:string;kind:string;slug:string;url:string;imageCredit?:string;imageSource?:string;android?:string;ios?:string};
export const orbitProjects:OrbitProject[] = [
  {title:"DocOps", kind:"Document intelligence",slug:"docops",url:"https://rag-based-docops.vercel.app/"},
  {title:"RepoGuard AI",kind:"Repository maintenance",slug:"repoguard",url:"https://repoguard-web-gateway.vercel.app/"},
  {title:"Winder Enterprise",kind:"E-commerce + assistant",slug:"winder",url:"https://winder-enterprise.vercel.app/"},
  {title:"AM Investment",kind:"Portfolio module · Asrax",slug:"am-investment",url:"https://am.asrax.in/",imageCredit:"Public launch screenshot — AM Investment web dashboard",imageSource:"https://www.producthunt.com/products/am-investment-platform",android:"https://play.google.com/store/apps/details?id=com.asrax.aminvestment",ios:"https://apps.apple.com/us/app/am-investment/id6814531859"},
  {title:"Agentic Trading",kind:"Synthetic paper-trading demo",slug:"trading",url:"https://agentic-trading-vercel-preview.vercel.app/"},
];
const count=orbitProjects.length;
const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n));

export default function ProjectOrbit(){
 const track=useRef<HTMLDivElement>(null),stage=useRef<HTMLDivElement>(null);
 const cards=useRef<(HTMLAnchorElement|null)[]>([]);
 const position=useRef(0),size=useRef({width:0,height:0}),manualAt=useRef<number|null>(null);
 const activeRef=useRef(0),[active,setActive]=useState(0);
 const reduced=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 function paint(value:number){
  const pos=clamp(value,0,count-1);position.current=pos;
  const current=Math.round(pos);
  if(activeRef.current!==current){activeRef.current=current;setActive(current)}
  const {width,height}=size.current;if(!width||!height)return;
  const narrow=width<=700;
  cards.current.forEach((card,i)=>{
   if(!card)return;
   const delta=i-pos,abs=Math.abs(delta),isActive=i===current;
   const phase=i*Math.PI+delta*Math.PI*.60;
   const depth=Math.sin(phase),cos=Math.cos(phase);
   const radius=width*(narrow?.245:.32);
   const side=i%2===0?1:-1;
   let x=side*radius*(.82+.18*Math.cos(delta*1.7));
   // Keep the foreground project legible, while rear screens wind behind the portrait.
   if(isActive)x=side*Math.max(Math.abs(x),width*(narrow?.225:.29));
   const y=height*(isActive?(narrow?.10:.045):.015+clamp(delta*.24,-.31,.31));
   const scale=isActive?1:clamp(.86-abs*.09+depth*.035,.58,.87);
   const shown=abs<1.56;
   card.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) perspective(850px) rotateY(${(isActive?cos*-5:depth*15).toFixed(1)}deg) rotateX(${(-delta*10).toFixed(1)}deg) scale(${scale.toFixed(3)})`;
   card.style.opacity=shown?(isActive?"1":String(clamp(.83-abs*.14,.58,.82))):"0";
   card.style.zIndex=String(isActive?12:3+Math.round((depth+1)*2));
   card.style.visibility=shown?"visible":"hidden";
   card.tabIndex=shown?0:-1;card.setAttribute("aria-hidden",shown?"false":"true");
   card.dataset.active=isActive?"true":"false";
  });
 }
 useLayoutEffect(()=>{
  const el=stage.current;if(!el)return;
  const measure=()=>{size.current={width:el.clientWidth,height:el.clientHeight};paint(position.current)};
  measure();const ro=new ResizeObserver(measure);ro.observe(el);
  window.addEventListener("resize",measure,{passive:true});
  return()=>{ro.disconnect();window.removeEventListener("resize",measure)}
 },[]);
 useEffect(()=>{
  const el=track.current,scene=stage.current;if(!el||!scene)return;
  let frame=0,visible=false;
  const update=()=>{
   frame=0;if(!visible)return;
   if(manualAt.current!==null){if(Math.abs(window.scrollY-manualAt.current)<24)return;manualAt.current=null}
   const bounds=el.getBoundingClientRect();
   const stickyTop=Number.parseFloat(getComputedStyle(scene).top)||0;
   const travel=Math.max(1,el.offsetHeight-scene.offsetHeight);
   const p=clamp((stickyTop-bounds.top)/travel,0,1);
   const value=p*(count-1);paint(reduced()?Math.round(value):value)
  };
  const onScroll=()=>{if(visible&&!frame)frame=requestAnimationFrame(update)};
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)onScroll()},{threshold:0});
  io.observe(el);window.addEventListener("scroll",onScroll,{passive:true});
  window.addEventListener("resize",onScroll,{passive:true});
  return()=>{io.disconnect();window.removeEventListener("scroll",onScroll);window.removeEventListener("resize",onScroll);cancelAnimationFrame(frame)}
 },[]);
 const turn=(direction:number)=>{manualAt.current=window.scrollY;paint(activeRef.current+direction)};
 const current=orbitProjects[active];
 return <div className="orbit-showcase">
  <div className="orbit-intro"><div><p className="section-index">01 / SELECTED WORK</p><h2>Ideas, in <em>orbit.</em></h2><p>Five projects across intelligent systems, product engineering and automation.</p></div><a className="text-link" href="https://github.com/sahim99" target="_blank" rel="noreferrer">All repositories <ArrowUpRight size={16}/></a></div>
  <div className="helix-track" ref={track}>
   <div ref={stage} className="orbit-stage vertical-orbit" data-orbit-active={active}>
    <div className="orbit-ground" aria-hidden="true"/>
    <div className="helix-loop helix-loop-one" aria-hidden="true"/><div className="helix-loop helix-loop-two" aria-hidden="true"/>
    <div className="orbit-label orbit-label-top"><i/> PORTFOLIO / SELECTED PROJECTS</div>
    <div className="orbit-center"><img src={import.meta.env.BASE_URL+"orbit-portrait.webp"} alt="MD Sahimuzzaman" loading="lazy" decoding="async"/></div>
    {orbitProjects.map((p,i)=><a key={p.slug} ref={el=>{cards.current[i]=el}} className="orbit-tile" href={p.url} target="_blank" rel="noreferrer" aria-label={p.title+" — "+p.kind+" (opens in new tab)"}>
     <div className="orbit-tile-window"><span/><span/><span/><i>{p.slug}</i></div><img loading="lazy" decoding="async" src={import.meta.env.BASE_URL+"project-shots/"+p.slug+".webp"} alt={p.imageCredit??p.title+" actual public demo screenshot"}/><div className="orbit-tile-caption"><div><strong>{p.title}</strong><small>{p.kind}</small></div><ArrowUpRight size={15}/></div>
    </a>)}
    <div className="helix-mini-nav orbit-nav"><button onClick={()=>turn(-1)} disabled={active===0} aria-label="Previous project"><ChevronLeft size={17}/></button><button onClick={()=>turn(1)} disabled={active===count-1} aria-label="Next project"><ChevronRight size={17}/></button></div><div className="sr-only orbit-active-detail" aria-live="polite"><strong>{current.title}</strong><span>{current.kind}</span></div>
    <a className="helix-scroll-hint" href="#project-fieldnotes">PROJECT DETAILS <ArrowDownRight size={13}/></a>
   </div>
   <div className="helix-tail"><div className="helix-tail-intro"><div><span className="section-index">EXPLORE PROJECTS</span><h3>Five projects. One portfolio.</h3></div><a href="#project-fieldnotes" className="text-link">View details <ArrowDownRight size={16}/></a></div><div className="helix-quick-links">{orbitProjects.map((p,i)=><a href={"#project-"+p.slug} key={p.slug}><span>0{i+1}</span><strong>{p.title}</strong><ArrowDownRight size={14}/></a>)}</div><a className="text-link helix-tail-top" href="#top">Back to top <ArrowUpRight size={14}/></a></div>
  </div>
 </div>
}
