import React, { useEffect, useRef } from 'react';

interface FluidInkCanvasProps {
  id?: string;
  motionOff?: boolean;
  onFirstInteract?: () => void;
  seedPattern?: 'hero' | 'footer' | 'about';
  seamlessEdges?: boolean;
}

const NOISE_GLSL = `
float hash(vec2 p){
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
`;

const VS_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const ADVECT_FS = `
precision highp float;
uniform sampler2D uPrev;
uniform vec2 uRes;
uniform float uAspect;
uniform float uTime;
uniform float uDecay;
uniform float uFlow;
uniform vec4 uMouse;
uniform vec2 uMouseVel;
uniform vec4 uDrops[4];
uniform vec4 uDropVel[4];
${NOISE_GLSL}
float field(vec2 p){
  return noise(p * 1.7 + vec2(0.0, uTime * 0.06)) + 0.5 * noise(p * 3.4 - vec2(uTime * 0.05, 0.0));
}
vec2 curl(vec2 p){
  float e = 0.02;
  float a = field(p + vec2(0.0, e)), b = field(p - vec2(0.0, e));
  float c = field(p + vec2(e, 0.0)), d = field(p - vec2(e, 0.0));
  return vec2(a - b, -(c - d)) / (2.0 * e);
}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = vec2(uv.x * uAspect, uv.y);
  vec2 vel = (curl(p * 1.6) * 0.0017 + curl(p * 4.2 + 7.0) * 0.0005) * uFlow;
  float add = 0.0;

  vec2 d = (uv - uMouse.xy) * vec2(uAspect, 1.0);
  float f = exp(-dot(d, d) / max(0.00001, uMouse.w * uMouse.w));
  vel += uMouseVel * f;
  add += uMouse.z * f;

  for (int i = 0; i < 4; i++) {
    vec4 dr = uDrops[i];
    if (dr.z <= 0.0) continue;
    vec2 dd = (uv - dr.xy) * vec2(uAspect, 1.0);
    float ff = exp(-dot(dd, dd) / max(0.00001, dr.w * dr.w));
    vel += uDropVel[i].xy * ff;
    add += dr.z * ff;
  }

  vec2 src = uv - vel;
  vec2 px = 1.0 / uRes;
  float c0 = texture2D(uPrev, src).r;
  float blur = (
    texture2D(uPrev, src + vec2(px.x, 0.0)).r +
    texture2D(uPrev, src - vec2(px.x, 0.0)).r +
    texture2D(uPrev, src + vec2(0.0, px.y)).r +
    texture2D(uPrev, src - vec2(0.0, px.y)).r
  ) * 0.25;

  float ink = mix(c0, blur, 0.012 * uFlow);
  ink = ink * uDecay + add;
  gl_FragColor = vec4(clamp(ink, 0.0, 2.0), 0.0, 0.0, 1.0);
}
`;

const DISPLAY_FS = `
precision highp float;
uniform sampler2D uInk;
uniform vec2 uRes;
uniform float uVig;
uniform float uSeamless;
${NOISE_GLSL}
float den(vec2 t) { return texture2D(uInk, t).r; }
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float d = den(uv);
  vec2 e = 1.5 / uRes;
  float gx = den(uv + vec2(e.x, 0.0)) - den(uv - vec2(e.x, 0.0));
  float gy = den(uv + vec2(0.0, e.y)) - den(uv - vec2(0.0, e.y));
  float edge = clamp(length(vec2(gx, gy)) * 6.0, 0.0, 1.0);

  vec3 milk = vec3(0.914, 0.914, 0.902);
  milk -= 0.025 * smoothstep(0.35, 1.0, length(uv - 0.5) * 1.3) * uVig;
  milk += (noise(uv * vec2(uRes.x / uRes.y, 1.0) * 300.0) - 0.5) * 0.012 * uVig;

  if (uSeamless > 0.5) {
    float edgeMask = smoothstep(0.50, 0.30, length((uv - 0.5) * vec2(1.0, 1.05)));
    d *= edgeMask;
    edge *= edgeMask;
  }

  vec3 thin = vec3(0.36, 0.40, 0.50);
  vec3 thick = vec3(0.05, 0.05, 0.07);
  float cover = 1.0 - exp(-d * 2.3);
  vec3 ink = mix(thin, thick, smoothstep(0.15, 0.9, d));

  vec3 col = mix(milk, ink, cover);
  col -= edge * 0.08 * (1.0 - cover * 0.6);

  gl_FragColor = vec4(col, 1.0);
}
`;

export const FluidInkCanvas: React.FC<FluidInkCanvasProps> = ({
  id,
  motionOff = false,
  onFirstInteract,
  seedPattern = 'hero',
  seamlessEdges = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const host = canvas.parentElement;
    if (!host) return;

    const opts: WebGLContextAttributes = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
    };

    let gl: WebGL2RenderingContext | WebGLRenderingContext | null = canvas.getContext('webgl2', opts);
    const gl2 = !!gl;
    if (!gl) gl = canvas.getContext('webgl', opts) || (canvas.getContext('experimental-webgl', opts) as WebGLRenderingContext | null);
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, src);
      gl!.compileShader(s);
      if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) return null;
      return s;
    };

    const makeProgram = (fs: string) => {
      const v = compile(gl!.VERTEX_SHADER, VS_SRC);
      const f = compile(gl!.FRAGMENT_SHADER, fs);
      if (!v || !f) return null;
      const p = gl!.createProgram()!;
      gl!.attachShader(p, v);
      gl!.attachShader(p, f);
      gl!.bindAttribLocation(p, 0, 'aPos');
      gl!.linkProgram(p);
      if (!gl!.getProgramParameter(p, gl!.LINK_STATUS)) return null;
      const u: Record<string, WebGLUniformLocation | null> = {};
      const n = gl!.getProgramParameter(p, gl!.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const info = gl!.getActiveUniform(p, i);
        if (info) {
          u[info.name.replace(/\[0\]$/, '')] = gl!.getUniformLocation(p, info.name);
        }
      }
      return { p, u };
    };

    const advect = makeProgram(ADVECT_FS);
    const display = makeProgram(DISPLAY_FS);
    if (!advect || !display) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    interface Fmt {
      internal: number;
      format: number;
      type: number;
      decay: number;
    }

    const makeTarget = (w: number, h: number, f: Fmt) => {
      const tex = gl!.createTexture()!;
      gl!.bindTexture(gl!.TEXTURE_2D, tex);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, f.internal, w, h, 0, f.format, f.type, null);
      const fb = gl!.createFramebuffer()!;
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, fb);
      gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, tex, 0);
      const ok = gl!.checkFramebufferStatus(gl!.FRAMEBUFFER) === gl!.FRAMEBUFFER_COMPLETE;
      gl!.clearColor(0, 0, 0, 1);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
      return { tex, fb, ok };
    };

    const formats: Fmt[] = [];
    if (gl2) {
      const gl2ctx = gl as WebGL2RenderingContext;
      if (gl2ctx.getExtension('EXT_color_buffer_float') || gl2ctx.getExtension('EXT_color_buffer_half_float')) {
        formats.push({
          internal: gl2ctx.RGBA16F,
          format: gl2ctx.RGBA,
          type: gl2ctx.HALF_FLOAT,
          decay: 0.9978,
        });
      }
      formats.push({
        internal: gl2ctx.RGBA8,
        format: gl2ctx.RGBA,
        type: gl2ctx.UNSIGNED_BYTE,
        decay: 0.975,
      });
    } else {
      const hf = gl.getExtension('OES_texture_half_float');
      gl.getExtension('OES_texture_half_float_linear');
      if (hf) {
        formats.push({
          internal: gl.RGBA,
          format: gl.RGBA,
          type: hf.HALF_FLOAT_OES,
          decay: 0.9978,
        });
      }
      formats.push({
        internal: gl.RGBA,
        format: gl.RGBA,
        type: gl.UNSIGNED_BYTE,
        decay: 0.975,
      });
    }

    let fmt: Fmt | null = null;
    for (const candidate of formats) {
      const test = makeTarget(4, 4, candidate);
      gl.deleteTexture(test.tex);
      gl.deleteFramebuffer(test.fb);
      if (test.ok) {
        fmt = candidate;
        break;
      }
    }
    if (!fmt) return;

    const SIM = 0.55;
    let A: { tex: WebGLTexture; fb: WebGLFramebuffer; ok: boolean } | null = null;
    let B: { tex: WebGLTexture; fb: WebGLFramebuffer; ok: boolean } | null = null;
    let W = 2;
    let H = 2;
    let simW = 2;
    let simH = 2;

    const build = () => {
      const r = host.getBoundingClientRect();
      W = Math.max(2, Math.round(r.width));
      H = Math.max(2, Math.round(r.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      simW = Math.max(2, Math.floor(W * SIM));
      simH = Math.max(2, Math.floor(H * SIM));
      [A, B].forEach((t) => {
        if (t) {
          gl!.deleteTexture(t.tex);
          gl!.deleteFramebuffer(t.fb);
        }
      });
      A = makeTarget(simW, simH, fmt!);
      B = makeTarget(simW, simH, fmt!);
    };
    build();

    const rand = (min: number, max: number) => min + Math.random() * (max - min);
    interface Drop {
      x: number;
      y: number;
      amt: number;
      vx: number;
      vy: number;
      life: number;
    }

    let drops: Drop[] = [];
    const mouse = { x: -1, y: -1, px: -1, py: -1, inside: false, down: false };
    let lastTouch = -10;
    let nextDrop = 0;
    let simTime = 0;
    let interacted = false;

    const drop = (x: number, y: number, amt: number, vx?: number, vy?: number) => {
      drops.push({
        x,
        y,
        amt,
        vx: vx ?? rand(-0.004, 0.004),
        vy: vy ?? rand(-0.006, -0.002),
        life: 1,
      });
      if (drops.length > 4) drops.shift();
    };

    const DV = new Float32Array(16);
    const DVEL = new Float32Array(16);

    const step = (auto: boolean) => {
      if (!A || !B || !fmt) return;
      simTime += 1 / 60;
      const t = simTime;

      if (auto && t > nextDrop) {
        nextDrop = t + rand(2.2, 3.6);
        if (t - lastTouch > 2.5) {
          drop(rand(0.15, 0.85), rand(0.2, 0.8), rand(0.5, 0.9));
        }
      }

      let mvx = 0;
      let mvy = 0;
      let amount = 0;
      const radius = mouse.down ? 0.035 : 0.016;

      if (mouse.inside && mouse.px >= 0) {
        mvx = (mouse.x - mouse.px) / W;
        mvy = -(mouse.y - mouse.py) / H;
        amount = mouse.down ? 0.09 : 0.035 * Math.min(1, Math.hypot(mvx, mvy) * 40);
      }
      mouse.px = mouse.x;
      mouse.py = mouse.y;

      for (let i = 0; i < 4; i++) {
        const d = drops[i];
        if (d) {
          d.life -= 0.02;
          d.x += d.vx * 0.4;
          d.y += d.vy * 0.4;
          DV.set([d.x, d.y, Math.max(0, d.life) * d.amt * 0.16, 0.018 + (1 - d.life) * 0.022], i * 4);
          DVEL.set([d.vx, d.vy, 0, 0], i * 4);
        } else {
          DV.set([0, 0, 0, 0.01], i * 4);
          DVEL.set([0, 0, 0, 0], i * 4);
        }
      }
      drops = drops.filter((d) => d.life > 0);

      gl!.bindFramebuffer(gl!.FRAMEBUFFER, B.fb);
      gl!.viewport(0, 0, simW, simH);
      gl!.useProgram(advect.p);
      gl!.activeTexture(gl!.TEXTURE0);
      gl!.bindTexture(gl!.TEXTURE_2D, A.tex);
      const u = advect.u;
      gl!.uniform1i(u.uPrev, 0);
      gl!.uniform2f(u.uRes, simW, simH);
      gl!.uniform1f(u.uAspect, W / H);
      gl!.uniform1f(u.uTime, t);
      gl!.uniform1f(u.uDecay, fmt.decay);
      gl!.uniform1f(u.uFlow, 1.0);
      gl!.uniform4f(u.uMouse, mouse.x / W, 1 - mouse.y / H, amount, radius);
      gl!.uniform2f(u.uMouseVel, mvx * 0.65, mvy * 0.65);
      gl!.uniform4fv(u.uDrops, DV);
      gl!.uniform4fv(u.uDropVel, DVEL);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);

      const tmp = A;
      A = B;
      B = tmp;
    };

    const draw = () => {
      if (!A) return;
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
      gl!.viewport(0, 0, canvas.width, canvas.height);
      gl!.useProgram(display.p);
      gl!.activeTexture(gl!.TEXTURE0);
      gl!.bindTexture(gl!.TEXTURE_2D, A.tex);
      const u = display.u;
      gl!.uniform1i(u.uInk, 0);
      gl!.uniform2f(u.uRes, canvas.width, canvas.height);
      gl!.uniform1f(u.uVig, seamlessEdges ? 0.0 : 1.0);
      gl!.uniform1f(u.uSeamless, seamlessEdges ? 1.0 : 0.0);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    };

    // Pre-warm silky ink wisps just like vandanar.design on first frame
    if (seedPattern === 'hero') {
      drop(0.24, 0.42, 0.9, 0.003, -0.002);
      drop(0.68, 0.34, 0.85, -0.003, -0.003);
      drop(0.50, 0.64, 0.75, 0.002, 0.002);
    } else if (seedPattern === 'about') {
      drop(0.46, 0.52, 0.95, 0.0025, 0.002);
      drop(0.56, 0.44, 0.90, -0.0025, -0.002);
    } else {
      drop(0.32, 0.52, 0.85, 0.003, 0.002);
      drop(0.72, 0.40, 0.80, -0.003, -0.002);
    }
    for (let s = 0; s < 55; s++) step(false);
    draw();

    const onMove = (e: PointerEvent) => {
      if (motionOff) return;
      const r = host.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        mouse.inside = false;
        mouse.px = -1;
        return;
      }
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.inside = true;
      lastTouch = simTime;
      if (!interacted) {
        interacted = true;
        onFirstInteract?.();
      }
    };

    const onDown = (e: PointerEvent) => {
      if (motionOff) return;
      const r = host.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      const nx = (e.clientX - r.left) / W;
      const ny = 1 - (e.clientY - r.top) / H;
      drop(nx, ny, 1.15);
      mouse.down = true;
      lastTouch = simTime;
      if (!interacted) {
        interacted = true;
        onFirstInteract?.();
      }
    };

    const onUp = () => {
      mouse.down = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('resize', build);

    let raf = 0;
    const loop = () => {
      if (!motionOff) {
        step(true);
        draw();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', build);
    };
  }, [motionOff, onFirstInteract, seedPattern, seamlessEdges]);

  return <canvas ref={canvasRef} id={id} className="pool-canvas" aria-hidden="true" />;
};
