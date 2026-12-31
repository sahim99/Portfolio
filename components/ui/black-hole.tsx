"use client";
import {useEffect,useRef,useState} from "react";
import type {createRenderer} from "./black-hole-utils/renderer";
export function Example({active=true,onStatus}:{active?:boolean;onStatus?:(state:string)=>void}){
 const canvasRef=useRef<HTMLCanvasElement>(null),rendererRef=useRef<ReturnType<typeof createRenderer>|null>(null);
 const [state,setState]=useState("idle");
 const activeRef=useRef(active),statusRef=useRef(onStatus),readyRef=useRef(false),failedRef=useRef(false),starting=useRef(false),lightweightRef=useRef(false);
 useEffect(()=>{statusRef.current=onStatus},[onStatus]);
 const update=(value:string)=>{if(value==="lightweight")lightweightRef.current=true;setState(value);statusRef.current?.(value)};
 useEffect(()=>{
  activeRef.current=active;
  if(!active){rendererRef.current?.setPaused(true);update("paused");return}
  const coarse=window.matchMedia("(max-width:700px),(pointer:coarse)").matches;
  const reduced=window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  const device=(navigator as Navigator&{connection?:{saveData?:boolean};deviceMemory?:number});const connection=device.connection;
  if(coarse||reduced||connection?.saveData||(device.deviceMemory!==undefined&&device.deviceMemory<4)||failedRef.current||!navigator.gpu){update(reduced?"paused":"lightweight");return}
  if(rendererRef.current){rendererRef.current.setPaused(false);update(readyRef.current?"ready":"loading");return}
  if(starting.current)return;
  starting.current=true;update("loading");
  void import("./black-hole-utils/renderer").then(({createRenderer})=>{
   starting.current=false;
   if(!activeRef.current||!canvasRef.current)return;
   let failed=false;
   const renderer=createRenderer({canvas:canvasRef.current,onError:()=>{failed=true;failedRef.current=true;readyRef.current=false;update(activeRef.current?"lightweight":"paused")},onFirstFrame:()=>{if(!failed){readyRef.current=true;update(activeRef.current?"ready":"paused")}}});
   rendererRef.current=renderer;
   void renderer.ready.then(()=>{renderer.setPaused(!activeRef.current);if(failed)update(activeRef.current?"lightweight":"paused");else if(!activeRef.current)update("paused")}).catch(()=>{failedRef.current=true;update(activeRef.current?"lightweight":"paused")})
  }).catch(()=>{starting.current=false;failedRef.current=true;update(activeRef.current?"lightweight":"paused")});
 },[active]);
 useEffect(()=>()=>{rendererRef.current?.dispose();rendererRef.current=null;activeRef.current=false},[]);
 return <div className="relative h-full w-full overflow-hidden bg-black" data-render-status={state} aria-hidden="true">
  <div className="black-hole-poster" data-motion={active||lightweightRef.current||state==="loading"} data-motion-running={active&&state!=="ready"} style={{backgroundImage:`url(${import.meta.env.BASE_URL}black-hole-poster.webp)`}}/>
  <canvas ref={canvasRef} data-interactive={state==="ready"} className={"block h-full w-full transition-opacity duration-500 "+((state==="ready"||(state==="paused"&&readyRef.current&&!failedRef.current))?"opacity-100":"opacity-0")}/>
 </div>
}
export default Example;
