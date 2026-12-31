import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Github, Linkedin, Mail, Menu, X, Pause, Play, Check, Code2, Layers3, Database } from "lucide-react";
import BlackHole from "@/components/ui/black-hole";
import ProjectOrbit from "@/components/ui/project-orbit";
import ProjectStories from "@/components/ui/project-stories";

const links = [{label:"Work", id:"projects"}, {label:"About",id:"research"}, {label:"Stack",id:"stack"}, {label:"Contact",id:"contact"}];
const stack = [
  { icon: Code2, label: "Applied AI", text: "LLM applications, agent orchestration, retrieval systems and evaluation.", skills: ["Python", "LangChain", "RAG", "FAISS"] },
  { icon: Layers3, label: "Backend systems", text: "APIs, integrations, workflow services and dependable software.", skills: ["FastAPI", "Java", "Spring Boot", "Redis"] },
  { icon: Database, label: "Data & infrastructure", text: "Data pipelines, storage, cloud workflows and CI/CD.", skills: ["PostgreSQL", "MongoDB", "Docker", "AWS", "Kubernetes"] },
];
const getResume = () => import.meta.env.BASE_URL + "Md_Sahimuzzaman_resume-C1.pdf";

function SiteHeader() {
  const [menu, setMenu] = useState(false);
  useEffect(() => { const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape") setMenu(false)}; window.addEventListener("keydown",onKey); return()=>window.removeEventListener("keydown",onKey); },[]);
  return <header className="site-header">
    <nav aria-label="Main navigation" className="nav-inner">
      <a href="#top" className="brand" aria-label="MD Sahimuzzaman, home">Sahim<span>.</span></a>
      <div className="nav-links">{links.map(l=><a key={l.id} href={"#"+l.id}>{l.label}</a>)}</div>
      <div className="nav-actions">
        <a className="nav-cta" href="mailto:m.sahimuzzaman@gmail.com">Let's talk <ArrowUpRight size={15}/></a>
        <button aria-label={menu?"Close menu":"Open menu"} aria-expanded={menu} aria-controls="mobile-nav" className="menu-btn" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
      </div>
    </nav>
    {menu && <div className="mobile-nav" id="mobile-nav">{links.map(l=><a key={l.id} href={"#"+l.id} onClick={()=>setMenu(false)}>{l.label}<ArrowRight size={17}/></a>)}<a href={getResume()} target="_blank" rel="noreferrer" onClick={()=>setMenu(false)}>Résumé <ArrowUpRight size={17}/></a></div>}
  </header>;
}

function Hero() {
  const ref=useRef<HTMLElement>(null);
  const [visible,setVisible]=useState(true);
  const [tabVisible,setTabVisible]=useState(!document.hidden);
  const [motion,setMotion]=useState(()=>!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [scrolling,setScrolling]=useState(false);
  const [state,setState]=useState("idle");
  useEffect(()=>{
    const target=ref.current;
    const io=typeof IntersectionObserver === "undefined" ? undefined : new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting&&entry.intersectionRatio>=.18),{rootMargin:"0px",threshold:[0,.18]});
    if(target)io?.observe(target);
    const onVisibility=()=>setTabVisible(!document.hidden);
    const mql=window.matchMedia("(prefers-reduced-motion: reduce)");
    const onPreference=(e:MediaQueryListEvent)=>{ if(e.matches) setMotion(false); };
    document.addEventListener("visibilitychange",onVisibility);
    mql.addEventListener("change",onPreference);
    return()=>{io?.disconnect();document.removeEventListener("visibilitychange",onVisibility);mql.removeEventListener("change",onPreference)};
  },[]);
  useEffect(()=>{
    if(!motion){setScrolling(false);return}
    let timer=0,busy=false;
    const onScroll=()=>{
      if(!busy){busy=true;setScrolling(true)}
      window.clearTimeout(timer);
      timer=window.setTimeout(()=>{busy=false;setScrolling(false)},180);
    };
    window.addEventListener("scroll",onScroll,{passive:true});
    return()=>{window.clearTimeout(timer);window.removeEventListener("scroll",onScroll)}
  },[motion]);
  return <section className="hero" id="top" ref={ref}>
    <div className="hero-visual"><BlackHole active={visible&&tabVisible&&motion&&!scrolling} onStatus={setState}/></div>
    <div className="hero-scrim" aria-hidden="true"/>
    <div className="hero-inner">
      <div className="hero-copy">
        <div className="eyebrow"><span className="status-dot"/> ASSOCIATE AI ENGINEER</div>
        <h1><span className="hero-prefix">MD</span><span className="hero-name">Sahimuzzaman<span className="name-period">.</span></span></h1>
        <p className="hero-descriptor">I build intelligent systems<br className="desktop-break"/> with engineering discipline.</p>
        <p className="hero-bio">Agentic AI, reliable APIs and data-driven products.<br className="desktop-break"/> Currently engineering at Asrax Technologies.</p>
        <div className="hero-actions"><a href="#projects" className="btn-primary">Explore my work <ArrowRight size={18}/></a><a href={getResume()} target="_blank" rel="noreferrer" className="btn-secondary">View résumé <ArrowUpRight size={16}/></a></div>
      </div>
      <div className="hero-bottom"><a className="scroll-hint" href="#projects"><ArrowDown size={16}/> SCROLL TO EXPLORE</a><div className="render-widget">
        <span className="render-caption"><span className={"tiny-dot "+(state==="ready"?"active":"")}/>{state==="ready"?"LIVE VGPU":state==="unsupported"?"STATIC FALLBACK":state==="loading"?"INITIALIZING":state==="lightweight"?"LIGHTWEIGHT MOTION":"MOTION PAUSED"}</span>
        <button className="motion-btn" aria-label={motion?"Pause background animation":"Play background animation"} onClick={()=>setMotion(m=>!m)}>{motion?<Pause size={15}/>:<Play size={15}/>}</button>
      </div></div>
    </div>
  </section>;
}

function Contact() {
  const [status,setStatus]=useState<"idle"|"sending"|"success"|"error">("idle");
  async function handle(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if(status==="sending") return; const form=e.currentTarget;
    setStatus("sending");
    try {
      const res=await fetch(form.action,{method:"POST",body:new FormData(form),headers:{Accept:"application/json"}});
      if(!res.ok)throw Error("Unable to submit");
      setStatus("success");form.reset();
    } catch {setStatus("error");}
  }
  return <section id="contact" className="section contact">
    <div><p className="section-index">04 / CONTACT</p><h2>Let's build<br/>something useful.</h2><p className="section-lead">Open to opportunities in AI engineering, agentic applications and backend development.</p><div className="socials"><a href="mailto:m.sahimuzzaman@gmail.com"><Mail size={17}/> Email</a><a href="https://github.com/sahim99" target="_blank" rel="noreferrer"><Github size={17}/> GitHub</a><a href="https://www.linkedin.com/in/md-sahimuzzaman-7976902b6/" target="_blank" rel="noreferrer"><Linkedin size={17}/> LinkedIn</a></div></div>
    <form action="https://formspree.io/f/xqabonqk" method="POST" onSubmit={handle}>
      <label>Your name<input name="name" required autoComplete="name" placeholder="Name"/></label><label>Email address<input name="email" required type="email" autoComplete="email" placeholder="you@example.com"/></label><label>Message<textarea name="message" required rows={4} placeholder="Tell me about your project..."/></label>
      <button type="submit" className="btn-primary" disabled={status==="sending"}>{status==="sending"?"Sending…":"Send message"}<ArrowUpRight size={17}/></button>
      <p role="status" className="form-status">{status==="success"?<><Check size={16}/> Message sent.</>:status==="error"?"Could not send. Please email directly.":""}</p>
    </form>
  </section>;
}

export default function App() {
  useEffect(()=>{
    if(window.matchMedia("(prefers-reduced-motion: reduce), (max-width:850px), (pointer:coarse)").matches || !("IntersectionObserver" in window)) return;
    const targets=document.querySelectorAll<HTMLElement>(".profile-copy,.portrait,.stack-card,.contact>div,.contact form");
    const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add("reveal-in");observer.unobserve(entry.target)}},{threshold:.12});
    targets.forEach(target=>{target.classList.add("reveal-ready");observer.observe(target)});
    return()=>{observer.disconnect();targets.forEach(target=>target.classList.remove("reveal-ready","reveal-in"))};
  },[]);
  return <><a href="#projects" className="skip-link">Skip to content</a><SiteHeader/><main>
    <Hero/>
    <div className="content-shell">
      <div className="ticker" aria-label="Core technologies"><span>CURRENT FOCUS</span>{["AGENTIC AI","RAG SYSTEMS","BACKEND APIs","DATA ENGINEERING"].map(t=><strong key={t}>{t}</strong>)}</div>
      <section className="section" id="projects">
        <ProjectOrbit/>
        <ProjectStories/>
      </section>
      <section id="research" className="section profile">
        <div className="portrait"><img src={import.meta.env.BASE_URL+"profile.jpg"} alt="MD Sahimuzzaman" loading="lazy"/><span>AI ENGINEER / INDIA</span></div>
        <div className="profile-copy"><p className="section-index">02 / ABOUT</p><h2>Curiosity meets<br/>robust engineering.</h2><p className="section-lead">I'm MD Sahimuzzaman, an Associate AI Engineer at Asrax Technologies. I work across agent workflows, applied AI, backend systems and dependable software.</p><div className="profile-facts"><div><label>EXPERIENCE</label><strong>Asrax Technologies</strong><span>February 2026 – Present</span></div><div><label>EDUCATION</label><strong>B.Tech · AI & ML</strong><span>Techno International New Town, 2021–25</span></div><div><label>CERTIFICATIONS</label><strong>AWS Cloud Technical Essentials</strong><span>DevOps on AWS: Code, Build & Test</span></div></div></div>
      </section>
      <section id="stack" className="section"><p className="section-index">03 / CAPABILITIES</p><h2>Tools for real work.</h2><div className="stack-grid">{stack.map(s=><div className="stack-card" key={s.label}><s.icon size={20}/><h3>{s.label}</h3><p>{s.text}</p><div className="skill-list">{s.skills.map(t=><span key={t}>{t}</span>)}</div></div>)}</div></section>
      <Contact/>
      <footer><span className="brand">Sahim<span>.</span></span><p>© 2026 MD Sahimuzzaman</p><a href="#top" className="text-link">Back to top <ArrowUpRight size={15}/></a></footer>
    </div></main></>;
}
