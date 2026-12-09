import React, { useEffect, useRef } from 'react';
import { SITE } from '../data/portfolio';

interface DarkroomPortraitProps {
  motionOff?: boolean;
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
uniform float uPull;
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

  if (uPull > 0.0) {
    float fall = smoothstep(0.52, 0.16, length((uv - vec2(0.5, 0.53)) * vec2(1.0, 1.12)) + (noise(uv * 2.4 + uTime * 0.04) - 0.5) * 0.3);
    ink = mix(ink, fall * 1.2, uPull * (0.08 + 4.0 * blur));
  }

  gl_FragColor = vec4(clamp(ink, 0.0, 2.0), 0.0, 0.0, 1.0);
}
`;

const DISPLAY_FS = `
precision highp float;
uniform sampler2D uInk;
uniform sampler2D uPhoto;
uniform vec2 uRes;
uniform float uPortrait;
uniform float uAsp;
uniform float uPAsp;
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
  vec3 col = milk;

  if (uPortrait > 0.5) {
    float s = uAsp / max(0.01, uPAsp);
    vec2 t = vec2(uv.x, 1.0 - uv.y);
    if (s < 1.0) t.x = 0.5 + (t.x - 0.5) * s;
    else t.y = 0.5 + (t.y - 0.5) / s;
    float l = dot(texture2D(uPhoto, clamp(t, 0.0, 1.0)).rgb, vec3(0.299, 0.587, 0.114));
    l = smoothstep(0.06, 0.92, l);
    vec3 print = mix(vec3(0.07, 0.075, 0.1), milk, l);
    float dev = smoothstep(0.08, 0.85, d);
    col = mix(milk, print, dev);
    col -= vec3(0.16, 0.15, 0.12) * edge * (1.0 - dev * 0.7);
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

export const DarkroomPortrait: React.FC<DarkroomPortraitProps> = ({ motionOff = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const host = canvas.parentElement;
    if (!host) return;

    const gl =
      (canvas.getContext('webgl2', { alpha: false }) as WebGL2RenderingContext | null) ||
      canvas.getContext('webgl', { alpha: false });
    if (!gl) return;
    const gl2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };

    const makeProgram = (fs: string) => {
      const v = compile(gl.VERTEX_SHADER, VS_SRC);
      const f = compile(gl.FRAGMENT_SHADER, fs);
      if (!v || !f) return null;
      const p = gl.createProgram()!;
      gl.attachShader(p, v);
      gl.attachShader(p, f);
      gl.bindAttribLocation(p, 0, 'aPos');
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      const u: Record<string, WebGLUniformLocation | null> = {};
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const info = gl.getActiveUniform(p, i);
        if (info) u[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, info.name);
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
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, f.internal, w, h, 0, f.format, f.type, null);
      const fb = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { tex, fb, ok };
    };

    const formats: Fmt[] = [];
    if (gl2) {
      if (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) {
        formats.push({ internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT, decay: 0.9978 });
      }
      formats.push({ internal: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE, decay: 0.975 });
    } else {
      const hf = gl.getExtension('OES_texture_half_float');
      gl.getExtension('OES_texture_half_float_linear');
      if (hf) formats.push({ internal: gl.RGBA, format: gl.RGBA, type: hf.HALF_FLOAT_OES, decay: 0.9978 });
      formats.push({ internal: gl.RGBA, format: gl.RGBA, type: gl.UNSIGNED_BYTE, decay: 0.975 });
    }

    let fmt: Fmt | null = null;
    for (const f of formats) {
      const test = makeTarget(4, 4, f);
      gl.deleteTexture(test.tex);
      gl.deleteFramebuffer(test.fb);
      if (test.ok) {
        fmt = f;
        break;
      }
    }
    if (!fmt) return;

    const photoTex = gl.createTexture()!;
    let photoReady = false;
    let photoAsp = 0.8;
    const img = new Image();
    img.src = SITE.portraitUrl;
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, photoTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      photoAsp = img.naturalWidth / Math.max(1, img.naturalHeight);
      photoReady = true;
    };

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
      simW = Math.max(2, Math.floor(W * 0.65));
      simH = Math.max(2, Math.floor(H * 0.65));
      [A, B].forEach((t) => {
        if (t) {
          gl.deleteTexture(t.tex);
          gl.deleteFramebuffer(t.fb);
        }
      });
      A = makeTarget(simW, simH, fmt!);
      B = makeTarget(simW, simH, fmt!);
    };
    build();

    let drops: { x: number; y: number; amt: number; vx: number; vy: number; life: number }[] = [
      { x: 0.5, y: 0.55, amt: 1.0, vx: 0.002, vy: 0.002, life: 1 },
      { x: 0.44, y: 0.46, amt: 0.85, vx: -0.002, vy: -0.001, life: 1 },
    ];
    const mouse = { x: -1, y: -1, px: -1, py: -1, inside: false, down: false };
    let simTime = 0;

    const DV = new Float32Array(16);
    const DVEL = new Float32Array(16);

    const step = () => {
      if (!A || !B || !fmt) return;
      simTime += 1 / 60;
      let mvx = 0;
      let mvy = 0;
      let amount = 0;
      const radius = mouse.down ? 0.08 : 0.04;
      if (mouse.inside && mouse.px >= 0) {
        mvx = (mouse.x - mouse.px) / W;
        mvy = -(mouse.y - mouse.py) / H;
        amount = mouse.down ? 0.12 : 0.055 * Math.min(1, Math.hypot(mvx, mvy) * 36);
      }
      mouse.px = mouse.x;
      mouse.py = mouse.y;

      for (let i = 0; i < 4; i++) {
        const d = drops[i];
        if (d) {
          d.life -= 0.015;
          DV.set([d.x, d.y, Math.max(0, d.life) * d.amt * 0.16, 0.045 + (1 - d.life) * 0.04], i * 4);
          DVEL.set([d.vx, d.vy, 0, 0], i * 4);
        } else {
          DV.set([0, 0, 0, 0.01], i * 4);
          DVEL.set([0, 0, 0, 0], i * 4);
        }
      }
      drops = drops.filter((d) => d.life > 0);

      gl.bindFramebuffer(gl.FRAMEBUFFER, B.fb);
      gl.viewport(0, 0, simW, simH);
      gl.useProgram(advect.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, A.tex);
      const u = advect.u;
      gl.uniform1i(u.uPrev, 0);
      gl.uniform2f(u.uRes, simW, simH);
      gl.uniform1f(u.uAspect, W / H);
      gl.uniform1f(u.uTime, simTime);
      gl.uniform1f(u.uDecay, fmt.decay);
      gl.uniform1f(u.uFlow, 1.0);
      gl.uniform1f(u.uPull, motionOff ? 0.08 : 0.008);
      gl.uniform4f(u.uMouse, mouse.x / W, 1 - mouse.y / H, amount, radius);
      gl.uniform2f(u.uMouseVel, mvx * 0.8, mvy * 0.8);
      gl.uniform4fv(u.uDrops, DV);
      gl.uniform4fv(u.uDropVel, DVEL);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const tmp = A;
      A = B;
      B = tmp;
    };

    const draw = () => {
      if (!A) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(display.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, A.tex);
      gl.uniform1i(display.u.uInk, 0);
      if (photoReady) {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, photoTex);
        gl.uniform1i(display.u.uPhoto, 1);
      }
      gl.uniform2f(display.u.uRes, canvas.width, canvas.height);
      gl.uniform1f(display.u.uPortrait, photoReady ? 1.0 : 0.0);
      gl.uniform1f(display.u.uAsp, W / Math.max(1, H));
      gl.uniform1f(display.u.uPAsp, photoAsp);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    for (let i = 0; i < 45; i++) step();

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
    };

    const onDown = (e: PointerEvent) => {
      if (motionOff) return;
      const r = host.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      drops.push({
        x: (e.clientX - r.left) / W,
        y: 1 - (e.clientY - r.top) / H,
        amt: 1.1,
        vx: (Math.random() - 0.5) * 0.005,
        vy: (Math.random() - 0.5) * 0.005,
        life: 1,
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('resize', build);

    let raf = 0;
    const loop = () => {
      if (!motionOff) step();
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('resize', build);
    };
  }, [motionOff]);

  return (
    <canvas
      ref={canvasRef}
      id="inkMe"
      className="ab-darkroom-canvas"
      aria-hidden="true"
    />
  );
};
