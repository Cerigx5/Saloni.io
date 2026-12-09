import React, { useEffect, useRef } from 'react';

interface AboutPlasmaCanvasProps {
  motionOff: boolean;
  /** Normalized scroll-enter progress (0..1) to surge plasma energy during transition */
  scrollEnergy?: number;
}

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

/**
 * Real-time WebGL Domain-Warped Monochrome Liquid Plasma
 * Flowing obsidian-black & pearl-silver plasma currents on #E9E9E6 warm paper,
 * reacting to pointer velocity and scroll momentum.
 */
const FRAG_SRC = `
precision highp float;

uniform vec2  iResolution;
uniform float iTime;
uniform vec2  uPointer;
uniform float uPointerEnergy;
uniform float uScrollEnergy;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 R = iResolution.xy;
  vec2 uv = gl_FragCoord.xy / R;
  float aspect = R.x / max(R.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 2.35;

  // Pointer vortex attraction
  vec2 ptr = (uPointer - 0.5) * vec2(aspect, 1.0) * 2.35;
  vec2 dPtr = p - ptr;
  float dist = length(dPtr);
  float vortex = exp(-dist * 2.4) * (0.35 + uPointerEnergy * 1.15);
  float angle = vortex * 2.4;
  mat2 swirl = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
  p = ptr + swirl * dPtr;

  float t = iTime * 0.24 + uScrollEnergy * 0.45;

  // Triple domain-warped liquid plasma
  vec2 q = vec2(
    fbm(p + vec2(0.0, t * 0.65)),
    fbm(p + vec2(5.2, -t * 0.52))
  );
  vec2 r = vec2(
    fbm(p + 3.4 * q + vec2(1.7, 9.2) + 0.35 * t),
    fbm(p + 3.4 * q + vec2(8.3, 2.8) - 0.28 * t)
  );
  float f = fbm(p + 3.1 * r);

  // High-contrast organic plasma folds: deep obsidian ink + luminous pearl ribbons
  float ridge = 1.0 - abs(f * 2.0 - 1.0);
  ridge = pow(clamp(ridge, 0.0, 1.0), 2.1);

  float plasmaBand = smoothstep(0.26, 0.78, f);
  float inkPool = smoothstep(0.18, 0.66, length(q) * 0.85);

  vec3 paper = vec3(0.914, 0.914, 0.902); // #E9E9E6
  vec3 ink   = vec3(0.045, 0.048, 0.056); // Deep obsidian ink
  vec3 pearl = vec3(0.985, 0.985, 0.975); // Luminous plasma highlight

  // Blend obsidian plasma ribbons & pearlescent crests over warm paper
  vec3 col = mix(paper, ink, plasmaBand * (0.58 + 0.34 * inkPool));
  col = mix(col, pearl, ridge * (0.42 + 0.28 * uPointerEnergy));

  // Smooth elliptical vignette fade into #E9E9E6 with zero edge seams
  float rad = length((uv - 0.5) * vec2(1.45, 1.85));
  float mask = smoothstep(1.0, 0.22, rad);
  col = mix(paper, col, mask);

  gl_FragColor = vec4(col, 1.0);
}
`;

export const AboutPlasmaCanvas: React.FC<AboutPlasmaCanvasProps> = ({
  motionOff,
  scrollEnergy = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    px: 0.5,
    py: 0.5,
    energy: 0,
    scrollEnergy,
  });
  stateRef.current.scrollEnergy = scrollEnergy;

  useEffect(() => {
    if (motionOff) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT_SRC));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG_SRC));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uni = {
      iResolution: gl.getUniformLocation(prog, 'iResolution'),
      iTime: gl.getUniformLocation(prog, 'iTime'),
      uPointer: gl.getUniformLocation(prog, 'uPointer'),
      uPointerEnergy: gl.getUniformLocation(prog, 'uPointerEnergy'),
      uScrollEnergy: gl.getUniformLocation(prog, 'uScrollEnergy'),
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(2, Math.floor(rect.width * dpr));
      const h = Math.max(2, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let lastX = 0;
    let lastY = 0;
    let hasLast = false;
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      stateRef.current.px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      stateRef.current.py = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
      if (hasLast) {
        const d = Math.hypot(e.clientX - lastX, e.clientY - lastY);
        stateRef.current.energy = Math.min(1, stateRef.current.energy + d * 0.008);
      }
      lastX = e.clientX;
      lastY = e.clientY;
      hasLast = true;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const start = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const st = stateRef.current;
      st.energy *= 0.94;
      const t = (now - start) * 0.001;

      gl.uniform2f(uni.iResolution, canvas.width, canvas.height);
      gl.uniform1f(uni.iTime, t);
      gl.uniform2f(uni.uPointer, st.px, st.py);
      gl.uniform1f(uni.uPointerEnergy, st.energy);
      gl.uniform1f(uni.uScrollEnergy, st.scrollEnergy);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, [motionOff]);

  return <canvas ref={canvasRef} className="pool-canvas" aria-hidden="true" />;
};
