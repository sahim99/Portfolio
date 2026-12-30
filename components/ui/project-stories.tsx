import { ArrowUpRight } from "lucide-react";
import { orbitProjects } from "./project-orbit";
const details=[
 {problem:"Turn messy business documents into useful next steps.",built:"A document-to-action workspace with structured extraction, evidence-linked answers and evaluation.",tags:["Next.js","RAG","pgvector","Neon"],repo:"https://github.com/sahim99/rag-based-docops"},
 {problem:"Make repository maintenance easier to review.",built:"A fixture-tested n8n and Python workflow that reproduces a bug, prepares a patch and records test evidence for human review.",tags:["Python","n8n","GitHub","Testing"],repo:"https://github.com/sahim99/repoguard-ai"},
 {problem:"Connect shopping, store operations and customer questions.",built:"An e-commerce storefront with an admin panel and an assistant that can respond to customer questions.",tags:["React","E-commerce","Chatbot"],repo:"https://github.com/sahim99/winder-enterprise"},
 {problem:"Make benchmark comparisons easier to understand.",built:"An independent research-interface concept illustrating financial retrieval evaluation using clearly labelled synthetic data.",tags:["UI design","Evaluation","Synthetic data"],repo:"https://github.com/sahim99/evidence-lens"},
 {problem:"Separate trade research from execution and risk.",built:"A paper research terminal for sector movement, specialist agents and risk evidence. Synthetic demo; no verified profitability or live orders.",tags:["Agent workflows","Risk checks","Paper simulation"],repo:null}
];
export default function ProjectStories(){
 return <div className="project-fieldnotes"><div className="fieldnotes-heading"><div><span className="section-index">PROJECT FIELDNOTES</span><h3>Under the hood.</h3></div><span className="section-index">01 — 05</span></div>
 {details.map((d,i)=>{
  const project=orbitProjects[i];
  return <article className="fieldnote" data-story={i} data-project={project.slug} key={project.slug}>
   <div className="fieldnote-screen"><div className="fieldnote-screen-bar"><span/><span/><span/><b>{project.title}</b><small>0{i+1}/05</small></div><img loading="lazy" decoding="async" src={import.meta.env.BASE_URL+"project-shots/"+project.slug+".webp"} alt={project.title+" actual public demo screenshot"}/></div>
   <div className="fieldnote-copy"><span className="section-index">0{i+1} / {project.kind}</span><h3>{project.title}</h3><p className="story-problem">{d.problem}</p><p>{d.built}</p><div className="skill-list">{d.tags.map(t=><span key={t}>{t}</span>)}</div><div className="story-links"><a className="text-link" href={project.url} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={14}/></a>{d.repo&&<a className="text-link" href={d.repo} target="_blank" rel="noreferrer">Source <ArrowUpRight size={14}/></a>}</div></div>
  </article>
 })}
 </div>
}
