import { ArrowUpRight } from "lucide-react";
import { orbitProjects } from "./project-orbit";
const details=[
 {problem:"Turn messy business documents into useful next steps.",built:"A document-to-action workspace with structured extraction, evidence-linked answers and evaluation.",tags:["Next.js","RAG","pgvector","Neon"],repo:"https://github.com/sahim99/rag-based-docops"},
 {problem:"Extract useful structured information from web pages with less manual work.",built:"A Streamlit application combines Selenium browser-based collection, content cleaning and Groq LLM-assisted parsing into tables, lists and summaries. The repository documents local setup; no public hosted demo is claimed.",tags:["Python","Selenium","Streamlit","Groq"],repo:null},
 {problem:"Connect shopping, store operations and customer questions.",built:"An e-commerce storefront with an admin panel and an assistant that can respond to customer questions.",tags:["React","E-commerce","Chatbot"],repo:"https://github.com/sahim99/winder-enterprise"},
 {problem:"Help investors understand and manage portfolios across web and mobile.",built:"Contributed to the Portfolio module at Asrax Technologies: backend portfolio services, web UI and Android application. AM Investment is available on web, Google Play and the App Store.",tags:["Portfolio module","Backend","Web UI","Android"],repo:null},
 {problem:"Make repository maintenance easier to review.",built:"A fixture-tested n8n and Python workflow reproduces a bug, prepares a patch and records test evidence for human review. Demonstration uses a controlled fixture, not a live scanner.",tags:["Python","n8n","GitHub","Testing"],repo:"https://github.com/sahim99/repoguard-ai"},
 {problem:"Separate trade research from execution and risk.",built:"A paper research terminal for sector movement, specialist agents and risk evidence. Synthetic demo; no verified profitability or live orders.",tags:["Agent workflows","Risk checks","Paper simulation"],repo:null}
];
export default function ProjectStories(){
 return <div className="project-fieldnotes" id="project-fieldnotes"><div className="fieldnotes-heading"><div><span className="section-index">PROJECT FIELDNOTES</span><h3>Under the hood.</h3></div><a href="#top" className="text-link">Back to top <ArrowUpRight size={14}/></a></div>
 {details.map((d,i)=>{
  const project=orbitProjects[i];
  return <article className="fieldnote" id={"project-"+project.slug} data-story={i} data-project={project.slug} key={project.slug}>
   <div className="fieldnote-screen"><div className="fieldnote-screen-bar"><span/><span/><span/><b>{project.title}</b><small>0{i+1}/0{details.length}</small></div><img loading="lazy" decoding="async" src={import.meta.env.BASE_URL+"project-shots/"+project.slug+".webp"} alt={project.imageCredit??project.title+" actual public demo screenshot"}/>{project.imageCredit&&<p className="fieldnote-credit">{project.imageCredit}. <a href={project.imageSource} target="_blank" rel="noreferrer">{project.slug==="ai-web-scraper"?"README source":"Launch source"} <ArrowUpRight size={12}/></a></p>}</div>
   <div className="fieldnote-copy"><span className="section-index">0{i+1} / {project.kind}</span><h3>{project.title}</h3><p className="story-problem">{d.problem}</p><p>{d.built}</p><div className="skill-list">{d.tags.map(t=><span key={t}>{t}</span>)}</div><div className="story-links"><a className="text-link" href={project.url} target="_blank" rel="noreferrer">{project.linkLabel??(project.slug==="am-investment"?"Official web app":"Live demo")} <ArrowUpRight size={14}/></a>{project.android&&<a className="text-link" href={project.android} target="_blank" rel="noreferrer">Google Play <ArrowUpRight size={14}/></a>}{project.ios&&<a className="text-link" href={project.ios} target="_blank" rel="noreferrer">App Store <ArrowUpRight size={14}/></a>}{d.repo&&<a className="text-link" href={d.repo} target="_blank" rel="noreferrer">Source <ArrowUpRight size={14}/></a>}</div></div>
  </article>
 })}
 </div>
}
