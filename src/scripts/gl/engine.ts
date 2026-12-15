// One small WebGL renderer for the world frames. It draws one photo (or a transition between two)
// into the frame rectangle, cover-fitted around the photo's focus point, with the motion of each world.
// The DOM <img> underneath stays the source of truth and the fallback.
import FRAG from './frame.frag?raw';

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

type Tex = { t: WebGLTexture; w: number; h: number; used: number };
export type FrameState = {
  rect: [number, number, number, number]; // css px in canvas space (x, y, w, h)
  a: HTMLImageElement; b: HTMLImageElement | null; mix: number;
  fa: [number, number]; fb: [number, number];
  mode: number; vel: number; night: number; dusk: number; ptr: [number, number]; ptrOn: number;
};

export class Engine {
  canvas = document.createElement('canvas');
  gl: WebGLRenderingContext;
  prog: WebGLProgram;
  u: Record<string, WebGLUniformLocation | null> = {};
  tex = new Map<HTMLImageElement, Tex>();
  pending = new Set<HTMLImageElement>();
  maxW = 2048;
  w = 0; h = 0; dpr = 1;
  t0 = performance.now();
  lost = false;

  constructor() {
    const gl = this.canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no webgl');
    this.gl = gl;
    this.canvas.setAttribute('aria-hidden', 'true');
    this.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; });
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link');
    this.prog = prog;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['uRes', 'uRect', 'uA', 'uB', 'uSA', 'uSB', 'uFA', 'uFB', 'uMix', 'uTime', 'uVel', 'uMode', 'uNight', 'uDusk', 'uPtr', 'uPtrOn', 'uInk'])
      this.u[n] = gl.getUniformLocation(prog, n);
    gl.uniform1i(this.u.uA, 0);
    gl.uniform1i(this.u.uB, 1);
    gl.uniform3f(this.u.uInk, 55 / 255, 43 / 255, 41 / 255);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.clearColor(0, 0, 0, 0);
  }

  mount(parent: HTMLElement) { if (this.canvas.parentElement !== parent) parent.append(this.canvas); }

  resize(w: number, h: number, dpr: number) {
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    this.w = w; this.h = h; this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    this.maxW = Math.min(2048, Math.ceil(Math.max(w, h) * dpr / 256) * 256);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  ready(img: HTMLImageElement | null) { return !img || this.tex.has(img); }

  // decode + downscale off the main thread when the browser can, then upload
  want(img: HTMLImageElement) {
    if (this.tex.has(img) || this.pending.has(img)) return;
    if (!img.complete || !img.naturalWidth) { img.loading = 'eager'; return; }
    this.pending.add(img);
    // an <img> picked from a srcset reports its size in CSS px; the file name carries the decoded width
    const m = /-(\d+)\.(?:avif|webp|jpe?g|png)(?:\?|$)/.exec(img.currentSrc || img.src);
    const nw = m ? +m[1] : img.naturalWidth, nh = nw * img.naturalHeight / img.naturalWidth;
    const scale = Math.min(1, this.maxW / nw);
    const w = Math.max(1, Math.round(nw * scale)), h = Math.max(1, Math.round(nh * scale));
    const upload = (src: TexImageSource) => {
      const gl = this.gl;
      const t = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
      this.tex.set(img, { t, w, h, used: performance.now() });
      this.pending.delete(img);
      if ('close' in (src as any)) (src as ImageBitmap).close();
      this.evict();
    };
    const fallback = () => {
      if (scale < 1) {
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d')!.drawImage(img, 0, 0, w, h); upload(c);
      } else upload(img);
    };
    if ('createImageBitmap' in window) {
      createImageBitmap(img, scale < 1 ? { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' } : {})
        .then(upload, fallback);
    } else fallback();
  }

  evict(keep = 8) {
    if (this.tex.size <= keep) return;
    const list = [...this.tex.entries()].sort((a, b) => a[1].used - b[1].used);
    while (list.length > keep) { const [img, t] = list.shift()!; this.gl.deleteTexture(t.t); this.tex.delete(img); }
  }

  draw(s: FrameState) {
    const gl = this.gl;
    if (this.lost) return false;
    const A = this.tex.get(s.a); const B = s.b ? this.tex.get(s.b) : undefined;
    if (!A || (s.b && !B)) return false;
    const now = performance.now();
    A.used = now; if (B) B.used = now;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.t);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (B || A).t);
    const d = this.dpr;
    gl.uniform2f(this.u.uRes, this.w * d, this.h * d);
    gl.uniform4f(this.u.uRect, s.rect[0] * d, s.rect[1] * d, s.rect[2] * d, s.rect[3] * d);
    gl.uniform2f(this.u.uSA, A.w, A.h);
    gl.uniform2f(this.u.uSB, (B || A).w, (B || A).h);
    gl.uniform2f(this.u.uFA, s.fa[0], s.fa[1]);
    gl.uniform2f(this.u.uFB, s.fb[0], s.fb[1]);
    gl.uniform1f(this.u.uMix, B ? s.mix : 0);
    gl.uniform1f(this.u.uTime, (now - this.t0) / 1000);
    gl.uniform1f(this.u.uVel, s.vel);
    gl.uniform1f(this.u.uMode, s.mode);
    gl.uniform1f(this.u.uNight, s.night);
    gl.uniform1f(this.u.uDusk, s.dusk);
    gl.uniform2f(this.u.uPtr, s.ptr[0] * d, s.ptr[1] * d);
    gl.uniform1f(this.u.uPtrOn, s.ptrOn);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    return true;
  }
}
