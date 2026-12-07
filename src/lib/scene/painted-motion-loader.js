/* Tiny home-only entry. HTML and the painted still render first; motion has no input gate. */
export function queuePaintedMotion() {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const allowed = () => !reduce.matches && navigator.connection?.saveData !== true && new URLSearchParams(location.search).get('gl') !== '0';
  const queue = () => {
    if (!allowed()) return;
    if(document.hidden) { document.addEventListener('visibilitychange',queue,{once:true}); return; }
    const idle = window.requestIdleCallback ?? (fn => setTimeout(fn,120));
    idle(async () => {
      if (!allowed()) return;
      try { const { startPaintedMotion } = await import('./painted-motion.js'); if(document.hidden) {queue();return;} await startPaintedMotion(); }
      catch (error) { root.classList.remove('painted-motion-on','scene-3d','scene-gl-on','motion-guide'); console.info('[scene] keeping painted stills',error); }
    }, {timeout:600});
  };
  // Master's poster/font gate: let the complete first screen paint before hidden cuts
  // compete for the connection. Neither the sign nor its button depends on this promise.
  const poster=document.querySelector('[data-eager] .painted-poster img');
  Promise.all([poster?.decode().catch(()=>{}),document.fonts.ready]).then(()=>
    requestAnimationFrame(() => requestAnimationFrame(queue)));
}
