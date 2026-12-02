'use client';

import {useEffect,useRef} from 'react';

export default function HandScene() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const host = ref.current;
    if (!host) return;
    const motion = matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)');
    let controller: AbortController;
    let stop: (()=>void) | undefined;
    async function sync() {
      controller?.abort();
      controller = new AbortController();
      const {signal} = controller;
      stop?.();
      stop = undefined;
      if (!motion.matches || !host) return;
      try {
        const {mountRibbon} = await import('./gel-ribbon');
        if (signal.aborted) return;
        const dispose = await mountRibbon(host,signal);
        if (!signal.aborted) stop = dispose;
        else dispose();
      } catch { /* The first paint already contains the complete still composition. */ }
    }
    sync();
    motion.addEventListener('change',sync);
    return ()=>{
      controller?.abort();
      stop?.();
      motion.removeEventListener('change',sync);
    };
  },[]);
  return (
    <div className="hand-scene" ref={ref} role="img" aria-label="Alongamento Molde F1 do estúdio, com acabamento dourado e uma fita perolada ao redor da mão">
      <img className="gel-still" src="/scene/gel-atras.webp" width="900" height="900" alt="" />
      <img className="hand-photo" src="/scene/mao-f1.webp" width="452" height="452" fetchPriority="high" alt="" />
      <img className="gel-still" src="/scene/gel-frente.webp" width="900" height="900" alt="" />
    </div>
  );
}
