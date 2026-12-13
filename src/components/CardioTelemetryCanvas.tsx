import React, { useEffect, useRef } from 'react';

export interface CardioModePreset {
  id: string;
  name: string;
  subtitle: string;
  bpm: number;
  stShift: number; // ST-segment elevation/depression
  irregularity: number; // R-R CV% jitter (AFib vs Sinus)
  amplitude: number; // QRS voltage
  pWave: number; // 1 = crisp P-wave, 0 = fibrillatory baseline
  accent: string; // "r,g,b"
  secondary: string; // "r,g,b"
}

export const CARDIO_MODE_PRESETS: CardioModePreset[] = [
  {
    id: 'normal',
    name: 'Normal Sinus',
    subtitle: '72 BPM · Grounded',
    bpm: 72,
    stShift: 0.0,
    irregularity: 0.02,
    amplitude: 1.0,
    pWave: 1.0,
    accent: '46,145,104',
    secondary: '104,224,184',
  },
  {
    id: 'acs',
    name: 'STEMI / ACS',
    subtitle: 'ST-Elev · High Risk',
    bpm: 98,
    stShift: 0.42,
    irregularity: 0.04,
    amplitude: 1.08,
    pWave: 1.0,
    accent: '245,95,92',
    secondary: '255,176,72',
  },
  {
    id: 'afib',
    name: 'Arrhythmia',
    subtitle: 'Irregular R-R · AFib',
    bpm: 112,
    stShift: -0.08,
    irregularity: 0.72,
    amplitude: 0.92,
    pWave: 0.0,
    accent: '56,189,248',
    secondary: '148,132,255',
  },
  {
    id: 'hf',
    name: 'Heart Failure',
    subtitle: 'LVEF <35% · Priors',
    bpm: 104,
    stShift: -0.14,
    irregularity: 0.12,
    amplitude: 0.56,
    pWave: 0.85,
    accent: '245,158,11',
    secondary: '251,191,36',
  },
  {
    id: 'companion',
    name: 'Senior Companion',
    subtitle: 'WCAG AAA · Calm',
    bpm: 64,
    stShift: 0.0,
    irregularity: 0.0,
    amplitude: 0.82,
    pWave: 1.0,
    accent: '110,231,183',
    secondary: '214,242,226',
  },
];

interface CardioTelemetryCanvasProps {
  modeId?: string;
  scanPulse?: number;
  interactive?: boolean;
  ambient?: boolean;
  signatureCycle?: boolean;
  className?: string;
}

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

/**
 * CardioMetrics — Real-Time 12-Lead Phosphor ECG & Clinical Telemetry Shader
 * Evaluates analytic P-QRS-T cardiac waveforms per pixel with surgical calibration grid,
 * sweeping phosphor persistence beam, and interactive R-peak diagnostic pulse.
 */
const FRAG_SRC = `
precision highp float;

uniform vec2  iResolution;
uniform float iTime;
uniform float uBpm;
uniform float uStShift;
uniform float uIrregular;
uniform float uAmp;
uniform float uPWave;
uniform float uScanPulse;
uniform float uPointerEnergy;
uniform vec2  uPointer;
uniform vec3  uAccent;
uniform vec3  uSecondary;
uniform float uAmbient;

float gauss(float x, float mu, float sig) {
  float d = (x - mu) / max(sig, 1e-4);
  return exp(-0.5 * d * d);
}

// Analytic P-QRS-T ECG cycle evaluated on phase phi in [0, 1)
float ecgSample(float phi, float stShift, float amp, float pWave, float irreg, float beatIdx) {
  float p = pWave * 0.095 * gauss(phi, 0.16, 0.028);
  float q = -0.11 * amp * gauss(phi, 0.275, 0.009);
  float r = 0.78 * amp * gauss(phi, 0.305, 0.011);
  float s = -0.22 * amp * gauss(phi, 0.335, 0.012);
  // ST-segment plateau + T-wave
  float st = stShift * 0.26 * (smoothstep(0.34, 0.39, phi) * (1.0 - smoothstep(0.50, 0.62, phi)));
  float tWave = 0.19 * gauss(phi, 0.54, 0.052) + stShift * 0.14 * gauss(phi, 0.50, 0.045);
  // Subtle fibrillatory baseline when P-waves are absent (AFib)
  float fib = (1.0 - pWave) * 0.028 * (sin(phi * 48.0 + beatIdx * 2.1) + 0.6 * cos(phi * 79.0));
  return p + q + r + s + st + tWave + fib;
}

float ecgWaveAt(float x, float freqScale, float stShift, float amp, float pWave, float irreg) {
  float u = x * freqScale;
  float beatIdx = floor(u);
  // Deterministic beat-to-beat R-R jitter for arrhythmia simulation
  float jitter = irreg * 0.24 * sin(beatIdx * 12.9898 + 4.1414);
  float phi = fract(u + jitter);
  return ecgSample(phi, stShift, amp, pWave, irreg, beatIdx);
}

void main() {
  vec2 R = iResolution.xy;
  float aspect = R.x / max(R.y, 1.0);
  vec2 uv = gl_FragCoord.xy / R;
  vec2 p = uv * 2.0 - 1.0;
  p.x *= aspect;

  float t = iTime;
  float offsetX = uAmbient > 0.5 ? 0.22 : 0.0;
  vec2 q = p - vec2(offsetX * aspect, 0.0);

  // Surgical 1mm / 5mm ECG calibration micro-grid fading radially
  float grid5 = max(
    smoothstep(0.965, 1.0, abs(cos(p.x * 16.0 * 3.14159))),
    smoothstep(0.965, 1.0, abs(cos(p.y * 16.0 * 3.14159)))
  );
  float grid1 = max(
    smoothstep(0.982, 1.0, abs(cos(p.x * 80.0 * 3.14159))),
    smoothstep(0.982, 1.0, abs(cos(p.y * 80.0 * 3.14159)))
  );
  float vignette = exp(-pow(length(vec2(q.x * 0.65, q.y * 0.95)), 2.0));
  float scanFlash = exp(-pow((uv.x - (1.0 - uScanPulse)) * 7.5, 2.0)) * uScanPulse;

  vec3 gridCol = mix(uAccent, vec3(1.0), 0.25)
               * (grid5 * 0.085 + grid1 * 0.025)
               * vignette
               * (1.0 + 2.4 * scanFlash);

  // Sweeping clinical phosphor beam cursor across screen (0..1)
  float sweepSpeed = 0.24;
  float sweepX = fract(t * sweepSpeed);
  float distBehind = mod(sweepX - uv.x + 1.0, 1.0);
  // Crisp persistence tail behind sweep cursor + bright leading dot
  float persistence = exp(-distBehind * 2.65) * (1.0 - smoothstep(0.94, 0.995, distBehind));
  float leadHead = exp(-pow(distBehind * 42.0, 2.0));

  // Primary Lead II ECG trace (y centered slightly above mid) + secondary Lead V2 trace below
  float freqScale = 0.85 * (uBpm / 72.0);
  float scrollPhase = floor(t * sweepSpeed) * 1.15;

  float y1 = ecgWaveAt(p.x + scrollPhase, freqScale, uStShift, uAmp, uPWave, uIrregular) * 0.62 + 0.06;
  float d1 = abs(p.y - y1);
  float trace1 = (0.0042 / (d1 + 0.0032)) * (0.28 + 1.15 * persistence);
  float halo1  = (0.018 / (d1 + 0.024)) * (0.18 + 0.65 * persistence);

  float y2 = ecgWaveAt(p.x + scrollPhase + 0.42, freqScale, uStShift * 0.6, uAmp * 0.68, uPWave, uIrregular) * 0.44 - 0.34;
  float d2 = abs(p.y - y2);
  float trace2 = (0.0028 / (d2 + 0.0035)) * (0.16 + 0.55 * persistence);

  // Leading glowing phosphor dot on Lead II
  float headDist = length(vec2((uv.x - sweepX) * aspect, p.y - y1));
  float headGlow = exp(-pow(headDist * 28.0, 2.0)) * 1.35 + exp(-pow(headDist * 8.0, 2.0)) * 0.42;

  // Pointer interactive diagnostic focus halo
  vec2 ptr = uPointer * 2.0 - 1.0;
  ptr.x *= aspect;
  float ptrDist = length(p - ptr);
  float ptrRing = exp(-pow((ptrDist - 0.14) * 28.0, 2.0)) * uPointerEnergy * 0.65;

  // Vertical scan sweep line on R-peak pulse
  float scanLine = exp(-abs(uv.x - (1.0 - uScanPulse)) * 110.0) * uScanPulse * 0.9;

  vec3 traceCol = mix(uAccent, uSecondary, 0.38);
  vec3 col = gridCol
           + traceCol * (trace1 + halo1 * 0.55)
           + uSecondary * trace2 * 0.72
           + mix(uSecondary, vec3(1.0), 0.7) * headGlow * (0.8 + 0.4 * leadHead)
           + uSecondary * ptrRing
           + mix(uAccent, vec3(1.0), 0.5) * scanLine;

  // Tone map in ambient mode so foreground editorial typography stays crisp
  vec3 softCol = col / (1.0 + col * 0.72);
  col = mix(col * 0.92, softCol * 0.78, uAmbient);

  // Deep obsidian #05070C background
  vec3 baseObsidian = vec3(0.020, 0.027, 0.047);
  vec3 outCol = clamp(baseObsidian + col, 0.0, 1.0);
  gl_FragColor = vec4(outCol, 1.0);
}
`;

function parseRgb(rgb: string): [number, number, number] {
  const parts = rgb.split(',').map((n) => (parseFloat(n.trim()) || 0) / 255);
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

export const CardioTelemetryCanvas: React.FC<CardioTelemetryCanvasProps> = ({
  modeId = 'normal',
  scanPulse = 0,
  interactive = true,
  ambient = false,
  signatureCycle = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const typeWrapRef = useRef<HTMLDivElement | null>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const initialPreset = CARDIO_MODE_PRESETS.find((m) => m.id === modeId) || CARDIO_MODE_PRESETS[0];

  const stateRef = useRef({
    curAccent: parseRgb(initialPreset.accent),
    targetAccent: parseRgb(initialPreset.accent),
    curSecondary: parseRgb(initialPreset.secondary),
    targetSecondary: parseRgb(initialPreset.secondary),
    curBpm: initialPreset.bpm,
    targetBpm: initialPreset.bpm,
    curSt: initialPreset.stShift,
    targetSt: initialPreset.stShift,
    curIrreg: initialPreset.irregularity,
    targetIrreg: initialPreset.irregularity,
    curAmp: initialPreset.amplitude,
    targetAmp: initialPreset.amplitude,
    curPWave: initialPreset.pWave,
    targetPWave: initialPreset.pWave,
    scanPulse: 0,
    pointerEnergy: 0,
    pointerX: 0.65,
    pointerY: 0.5,
    lastModeId: modeId,
    lastScanProp: scanPulse,
  });

  useEffect(() => {
    const preset = CARDIO_MODE_PRESETS.find((m) => m.id === modeId) || CARDIO_MODE_PRESETS[0];
    stateRef.current.targetAccent = parseRgb(preset.accent);
    stateRef.current.targetSecondary = parseRgb(preset.secondary);
    stateRef.current.targetBpm = preset.bpm;
    stateRef.current.targetSt = preset.stShift;
    stateRef.current.targetIrreg = preset.irregularity;
    stateRef.current.targetAmp = preset.amplitude;
    stateRef.current.targetPWave = preset.pWave;
    if (modeId !== stateRef.current.lastModeId) {
      stateRef.current.lastModeId = modeId;
      stateRef.current.scanPulse = 1;
    }
  }, [modeId]);

  useEffect(() => {
    if (scanPulse > stateRef.current.lastScanProp) {
      stateRef.current.scanPulse = 1;
    }
    stateRef.current.lastScanProp = scanPulse;
  }, [scanPulse]);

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
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error('Cardio shader compile error:', gl.getShaderInfoLog(s));
      }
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
      uBpm: gl.getUniformLocation(prog, 'uBpm'),
      uStShift: gl.getUniformLocation(prog, 'uStShift'),
      uIrregular: gl.getUniformLocation(prog, 'uIrregular'),
      uAmp: gl.getUniformLocation(prog, 'uAmp'),
      uPWave: gl.getUniformLocation(prog, 'uPWave'),
      uScanPulse: gl.getUniformLocation(prog, 'uScanPulse'),
      uPointerEnergy: gl.getUniformLocation(prog, 'uPointerEnergy'),
      uPointer: gl.getUniformLocation(prog, 'uPointer'),
      uAccent: gl.getUniformLocation(prog, 'uAccent'),
      uSecondary: gl.getUniformLocation(prog, 'uSecondary'),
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
        stateRef.current.pointerEnergy = Math.min(1.0, stateRef.current.pointerEnergy + dist * 0.01);
      }
      lastX = e.clientX;
      lastY = e.clientY;
      hasLast = true;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const startTime = performance.now();
    let raf = 0;
    const smooth = (x: number) => x * x * (3 - 2 * x);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const st = stateRef.current;
      const t = (now - startTime) * 0.001;

      st.curBpm += (st.targetBpm - st.curBpm) * 0.06;
      st.curSt += (st.targetSt - st.curSt) * 0.06;
      st.curIrreg += (st.targetIrreg - st.curIrreg) * 0.06;
      st.curAmp += (st.targetAmp - st.curAmp) * 0.06;
      st.curPWave += (st.targetPWave - st.curPWave) * 0.06;
      st.scanPulse = Math.max(0, st.scanPulse - 0.016);
      st.pointerEnergy *= 0.92;

      for (let k = 0; k < 3; k++) {
        st.curAccent[k] += (st.targetAccent[k] - st.curAccent[k]) * 0.07;
        st.curSecondary[k] += (st.targetSecondary[k] - st.curSecondary[k]) * 0.07;
      }

      if (signatureCycle && typeWrapRef.current) {
        const phase = t % 10.0;
        let wordAlpha = 0;
        if (phase >= 2.0 && phase < 5.8) {
          wordAlpha = smooth(Math.min(1, (phase - 2.0) / 0.5));
        } else if (phase >= 5.8 && phase < 7.2) {
          wordAlpha = Math.max(0, 1 - smooth((phase - 5.8) / 1.4));
        }
        typeWrapRef.current.style.opacity = String(wordAlpha * 0.8);
        letterRefs.current.forEach((el, i) => {
          if (!el) return;
          const appear = smooth(Math.max(0, Math.min(1, (phase - (2.1 + i * 0.14)) / 0.3)));
          const fadeOut = phase >= 5.8 ? Math.max(0, 1 - smooth((phase - 5.8) / 1.1)) : 1;
          const op = appear * fadeOut;
          el.style.opacity = String(op);
          el.style.transform = `translateY(${(1 - appear) * 14}px) scale(${0.88 + 0.12 * appear})`;
          el.style.filter = `blur(${(1 - op) * 7}px)`;
        });
      }

      gl.uniform2f(uni.iResolution, canvas.width, canvas.height);
      gl.uniform1f(uni.iTime, t);
      gl.uniform1f(uni.uBpm, st.curBpm);
      gl.uniform1f(uni.uStShift, st.curSt);
      gl.uniform1f(uni.uIrregular, st.curIrreg);
      gl.uniform1f(uni.uAmp, st.curAmp);
      gl.uniform1f(uni.uPWave, st.curPWave);
      gl.uniform1f(uni.uScanPulse, st.scanPulse);
      gl.uniform1f(uni.uPointerEnergy, st.pointerEnergy);
      gl.uniform2f(uni.uPointer, st.pointerX, st.pointerY);
      gl.uniform3fv(uni.uAccent, st.curAccent);
      gl.uniform3fv(uni.uSecondary, st.curSecondary);
      gl.uniform1f(uni.uAmbient, ambient ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [interactive, ambient, signatureCycle]);

  return (
    <div className={`aurora-wave-wrap ${className}`}>
      <canvas
        ref={canvasRef}
        className="aurora-wave-canvas"
        aria-label="CardioMetrics 12-lead ECG phosphor telemetry WebGL visualization"
      />
      {signatureCycle && (
        <div ref={typeWrapRef} className="aurora-ribbon-type" aria-hidden="true">
          {['1', '0', '0', '%', ' ', 'A', 'U', 'C'].map((ch, idx) => (
            <span
              key={idx}
              ref={(el) => {
                letterRefs.current[idx] = el;
              }}
              className="aurora-ribbon-ch"
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
