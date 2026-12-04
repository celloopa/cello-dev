/* Native WebGL plumbing for master's pixel-camera renderer. Only the operations that
 * renderer uses are implemented here; its art, springs, cover fit and blur stay there.
 * No engine, scene traversal per frame beyond four planes, or third-party dependency. */
export const SRGBColorSpace = 'srgb', LinearFilter = 1, NormalBlending = 1;
export class Color {
  constructor(hex) {
    const n = parseInt(hex.slice(1), 16);
    this.value = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => {
      v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
    });
  }
}
const vector = (x = 0, y = 0, z = 0) => ({ x, y, z, set(x,y,z) { Object.assign(this,{x,y,z}); }, setScalar(s) { this.set(s,s,s); } });
export class Scene { children = []; add(node) { this.children.push(node); } }
export class Group extends Scene { scale = vector(1,1,1); }
export class OrthographicCamera {
  constructor(left,right,top,bottom) { Object.assign(this,{left,right,top,bottom}); }
  updateProjectionMatrix() {}
}
export class PlaneGeometry { constructor(width,height) { Object.assign(this,{width,height}); } }
export class Mesh {
  scale = vector(1,1,1); position = vector();
  constructor(geometry,material) { Object.assign(this,{geometry,material}); }
}
export class ShaderMaterial { constructor(options) { Object.assign(this,options); } }
export class Texture { constructor(image) { this.image = image; } }
export class WebGLRenderTarget {
  texture = new Texture(null);
  constructor(width,height) { this.setSize(width,height); }
  setSize(width,height) { Object.assign(this,{width,height}); this.texture.target = this; }
}
export class WebGLRenderer {
  autoClear = true; debug = {}; info = { render: { calls: 0 } };
  capabilities = { getMaxAnisotropy: () => 1 };
  constructor({canvas}) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power', premultipliedAlpha: true });
    if (!this.gl) throw new Error('WebGL unavailable');
    this.programs = new Map(); this.textures = new Map(); this.targets = new Map();
    const gl = this.gl;
    this.buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
    // xyz, uv (two triangles). Textures upload flipped, so uv.y = 0 is the bottom.
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-0.5,-0.5,0,0,0, .5,-.5,0,1,0, -.5,.5,0,0,1, -.5,.5,0,0,1, .5,-.5,0,1,0, .5,.5,0,1,1]),gl.STATIC_DRAW);
    this.ratio = 1; this.clear = [0,0,0];
  }
  getContext() { return this.gl; }
  setPixelRatio(ratio) { this.ratio = ratio; }
  setClearColor(color) { this.clear = color.value; }
  setSize(w,h) { this.canvas.width = Math.max(1,Math.round(w*this.ratio)); this.canvas.height = Math.max(1,Math.round(h*this.ratio)); }
  initTexture(texture) {
    if (this.textures.has(texture)) return this.textures.get(texture);
    const gl = this.gl, handle = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,handle);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if (texture.image) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture.image);
    }
    this.textures.set(texture,handle); return handle;
  }
  setRenderTarget(target) {
    const gl = this.gl; this.target = target;
    if (!target) { gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,this.canvas.width,this.canvas.height); return; }
    let entry = this.targets.get(target);
    if (!entry) {
      entry = { framebuffer: gl.createFramebuffer() }; this.targets.set(target,entry);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,entry.framebuffer);
    if (entry.width !== target.width || entry.height !== target.height) {
      const handle = this.initTexture(target.texture); gl.bindTexture(gl.TEXTURE_2D,handle);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,target.width,target.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,handle,0);
      Object.assign(entry,{width:target.width,height:target.height});
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Scene framebuffer incomplete');
    }
    gl.viewport(0,0,target.width,target.height);
  }
  program(material) {
    let p = this.programs.get(material); if (p) return p;
    const gl = this.gl;
    const compile = (type,source) => {
      const shader = gl.createShader(type); gl.shaderSource(shader,source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) { const log=gl.getShaderInfoLog(shader); gl.deleteShader(shader); throw new Error(log); }
      return shader;
    };
    const precision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision ? 'highp' : 'mediump';
    const defines = Object.keys(material.defines ?? {}).map(name => `#define ${name}\n`).join('');
    const vertex = compile(gl.VERTEX_SHADER,`precision ${precision} float;\nattribute vec3 position; attribute vec2 uv; uniform mat4 projectionMatrix, modelViewMatrix;\n${material.vertexShader}`);
    const fragment = compile(gl.FRAGMENT_SHADER,`precision ${precision} float;\n${defines}${material.fragmentShader}`);
    const handle = gl.createProgram(); gl.attachShader(handle,vertex); gl.attachShader(handle,fragment); gl.linkProgram(handle);
    gl.deleteShader(vertex); gl.deleteShader(fragment);
    if (!gl.getProgramParameter(handle,gl.LINK_STATUS)) { const log=gl.getProgramInfoLog(handle); gl.deleteProgram(handle); throw new Error(log); }
    const uniforms = [];
    for (let i=0; i<gl.getProgramParameter(handle,gl.ACTIVE_UNIFORMS); i++) {
      const info = gl.getActiveUniform(handle,i);
      uniforms.push({name:info.name.replace(/\[0\]$/,''),type:info.type,size:info.size,location:gl.getUniformLocation(handle,info.name)});
    }
    p={handle,uniforms,position:gl.getAttribLocation(handle,'position'),uv:gl.getAttribLocation(handle,'uv')}; this.programs.set(material,p); return p;
  }
  render(scene,camera) {
    const gl = this.gl;
    if (this.autoClear) { gl.clearColor(...this.clear,1); gl.clear(gl.COLOR_BUFFER_BIT); this.info.render.calls=0; }
    const render = (node,groupScale=1) => {
      if (node.children) { node.children.forEach(child => render(child,groupScale*(node.scale?.x ?? 1))); return; }
      const m = node.material, p = this.program(m); gl.useProgram(p.handle);
      gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
      for (const [loc,size,offset] of [[p.position,3,0],[p.uv,2,12]]) if(loc>=0) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,size,gl.FLOAT,false,20,offset); }
      const w=camera.right-camera.left, h=camera.top-camera.bottom;
      const projection = [2/w,0,0,0, 0,2/h,0,0, 0,0,1,0, 0,0,0,1];
      const sx=node.geometry.width*node.scale.x*groupScale, sy=node.geometry.height*node.scale.y*groupScale;
      const model = [sx,0,0,0, 0,sy,0,0, 0,0,1,0, node.position.x*groupScale,node.position.y*groupScale,0,1];
      let textureUnit=0;
      for(const u of p.uniforms) {
        let value = u.name==='projectionMatrix' ? projection : u.name==='modelViewMatrix' ? model : m.uniforms[u.name]?.value;
        if(value===undefined) continue;
        if(u.type===gl.SAMPLER_2D) {
          gl.activeTexture(gl.TEXTURE0+textureUnit); gl.bindTexture(gl.TEXTURE_2D,this.initTexture(value)); gl.uniform1i(u.location,textureUnit++);
        } else if(u.type===gl.FLOAT_MAT4) gl.uniformMatrix4fv(u.location,false,value);
        else if(u.type===gl.FLOAT_VEC3) gl.uniform3fv(u.location,value.value ?? value);
        else if(u.type===gl.FLOAT_VEC2) gl.uniform2fv(u.location,value);
        else if(u.size>1) gl.uniform1fv(u.location,value);
        else gl.uniform1f(u.location,value);
      }
      gl.disable(gl.DEPTH_TEST);
      if(m.transparent) { gl.enable(gl.BLEND); gl.blendFunc(m.premultipliedAlpha ? gl.ONE : gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA); }
      else gl.disable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES,0,6); this.info.render.calls++;
    };
    render(scene);
  }
  dispose() {
    const gl=this.gl;
    this.programs.forEach(p=>gl.deleteProgram(p.handle)); this.textures.forEach(t=>gl.deleteTexture(t));
    this.targets.forEach(t=>gl.deleteFramebuffer(t.framebuffer)); gl.deleteBuffer(this.buffer);
  }
}
