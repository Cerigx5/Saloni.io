import React, { useEffect, useRef } from 'react';

export interface CardioModePreset {
  id: string;
  name: string;
  subtitle: string;
  bpm: number;
  stShift: number;
  irregularity: number;
  amplitude: number;
  pWave: number;
  accent: string; // "r,g,b"
  secondary: string; // "r,g,b"
}

export const CARDIO_MODE_PRESETS: CardioModePreset[] = [
  {
    id: 'normal',
    name: 'Normal Sinus',
    subtitle: '72 BPM · Steady Rhythm',
    bpm: 72,
    stShift: 0.0,
    irregularity: 0.02,
    amplitude: 1.0,
    pWave: 1.0,
    accent: '33,138,255',
    secondary: '46,145,104',
  },
  {
    id: 'acs',
    name: 'ST-Segment Shift',
    subtitle: '98 BPM · Elevated ST',
    bpm: 98,
    stShift: 0.4,
    irregularity: 0.03,
    amplitude: 1.05,
    pWave: 1.0,
    accent: '245,95,92',
    secondary: '251,191,36',
  },
  {
    id: 'companion',
    name: 'Senior Companion',
    subtitle: '64 BPM · Calm Mode',
    bpm: 64,
    stShift: 0.0,
    irregularity: 0.0,
    amplitude: 0.85,
    pWave: 1.0,
    accent: '15,118,110',
    secondary: '110,231,183',
  },
];

interface CardioTelemetryCanvasProps {
  modeId?: string;
  scanPulse?: number;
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
 * CardioMetrics — Clean Single-Trace ECG Waveform & Precision Calibration Grid
 * Keeps the #05070C stage quiet and surgical, matching Saloni's editorial typography.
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
uniform vec3  uAccent;
uniform vec3  uSecondary;
uniform float uAmbient;

float gauss(float x, float mu, float sig) {
  float d = (x - mu) / max(sig, 1e-4);
  return exp(-0.5 * d * d);
}

float ecgSample(float phi, float stShift, float amp, float pWave) {
  float p = pWave * 0.085 * gauss(phi, 0.16, 0.028);
  float q = -0.10 * amp * gauss(phi, 0.275, 0.009);
  float r = 0.72 * amp * gauss(phi, 0.305, 0.011);
  float s = -0.20 * amp * gauss(phi, 0.335, 0.012);
  float st = stShift * 0.24 * (smoothstep(0.34, 0.39, phi) * (1.0 - smoothstep(0.50, 0.62, phi)));
  float tWave = 0.17 * gauss(phi, 0.54, 0.052) + stShift * 0.12 * gauss(phi, 0.50, 0.045);
  return p + q + r + s + st + tWave;
}

float ecgWaveAt(float x, float freqScale, float stShift, float amp, float pWave, float irreg) {
  float u = x * freqScale;
  float beatIdx = floor(u);
  float jitter = irreg * 0.2 * sin(beatIdx * 12.9898 + 4.1414);
  float phi = fract(u + jitter);
  return ecgSample(phi, stShift, amp, pWave);
}

void main() {
  vec2 R = iResolution.xy;
  float aspect = R.x / max(R.y, 1.0);
  vec2 uv = gl_FragCoord.xy / R;
  vec2 p = uv * 2.0 - 1.0;
  p.x *= aspect;

  float t = iTime;
  float offsetX = uAmbient > 0.5 ? 0.28 : 0.0;
  vec2 q = p - vec2(offsetX * aspect, 0.0);

  // Faint clinical calibration grid centered toward the right in ambient stage
  float grid5 = max(
    smoothstep(0.975, 1.0, abs(cos(p.x * 14.0 * 3.14159))),
    smoothstep(0.975, 1.0, abs(cos(p.y * 14.0 * 3.14159)))
  );
  float vignette = exp(-pow(length(vec2(q.x * 0.62, q.y * 0.95)), 2.0));
  vec3 gridCol = mix(uAccent, vec3(1.0), 0.2) * grid5 * 0.055 * vignette;

  // Sweeping phosphor cursor
  float sweepSpeed = 0.22;
  float sweepX = fract(t * sweepSpeed);
  float distBehind = mod(sweepX - uv.x + 1.0, 1.0);
  float persistence = exp(-distBehind * 2.9) * (1.0 - smoothstep(0.94, 0.995, distBehind));

  float freqScale = 0.82 * (uBpm / 72.0);
  float scrollPhase = floor(t * sweepSpeed) * 1.1;

  float y1 = ecgWaveAt(p.x + scrollPhase, freqScale, uStShift, uAmp, uPWave, uIrregular) * 0.56 - 0.04;
  float d1 = abs(p.y - y1);
  float trace1 = (0.0036 / (d1 + 0.0028)) * (0.24 + 1.05 * persistence);
  float halo1  = (0.014 / (d1 + 0.022)) * (0.14 + 0.42 * persistence);

  float headDist = length(vec2((uv.x - sweepX) * aspect, p.y - y1));
  float headGlow = exp(-pow(headDist * 30.0, 2.0)) * 1.15 + exp(-pow(headDist * 9.0, 2.0)) * 0.28;

  // Subtle ambient wash behind the trace
  float wash = exp(-pow(length(vec2(q.x * 0.55, q.y * 0.9)), 2.0)) * 0.12;
  float scanLine = exp(-abs(uv.x - (1.0 - uScanPulse)) * 120.0) * uScanPulse * 0.65;

  vec3 traceCol = mix(uAccent, uSecondary, 0.45);
  vec3 col = gridCol
           + uAccent * wash
           + traceCol * (trace1 + halo1 * 0.5)
           + mix(uSecondary, vec3(1.0), 0.72) * headGlow
           + mix(uAccent, vec3(1.0), 0.4) * scanLine;

  vec3 softCol = col / (1.0 + col * 0.75);
  col = mix(col * 0.9, softCol * 0.78, uAmbient);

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
  ambient = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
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

    const startTime = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const st = stateRef.current;
      const t = (now - startTime) * 0.001;

      st.curBpm += (st.targetBpm - st.curBpm) * 0.06;
      st.curSt += (st.targetSt - st.curSt) * 0.06;
      st.curIrreg += (st.targetIrreg - st.curIrreg) * 0.06;
      st.curAmp += (st.targetAmp - st.curAmp) * 0.06;
      st.curPWave += (st.targetPWave - st.curPWave) * 0.06;
      st.scanPulse = Math.max(0, st.scanPulse - 0.018);

      for (let k = 0; k < 3; k++) {
        st.curAccent[k] += (st.targetAccent[k] - st.curAccent[k]) * 0.07;
        st.curSecondary[k] += (st.targetSecondary[k] - st.curSecondary[k]) * 0.07;
      }

      gl.uniform2f(uni.iResolution, canvas.width, canvas.height);
      gl.uniform1f(uni.iTime, t);
      gl.uniform1f(uni.uBpm, st.curBpm);
      gl.uniform1f(uni.uStShift, st.curSt);
      gl.uniform1f(uni.uIrregular, st.curIrreg);
      gl.uniform1f(uni.uAmp, st.curAmp);
      gl.uniform1f(uni.uPWave, st.curPWave);
      gl.uniform1f(uni.uScanPulse, st.scanPulse);
      gl.uniform3fv(uni.uAccent, st.curAccent);
      gl.uniform3fv(uni.uSecondary, st.curSecondary);
      gl.uniform1f(uni.uAmbient, ambient ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [ambient]);

  return (
    <div className={`aurora-wave-wrap ${className}`}>
      <canvas
        ref={canvasRef}
        className="aurora-wave-canvas"
        aria-label="CardioMetrics clean ECG waveform visual"
      />
    </div>
  );
};
