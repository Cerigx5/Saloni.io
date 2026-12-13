import React, { useEffect, useRef } from 'react';

export interface MellowMoodPreset {
  id: string;
  name: string;
  promptSample: string;
  energy: number; // 0..1
  tone: number; // 0..1
  palette: [string, string, string]; // "r,g,b"
}

export const MELLOW_MOOD_PRESETS: MellowMoodPreset[] = [
  {
    id: 'romantic',
    name: 'Late Night',
    promptSample: '“rainy night, something warm and slow”',
    energy: 0.34,
    tone: 0.58,
    palette: ['250,36,60', '224,116,96', '132,76,168'],
  },
  {
    id: 'chill',
    name: 'Calm & Soft',
    promptSample: '“unwind after a long day, no loud beats”',
    energy: 0.22,
    tone: 0.42,
    palette: ['92,148,238', '64,196,178', '118,108,214'],
  },
  {
    id: 'nostalgic',
    name: 'Old Classics',
    promptSample: '“purane bollywood retro classics”',
    energy: 0.46,
    tone: 0.36,
    palette: ['214,142,84', '156,104,218', '242,196,148'],
  },
  {
    id: 'happy',
    name: 'Feel Good',
    promptSample: '“cheer me up, nothing sad”',
    energy: 0.78,
    tone: 0.82,
    palette: ['248,168,62', '250,88,96', '255,216,132'],
  },
];

interface MellowMoodCanvasProps {
  moodId?: string;
  energyOverride?: number;
  toneOverride?: number;
  pulseBoost?: number;
  interactive?: boolean;
  ambient?: boolean;
  className?: string;
}

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

/**
 * Mellow — Restrained Velvet Vinyl Grooves & Acoustic Resonance Field
 * Designed for Saloni's #05070C obsidian stage: clean concentric vinyl grooves,
 * subtle rotating specular sheen, and calm Energy x Tone color breathing.
 */
const FRAG_SRC = `
precision highp float;

uniform vec2  iResolution;
uniform float iTime;
uniform float uEnergy;
uniform float uTone;
uniform float uPulse;
uniform float uPointerEnergy;
uniform vec2  uPointer;
uniform vec3  uCol0;
uniform vec3  uCol1;
uniform vec3  uCol2;
uniform float uAmbient;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 R = iResolution.xy;
  float aspect = R.x / max(R.y, 1.0);
  vec2 uv = gl_FragCoord.xy / R;
  vec2 p = uv * 2.0 - 1.0;
  p.x *= aspect;

  // Position vinyl orbit cleanly to the right in ambient stage so editorial copy stays calm
  vec2 center = vec2(uAmbient > 0.5 ? 0.42 * aspect : 0.0, 0.0);
  vec2 d = p - center;
  float r = length(d);
  float angle = atan(d.y, d.x);

  float t = iTime;
  float spin = t * mix(0.28, 0.95, uEnergy);

  // Fine vinyl grooves modulated gently by harmonic tone
  float grooveDensity = mix(54.0, 86.0, uTone);
  float harmonicBend = 0.008 * uEnergy * sin(angle * 3.0 - spin * 2.0)
                     + 0.005 * cos(angle * 5.0 + spin * 1.4);
  float groove = sin((r + harmonicBend) * grooveDensity - spin * 1.6);
  float discMask = smoothstep(0.08, 0.14, r) * (1.0 - smoothstep(0.62, 0.88, r));
  float grooveLines = smoothstep(0.72, 0.99, groove) * discMask;

  // Soft brushed anisotropic vinyl reflection rotating across the disc
  float sheenAngle = angle - spin * 0.45;
  float sheen = pow(max(0.0, cos(sheenAngle * 2.0)), 6.0) * discMask;

  // Thin crisp outer orbital ring & inner label halo
  float outerRing = exp(-pow((r - 0.64) * 58.0, 2.0));
  float innerRing = exp(-pow((r - 0.21) * 64.0, 2.0));

  // Expanding acoustic pulse ring on mood change
  float shockR = 0.16 + (1.0 - uPulse) * 0.95;
  float shockRing = exp(-pow((r - shockR) * 18.0, 2.0)) * uPulse * 0.55;

  // Subtle ambient velvet glow matching active mood
  float coreGlow = exp(-pow(r * 1.95, 2.0)) * (0.28 + 0.14 * uEnergy + 0.24 * uPulse);
  float outerGlow = exp(-pow(r * 0.92, 2.0)) * 0.16;

  // Pointer gentle warmth
  vec2 ptr = uPointer * 2.0 - 1.0;
  ptr.x *= aspect;
  float ptrGlow = exp(-length(p - ptr) * 3.8) * (0.12 + 0.28 * uPointerEnergy);

  vec3 col = uCol0 * coreGlow
           + uCol2 * outerGlow
           + mix(uCol0, uCol1, 0.5) * grooveLines * (0.16 + 0.12 * uEnergy)
           + mix(uCol1, vec3(1.0), 0.35) * sheen * 0.16
           + mix(uCol0, vec3(1.0), 0.5) * (outerRing * 0.22 + innerRing * 0.28 + shockRing)
           + uCol1 * ptrGlow;

  vec3 softCol = col / (1.0 + col * 0.65);
  col = mix(col * 0.95, softCol * 0.82, uAmbient);

  float grain = (hash(gl_FragCoord.xy + fract(t) * 80.0) - 0.5) * 0.012;
  vec3 baseObsidian = vec3(0.020, 0.027, 0.047);
  vec3 outCol = clamp(baseObsidian + col + grain, 0.0, 1.0);

  gl_FragColor = vec4(outCol, 1.0);
}
`;

function parseRgb(rgb: string): [number, number, number] {
  const parts = rgb.split(',').map((n) => (parseFloat(n.trim()) || 0) / 255);
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

export const MellowMoodCanvas: React.FC<MellowMoodCanvasProps> = ({
  moodId = 'romantic',
  energyOverride,
  toneOverride,
  pulseBoost = 0,
  interactive = true,
  ambient = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const initialPreset = MELLOW_MOOD_PRESETS.find((m) => m.id === moodId) || MELLOW_MOOD_PRESETS[0];

  const stateRef = useRef({
    curCol: initialPreset.palette.map(parseRgb),
    targetCol: initialPreset.palette.map(parseRgb),
    curEnergy: energyOverride ?? initialPreset.energy,
    targetEnergy: energyOverride ?? initialPreset.energy,
    curTone: toneOverride ?? initialPreset.tone,
    targetTone: toneOverride ?? initialPreset.tone,
    pulse: 0,
    pointerEnergy: 0,
    pointerX: 0.65,
    pointerY: 0.5,
    lastMoodId: moodId,
    lastPulseProp: pulseBoost,
  });

  useEffect(() => {
    const preset = MELLOW_MOOD_PRESETS.find((m) => m.id === moodId) || MELLOW_MOOD_PRESETS[0];
    stateRef.current.targetCol = preset.palette.map(parseRgb);
    if (energyOverride === undefined) stateRef.current.targetEnergy = preset.energy;
    if (toneOverride === undefined) stateRef.current.targetTone = preset.tone;
    if (moodId !== stateRef.current.lastMoodId) {
      stateRef.current.lastMoodId = moodId;
      stateRef.current.pulse = 1;
    }
  }, [moodId, energyOverride, toneOverride]);

  useEffect(() => {
    if (energyOverride !== undefined) stateRef.current.targetEnergy = energyOverride;
    if (toneOverride !== undefined) stateRef.current.targetTone = toneOverride;
  }, [energyOverride, toneOverride]);

  useEffect(() => {
    if (pulseBoost > stateRef.current.lastPulseProp) {
      stateRef.current.pulse = 1;
    }
    stateRef.current.lastPulseProp = pulseBoost;
  }, [pulseBoost]);

  useEffect(() => {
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
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uni = {
      iResolution: gl.getUniformLocation(prog, 'iResolution'),
      iTime: gl.getUniformLocation(prog, 'iTime'),
      uEnergy: gl.getUniformLocation(prog, 'uEnergy'),
      uTone: gl.getUniformLocation(prog, 'uTone'),
      uPulse: gl.getUniformLocation(prog, 'uPulse'),
      uPointerEnergy: gl.getUniformLocation(prog, 'uPointerEnergy'),
      uPointer: gl.getUniformLocation(prog, 'uPointer'),
      uCol0: gl.getUniformLocation(prog, 'uCol0'),
      uCol1: gl.getUniformLocation(prog, 'uCol1'),
      uCol2: gl.getUniformLocation(prog, 'uCol2'),
      uAmbient: gl.getUniformLocation(prog, 'uAmbient'),
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
    const onPointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        stateRef.current.pointerX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        stateRef.current.pointerY = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
      }
      if (hasLast) {
        const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
        stateRef.current.pointerEnergy = Math.min(1.0, stateRef.current.pointerEnergy + dist * 0.008);
      }
      lastX = e.clientX;
      lastY = e.clientY;
      hasLast = true;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const startTime = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const st = stateRef.current;
      const t = (now - startTime) * 0.001;

      st.curEnergy += (st.targetEnergy - st.curEnergy) * 0.06;
      st.curTone += (st.targetTone - st.curTone) * 0.06;
      st.pulse *= 0.945;
      st.pointerEnergy *= 0.93;

      for (let c = 0; c < 3; c++) {
        for (let k = 0; k < 3; k++) {
          st.curCol[c][k] += (st.targetCol[c][k] - st.curCol[c][k]) * 0.055;
        }
      }

      gl.uniform2f(uni.iResolution, canvas.width, canvas.height);
      gl.uniform1f(uni.iTime, t);
      gl.uniform1f(uni.uEnergy, st.curEnergy);
      gl.uniform1f(uni.uTone, st.curTone);
      gl.uniform1f(uni.uPulse, st.pulse);
      gl.uniform1f(uni.uPointerEnergy, st.pointerEnergy);
      gl.uniform2f(uni.uPointer, st.pointerX, st.pointerY);
      gl.uniform3fv(uni.uCol0, st.curCol[0]);
      gl.uniform3fv(uni.uCol1, st.curCol[1]);
      gl.uniform3fv(uni.uCol2, st.curCol[2]);
      gl.uniform1f(uni.uAmbient, ambient ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [interactive, ambient]);

  return (
    <div className={`aurora-wave-wrap ${className}`}>
      <canvas
        ref={canvasRef}
        className="aurora-wave-canvas"
        aria-label="Mellow acoustic vinyl resonance visual"
      />
    </div>
  );
};
