// Exercise the renderer's scheduling contract without a browser. This fake GL is NOT
// shader/visual validation: the sandbox cannot listen for the real browser check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLandscape } from '../src/lib/scene/renderer.js';

test('draws only while moving, pauses covered/hidden, caps DPR, and disposes on stop', async () => {
  const saved = new Map();
  const install=(key,value)=>{saved.set(key,Object.getOwnPropertyDescriptor(globalThis,key));Object.defineProperty(globalThis,key,{configurable:true,writable:true,value});};
  let now=0, sequence=0, inFrame=false, deleted=0;
  const frames=new Map(), constants=new Map();
  const gl=new Proxy({}, {get(_,key) {
    if (/^[A-Z_0-9]+$/.test(key)) {if(!constants.has(key)) constants.set(key,constants.size+1);return constants.get(key);}
    if(key==='getError') return ()=>0;
    if(key==='isContextLost') return ()=>false;
    if(key==='getShaderParameter') return ()=>true;
    if(key==='getProgramParameter') return (_,kind)=>kind===gl.ACTIVE_UNIFORMS?0:true;
    if(key==='getShaderPrecisionFormat') return ()=>({precision:23});
    if(key==='getAttribLocation') return (_,name)=>name==='position'?0:1;
    if(key==='checkFramebufferStatus') return ()=>gl.FRAMEBUFFER_COMPLETE;
    if(key.startsWith('create')) return ()=>({});
    if(key.startsWith('delete')) return ()=>{deleted++;};
    return ()=>{};
  }});
  const canvas=new EventTarget();
  Object.defineProperties(canvas,{
    clientWidth:{get(){assert(!inFrame,'layout read in animation frame');return 390;}},
    clientHeight:{get(){assert(!inFrame,'layout read in animation frame');return 780;}},
  });
  canvas.getContext=()=>gl; canvas.getBoundingClientRect=()=>({top:0});
  const document=new EventTarget(); document.hidden=false;document.documentElement=new EventTarget();document.querySelector=()=>null;
  let disconnected=false;
  try {
    install('window',new EventTarget());install('document',document);
    install('devicePixelRatio',3);install('innerWidth',390);install('innerHeight',844);
    install('performance',{now:()=>now});
    install('getComputedStyle',()=>({getPropertyValue:()=>'.5',transitionDuration:'0.4s'}));
    install('matchMedia',()=>({matches:true}));
    install('Image',class {naturalWidth=390;naturalHeight=844;complete=true;async decode() {}});
    install('ResizeObserver',class {observe(){}disconnect(){disconnected=true;}});
    install('requestAnimationFrame',fn=>{const id=++sequence;frames.set(id,fn);return id;});
    install('cancelAnimationFrame',id=>frames.delete(id));
    const pump=(limit=1000)=>{
      let n=0;
      while(frames.size && n++<limit){now+=50;const batch=[...frames.values()];frames.clear();inFrame=true;try{batch.forEach(fn=>fn(now));}finally{inFrame=false;}}
      assert(n<limit,'renderer did not settle');
    };
    const scene={grid:[1536,1024],layers:['sky','far','mid','near'].map((name,i)=>({name,slot:name,cap:[i*12,i*4],anchor:[.5,.5],mobileAnchor:[.5,.5],touchesTop:true,motion:i===0?'drift':null}))};
    const tokens={focus:{desktop:{blur:7,bright:.45,sat:.65},mobile:{blur:5,bright:.36,sat:.6},scale:1.025},focusSeconds:.55,arrivalStagger:.12,arrivalOvershoot:.107};
    let first=0;
    const renderer=await createLandscape({canvas,scene,imgs:scene.layers.map(l=>({src:`${l.name}.webp`})),tokens,mobile:()=>true,arrival:true,onFirstFrame:()=>first++});
    renderer.start();pump();
    assert.equal(first,1);assert(renderer.info().frames>10);assert.equal(canvas.width,585,'phone DPR must cap at 1.5');
    assert.equal(frames.size,0,'idle must leave no RAF scheduled');
    const before=renderer.info().frames;
    renderer.setScroll(.7);document.hidden=true;pump();assert.equal(renderer.info().frames,before,'hidden frame must not draw');
    document.hidden=false;document.dispatchEvent(new Event('visibilitychange'));pump();assert(renderer.info().frames>before);
    renderer.setCovered(true);renderer.setScroll(.9);assert.equal(frames.size,0);
    renderer.setCovered(false);renderer.setState({reading:true});pump();assert.equal(renderer.info().focus,1);
    for(const p of renderer.info().planes) p.offset.forEach((offset,i)=>assert(Math.abs(offset)<=p.capScreenPx[i]+.02));
    renderer.stop();assert.equal(frames.size,0);assert(disconnected);assert(deleted>0,'GPU resources released');
    document.dispatchEvent(new Event('visibilitychange'));assert.equal(frames.size,0,'stopped renderer must not wake');
  } finally {
    for(const [key,descriptor] of saved) {if(descriptor) Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}
  }
});
