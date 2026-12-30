"use client";

import { useEffect, useRef, useState } from "react";
import { createRenderer } from "./black-hole-utils/renderer";

/**
 * VGPU's official Black Hole renderer. The upstream rendering pipeline and
 * WGSL remain unchanged. These host-only safeguards preserve scroll, avoid
 * unhandled startup errors, and let an inaccessible GPU fall back gracefully.
 */
export function Example({ active = true, onStatus }: { active?: boolean; onStatus?: (state: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState("idle");
  const statusRef = useRef(onStatus);
  const rendererRef = useRef<ReturnType<typeof createRenderer> | null>(null);
  const activeRef = useRef(active);
  const readyRef = useRef(false);
  const failedRef = useRef(false);
  useEffect(() => { statusRef.current = onStatus; }, [onStatus]);
  const update = (value: string) => { setState(value); statusRef.current?.(value); };
  useEffect(() => {
    activeRef.current = active;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!active) { rendererRef.current?.setPaused(true); update("paused"); return; }
    if (failedRef.current || !navigator.gpu) { update("unsupported"); return; }
    if (rendererRef.current) {
      rendererRef.current.setPaused(false);
      update(readyRef.current ? "ready" : "loading");
      return;
    }
    update("loading");
    let failed = false;
    const renderer = createRenderer({canvas,onError: (error) => { console.warn("Black Hole renderer unavailable", error instanceof Error ? error.message : error); failed = true; failedRef.current = true; readyRef.current = false; update("unsupported"); }, onFirstFrame: () => { if(!failed) { readyRef.current = true; update(activeRef.current ? "ready" : "paused"); } }});
    rendererRef.current = renderer;
    void renderer.ready.then(() => {
      if (rendererRef.current !== renderer) return;
      renderer.setPaused(!activeRef.current);
      if(failed) update("unsupported");
      else if(!activeRef.current) update("paused");
    }).catch((error: unknown) => { console.warn("Black Hole initialization unavailable",error instanceof Error ? error.message : error); if (rendererRef.current === renderer) { failedRef.current = true; update("unsupported"); } });
  }, [active]);
  useEffect(() => () => { rendererRef.current?.dispose(); rendererRef.current = null; readyRef.current = false; }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-black" data-render-status={state} aria-hidden="true">
      <div className="black-hole-poster" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}black-hole-poster.webp)` }} />
      <canvas ref={canvasRef} className={"block h-full w-full touch-pan-y transition-opacity duration-700 " + (state === "ready" ? "opacity-100" : "opacity-0")} />
    </div>
  );
}

export default Example;
