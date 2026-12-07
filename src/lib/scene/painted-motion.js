/* Home's authored places, using master's attention line and backdrop handoff.
 * One canvas/context, one live renderer; only the current place and its successor decode.
 * A complete still is ALWAYS under the canvas, including during switches and failures. */
import { createLandscape } from './renderer.js';
const clamp = (v,a,b) => Math.min(b,Math.max(a,v));
export async function startPaintedMotion() {
  const root=document.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)'), mobile=matchMedia('(max-width: 768px)');
  const places=[...document.querySelectorAll('main [data-painted-place], footer [data-painted-place]')];
  if (!places.length || reduce.matches || document.hidden) return;
  const stage=document.createElement('div'); stage.className='painted-motion-stage'; stage.setAttribute('aria-hidden','true');
  const canvas=document.createElement('canvas'); canvas.className='painted-motion-canvas';
  const live=document.createElement('div'); live.className='painted-motion-live'; live.append(canvas);
  document.body.prepend(stage); stage.append(live);
  const css=getComputedStyle(root);
  const num=name=>parseFloat(css.getPropertyValue(name));
  const sec=name=>{ const v=css.getPropertyValue(name).trim(); return parseFloat(v)*(v.endsWith('ms')?.001:1); };
  const tokens={focus:{desktop:{blur:num('--focus-blur'),bright:num('--focus-brightness'),sat:num('--focus-saturate')},mobile:{blur:num('--focus-blur-mobile'),bright:num('--focus-brightness-mobile'),sat:num('--focus-saturate-mobile')},scale:num('--focus-scale')},focusSeconds:sec('--motion-focus'),arrivalStagger:sec('--motion-arrival-stagger'),arrivalOvershoot:num('--motion-arrival-overshoot')};
  const scenes=places.map(place=>JSON.parse(place.querySelector('[data-painted-scene]').textContent));
  const items=new Map(), decoded=new Map(), failed=new Set();
  let gl=null, creating=false, firstFrame=false, current=-1, reading=false, serial=0, dead=false, fadeTimer=0, backdropTimer=0, glIndex=-1, visible=true, hasBackdrop=false, heroArrived=false, hasScrolled=scrollY>0, bounds=[], workTop=Infinity, pageHeight=0;
  const first=document.querySelector('[data-scene-focus]');
  const context=document.querySelector('[data-scene-context]');
  const title=context?.querySelector('[data-scene-context-title]');
  const mount=index=>{
    const place=places[index]; if(!place) return null;
    const template=place.querySelector('template[data-painted-layers]');
    if(template) template.replaceWith(template.content.cloneNode(true));
    if(!items.has(index)) {
      const item=place.cloneNode(true); item.querySelectorAll('script,noscript').forEach(el=>el.remove());
      item.removeAttribute('data-painted-place'); item.classList.add('painted-motion-backdrop');
      stage.insertBefore(item,live); items.set(index,item);
    }
    return [...place.querySelectorAll('.painted-plane img')];
  };
  const load=index=>{
    if(index<0 || index>=places.length || failed.has(index)) return Promise.resolve(null);
    if(decoded.has(index)) return decoded.get(index);
    const imgs=mount(index);
    const promise=Promise.all(imgs.map(img=>img.decode())).then(()=>imgs).catch(()=>{ failed.add(index); return null; });
    decoded.set(index,promise); return promise;
  };
  const updateBounds=()=>{
    bounds=places.map(place=>{ const r=place.getBoundingClientRect(); return {top:r.top+scrollY,bottom:r.bottom+scrollY}; });
    workTop=first ? first.getBoundingClientRect().top+scrollY : Infinity;
    pageHeight=root.scrollHeight;
  };
  // Master's sliding reading line gives short contact/footer sections their turn at the end.
  const choose=()=>{
    const line=innerHeight*.45, left=pageHeight-innerHeight-scrollY;
    const at=scrollY+line+(innerHeight-1-line)*clamp(1-left/(innerHeight*.5),0,1);
    let best=0,distance=Infinity;
    bounds.forEach((b,i)=>{ const d=b.top<=at && b.bottom>=at?0:Math.min(Math.abs(b.top-at),Math.abs(b.bottom-at)); if(d<distance){distance=d;best=i;} });
    return best;
  };
  const scrollDepth=index=>clamp(((scrollY+innerHeight*.45-bounds[index].top)/Math.max(1,bounds[index].bottom-bounds[index].top))*2-1,-1,1);
  const guideState=()=>root.classList.toggle('motion-guide-paused',document.hidden || bounds[0].bottom<=scrollY || bounds[0].top>=scrollY+innerHeight);
  const fallback=()=>{
    // A failed cut has a separate flattened delivery fallback, not the failed texture URL.
    for(const index of failed) {
      if(places[index].querySelector('.painted-poster')) continue;
      const img=new Image(); img.className='painted-failure-poster'; img.alt='';
      img.src=mobile.matches ? scenes[index].still.delivery.mobile.src : scenes[index].still.delivery.small.src;
      places[index].querySelector('.painted-window').append(img);
    }
    dead=true; serial++; clearTimeout(fadeTimer); clearTimeout(backdropTimer); gl?.stop(); gl=null; stage.remove();
    root.classList.remove('painted-motion-on','scene-3d','scene-gl-on','scene-still-on','motion-guide','scene-reading');
    context?.setAttribute('inert','');
    cleanup.forEach(fn=>fn());
  };
  const reveal=index=>{
    const item=items.get(index);
    items.forEach((other,key)=>{other.style.zIndex=key===index?'2':'1';});
    // As on master, fade the new opaque place OVER the old one. Never dissolve both
    // toward the dark canvas, which would create a brightness dip between places.
    item.style.transition='none';
    if(hasBackdrop) {item.classList.remove('is-on');void item.offsetWidth;item.style.transition='';item.classList.add('is-on');}
    else {item.classList.add('is-on');void item.offsetWidth;item.style.transition='';hasBackdrop=true;}
    clearTimeout(backdropTimer);
    backdropTimer=setTimeout(()=>{
      for(const [key,other] of items) if(key!==current) {
        other.classList.remove('is-on');
        if(key!==current+1) {other.remove();items.delete(key);decoded.delete(key);}
      }
    },sec('--motion-scene-fade')*1000+50);
    stage.dataset.place=scenes[index].id;
  };
  // As on master: one WebGL renderer, made once, for the hero's place. Every other place is its
  // painted still cross-fading in over it, so a section change never compiles a shader or
  // uploads a texture during scroll. Returning to the hero uncovers the same renderer.
  const uncover=index=>{
    live.dataset.hour=places[index].dataset.hour;
    gl.setCovered(!visible || document.hidden); gl.setScroll(scrollDepth(index));
    canvas.classList.add('is-on');
    clearTimeout(fadeTimer); fadeTimer=setTimeout(()=>root.classList.remove('scene-still-on'),sec('--motion-handoff')*1000+50);
  };
  async function show(index) {
    if(dead || index===current) return;
    current=index; const version=++serial;
    clearTimeout(fadeTimer);
    canvas.classList.remove('is-on');
    gl?.setCovered(true);
    const imgs=await load(index);
    if(dead || version!==serial) return;
    if(!imgs) { fallback(); return; }
    reveal(index);
    root.classList.add('painted-motion-on','scene-3d','scene-still-on');
    if(hasScrolled) load(index+1); // Prefetch the successor only once the reader moves.
    if(index!==0) return;
    if(gl) { uncover(index); return; }
    if(creating) return;
    creating=true;
    live.dataset.hour=places[index].dataset.hour;
    const placeCss=getComputedStyle(places[index]);
    const scene={...scenes[index],layers:scenes[index].layers.map(l=>({...l,hourBright:parseFloat(placeCss.getPropertyValue(`--light-${l.slot ?? 'mid'}`))||1,hourSat:parseFloat(placeCss.getPropertyValue('--light-saturation'))||1}))};
    // The guide's animations are enabled only after the same successful WebGL gate.
    try {
      const landscape=await createLandscape({canvas,scene,imgs,tokens,mobile:()=>mobile.matches,dark:false,reading,arrival:!heroArrived && scrollY<innerHeight/2,
        onLost:fallback,
        onFirstFrame:()=>{
          if(dead) return;
          heroArrived=true;
          firstFrame=true; root.classList.add('scene-gl-on','motion-guide'); guideState();
          if(gl && current===0) uncover(0);
        }});
      if(dead || reduce.matches) {landscape.stop();return;}
      gl=landscape; glIndex=0; gl.setState({reading}); gl.setScroll(scrollDepth(0));
      gl.setCovered(current!==0 || !visible || document.hidden); gl.start();
      if(firstFrame && current===0) uncover(0);
    } catch(error) { console.info('[scene] keeping painted stills',error); fallback(); }
  }
  const onScroll=()=>{
    if(dead) return;
    const line=innerHeight*.45;
    const nextReading=workTop-scrollY<(reading?line+8:line);
    if(nextReading!==reading) {reading=nextReading;root.classList.toggle('scene-reading',reading);gl?.setState({reading});}
    context?.toggleAttribute('inert',!reading);
    const next=choose();
    if(reading && title) {
      const section=places[next].closest('.painted-stop');
      const label=section?.dataset.sceneStop ?? section?.querySelector('h2')?.textContent ?? '';
      if(title.textContent!==label) title.textContent=label;
    }
    show(next);
    gl?.setScroll(scrollDepth(next));
    gl?.setCovered(!visible || document.hidden || glIndex!==current || !bounds.some(b=>b.bottom>scrollY && b.top<scrollY+innerHeight));
    guideState();
  };
  const cleanup=[];
  const listen=(target,event,fn,options)=>{ target.addEventListener(event,fn,options);cleanup.push(()=>target.removeEventListener(event,fn,options)); };
  listen(window,'scroll',()=>{hasScrolled=true;onScroll();load(current+1);},{passive:true});
  listen(window,'resize',()=>{updateBounds();onScroll();});
  listen(document,'visibilitychange',onScroll);
  listen(reduce,'change',()=>{if(reduce.matches) fallback();});
  // Keyboard focus gets the same place even if Tab did not scroll it onto the reading line.
  listen(document,'focusin',event=>{
    const section=event.target.closest?.('.painted-stop');
    const index=places.findIndex(place=>place.closest('.painted-stop')===section);
    if(index>=0) show(index);
  });
  const visibility=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    gl?.setCovered(!visible || document.hidden || glIndex!==current);
  }); visibility.observe(stage); cleanup.push(()=>visibility.disconnect());
  const observer=new ResizeObserver(()=>{updateBounds();onScroll();}); observer.observe(document.body); cleanup.push(()=>observer.disconnect());
  window.__scene={scene:scenes[0],state:()=>({reading,gl:!!gl,still:!canvas.classList.contains('is-on'),backdrop:scenes[current]?.id}),gl:()=>gl};
  updateBounds(); onScroll();
  await show(choose());
}
