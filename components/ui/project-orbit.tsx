import { useEffect, useRef } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

type OrbitProject={title:string;kind:string;slug:string;url:string;imageCredit?:string;imageSource?:string;android?:string;ios?:string;linkLabel?:string};
export const orbitProjects:OrbitProject[] = [
  {title:"DocOps", kind:"Document intelligence",slug:"docops",url:"https://rag-based-docops.vercel.app/"},
  {title:"AI Web Scraper",kind:"AI-powered data extraction",slug:"ai-web-scraper",url:"https://github.com/sahim99/Ai-Web-Scraper",linkLabel:"Source repository",imageCredit:"AI Web Scraper repository README screenshot — Streamlit UI",imageSource:"https://github.com/sahim99/Ai-Web-Scraper/blob/main/image.png"},
  {title:"Winder Enterprise",kind:"E-commerce + assistant",slug:"winder",url:"https://winder-enterprise.vercel.app/"},
  {title:"AM Investment",kind:"Portfolio module · Asrax",slug:"am-investment",url:"https://am.asrax.in/",imageCredit:"Public launch screenshot — AM Investment web dashboard",imageSource:"https://www.producthunt.com/products/am-investment-platform",android:"https://play.google.com/store/apps/details?id=com.asrax.aminvestment",ios:"https://apps.apple.com/us/app/am-investment/id6814531859"},
  {title:"RepoGuard AI",kind:"Repository maintenance",slug:"repoguard",url:"https://repoguard-web-gateway.vercel.app/"},
  {title:"Agentic Trading",kind:"Synthetic paper-trading demo",slug:"trading",url:"https://agentic-trading-vercel-preview.vercel.app/"},
];

const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n));
const count=orbitProjects.length;

export default function ProjectOrbit(){
 const stage=useRef<HTMLDivElement>(null);
 const tiles=useRef<(HTMLAnchorElement|null)[]>([]);
 const variant="gallery";
 useEffect(()=>{
  const el=stage.current;if(!el)return;
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0,visible=false,width=0,height=0,top=0;
  const paint=()=>{
   frame=0;
   const p=motion.matches?.5:clamp((window.scrollY-top+innerHeight)/(height+innerHeight),0,1);
   const compact=width<680;
   const phase=(p-.5)*Math.PI;
   const radius=width*(compact?.269:.30);
   const yRadius=height*.33;
   el.dataset.progress=p.toFixed(3);
   tiles.current.forEach((tile,i)=>{
    if(!tile)return;
    // The six cards remain in reading order. Their parallax waves are
    // coherent; no threshold, hiding, scale jump, or forced scroll runway.
    const side=i%2===0?-1:1;
    const wave=Math.sin(phase+i*.76);
    const x=side*radius+wave*(compact?width*.028:width*.035);
    const y=height*.5+(i/(count-1)*2-1)*yRadius+Math.sin(phase)*(compact?19:25)+wave*3;
    const tilt=wave*(compact?1.2:3.5);
    tile.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) translate(-50%,-50%) rotateY(${tilt.toFixed(2)}deg)`;
    tile.style.opacity="1";
    tile.style.zIndex=String(i===2||i===5?5:12);
   });
  };
  const measure=()=>{const rect=el.getBoundingClientRect();width=rect.width;height=rect.height;top=rect.top+scrollY;paint()};
  const scroll=()=>{if(visible&&!frame)frame=requestAnimationFrame(paint)};
  const ro=new ResizeObserver(measure);ro.observe(el);measure();
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){measure();scroll()}},{threshold:0});io.observe(el);
  addEventListener("scroll",scroll,{passive:true});addEventListener("resize",measure,{passive:true});
  motion.addEventListener("change",measure);
  return()=>{ro.disconnect();io.disconnect();removeEventListener("scroll",scroll);removeEventListener("resize",measure);motion.removeEventListener("change",measure);cancelAnimationFrame(frame)}
 },[variant]);
 return <div className="orbit-showcase">
  <div className="orbit-intro"><div><p className="section-index">01 / SELECTED WORK</p><h2>Ideas, in <em>orbit.</em></h2><p>Six projects across intelligent systems, product engineering and automation.</p></div><a className="text-link" href="https://github.com/sahim99" target="_blank" rel="noreferrer">All repositories <ArrowUpRight size={16}/></a></div>
  <div ref={stage} className="ribbon-stage" data-variant={variant}>
    <div className="ribbon-aura" aria-hidden="true"/>
    <svg className="ribbon-path" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="gallery-thread" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#d7a982" stopOpacity=".22"/><stop offset=".52" stopColor="#e0b28a" stopOpacity=".48"/><stop offset="1" stopColor="#d7a982" stopOpacity=".16"/></linearGradient></defs>
      <path d="M 210 170 C 210 230 790 242 790 302 S 210 374 210 434 S 790 506 790 566 S 210 638 210 698 S 790 770 790 830" fill="none" stroke="url(#gallery-thread)" strokeWidth="1.1" vectorEffect="non-scaling-stroke"/>
    </svg>
    <div className="ribbon-label"><i/> PORTFOLIO / SELECTED PROJECTS</div>
    <a className="ribbon-details" href="#project-fieldnotes">PROJECT DETAILS <ArrowDownRight size={13}/></a>
    <div className="ribbon-person"><img src={import.meta.env.BASE_URL+"orbit-portrait.webp"} alt="MD Sahimuzzaman" loading="lazy" decoding="async"/></div>
    {orbitProjects.map((p,i)=><a key={p.slug} ref={el=>{tiles.current[i]=el}} className="ribbon-card" href={"#project-"+p.slug} aria-label={"Details: "+p.title} data-project={p.slug}>
     <div className="ribbon-window"><span/><span/><span/><i>0{i+1}</i></div><img loading="lazy" decoding="async" src={import.meta.env.BASE_URL+"project-shots/"+p.slug+".webp"} alt={p.imageCredit??p.title+" actual interface"}/><div className="ribbon-caption"><strong>{p.title}</strong><ArrowDownRight size={14}/></div>
    </a>)}
  </div>
 </div>
}
