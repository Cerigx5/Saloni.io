import React, { useEffect, useRef } from 'react';

export interface MellowMoodPreset {
  id: string;
  name: string;
  subtitle: string;
  energy: number; // 0..1
  tone: number; // 0..1
  palette: [string, string, string]; // "r,g,b"
}

export const MELLOW_MOOD_PRESETS: MellowMoodPreset[] = [
  {
    id: 'romantic',
    name: 'Romantic',
    subtitle: 'Velvet · 38E / 62T',
    energy: 0.38,
    tone: 0.62,
    palette: ['250,36,60', '255,138,101', '186,85,211'],
  },
  {
    id: 'chill',
    name: 'Chill',
    subtitle: 'Sukoon · 24E / 44T',
    energy: 0.24,
    tone: 0.44,
    palette: ['76,145,255', '64,224,208', '138,120,255'],
  },
  {
    id: 'happy',
    name: 'Happy',
    subtitle: 'Uplift · 76E / 84T',
    energy: 0.76,
    tone: 0.84,
    palette: ['255,176,46', '255,94,98', '255,222,115'],
  },
  {
    id: 'energetic',
    name: 'Energetic',
    subtitle: 'Hype · 92E / 72T',
    energy: 0.92,
    tone: 0.72,
    palette: ['0,229,255', '118,255,122', '255,72,147'],
  },
  {
    id: 'nostalgic',
    name: 'Nostalgic',
    subtitle: 'Retro · 42E / 36T',
    energy: 0.42,
    tone: 0.36,
    palette: ['224,142,85', '156,102,255', '255,204,153'],
  },
  {
    id: 'focus',
    name: 'Focus',
    subtitle: 'Deep Work · 28E / 52T',
    energy: 0.28,
    tone: 0.52,
    palette: ['104,176,255', '180,224,255', '72,216,192'],
  },
];

interface MellowMoodCanvasProps {
  moodId?: string;
  energyOverride?: number;
  toneOverride?: number;
  pulseBoost?: number;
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
 * Mellow Hybrid RAG — Real-time Acoustic Harmonic Field & 2D Energy/Tone Resonance Shader
 * Renders concentric vinyl/spectrogram harmonics + multi-band standing soundwaves
 * on the #05070C obsidian stage bed.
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

const float PI = 3.14159265359;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 R = iResolution.xy;
  float aspect = R.x / max(R.y, 1.0);
  vec2 uv = gl_FragCoord.xy / R;
  vec2 p = uv * 2.0 - 1.0;
  p.x *= aspect;

  // Offset focal vinyl/acoustic core slightly right in ambient stage so left copy breathes
  vec2 center = vec2(uAmbient > 0.5 ? 0.28 * aspect : 0.0, 0.0);
  vec2 d = p - center;
  float r = length(d);
  float angle = atan(d.y, d.x);

  float t = iTime;
  float speed = mix(0.65, 2.25, uEnergy) + uPointerEnergy * 0.4;
  float harmonics = mix(2.0, 6.0, uEnergy);

  // Subtle concentric acoustic vinyl grooves & harmonic standing rings
  float ringFreq = mix(18.0, 32.0, uTone);
  float grooveWarp = 0.018 * sin(angle * floor(harmonics) + t * speed * 1.3)
                   + 0.012 * cos(angle * 3.0 - t * speed * 0.9);
  float ringWave = sin((r + grooveWarp) * ringFreq - t * speed * 2.1);
  float ringMask = smoothstep(0.55, 0.99, ringWave) * exp(-r * 1.45) * smoothstep(0.06, 0.24, r);

  // Traveling acoustic shockwave when mood switches or user pulses
  float shockR = (1.0 - uPulse) * 1.65;
  float shockRing = exp(-pow((r - shockR) * 9.5, 2.0)) * uPulse * 0.85;

  // Multi-band Lorentzian harmonic soundwave ribbons across the stage
  vec3 waveAccum = vec3(0.0);
  float xEnv = exp(-pow((p.x - center.x * 0.65) * 0.62, 2.0));
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float phase = fi * 0.85;
    float amp = (0.11 + 0.16 * uEnergy + 0.06 * uPointerEnergy + 0.08 * uPulse) * xEnv;
    float freq = 1.6 + fi * 0.55 + uTone * 1.25;
    float yWave = amp * sin(p.x * freq + t * speed * (1.0 + fi * 0.14) + phase)
                + amp * 0.38 * cos(p.x * (freq * 1.9) - t * speed * 0.8 + fi);
    float dist = abs(p.y - yWave);
    float thickness = mix(0.008, 0.018, uTone) * (1.0 + 0.35 * uPulse);
    float glow = thickness / (dist + 0.0065);

    vec3 bandCol = fi < 2.0 ? mix(uCol0, uCol1, fi * 0.5) : mix(uCol1, uCol2, (fi - 2.0) / 2.5);
    waveAccum += bandCol * glow * (0.28 + 0.08 * sin(t * 1.7 + fi));
  }

  // Pointer interactive harmonic ripple
  vec2 ptr = (uPointer * 2.0 - 1.0);
  ptr.x *= aspect;
  float ptrDist = length(p - ptr);
  float ptrRipple = exp(-ptrDist * 4.5) * (0.25 + 0.75 * uPointerEnergy)
                  * (0.5 + 0.5 * sin(ptrDist * 28.0 - t * 6.0));

  // Core luminous acoustic orb
  float coreGlow = exp(-pow(r * 2.4, 2.0)) * (0.38 + 0.16 * uEnergy + 0.42 * uPulse);
  float haloGlow = exp(-pow(r * 1.05, 2.0)) * 0.24;

  vec3 ringCol = mix(uCol1, uCol2, 0.5 + 0.5 * sin(angle * 2.0 + t));
  vec3 col = waveAccum
           + ringCol * ringMask * (0.34 + 0.35 * uEnergy)
           + uCol0 * coreGlow
           + uCol2 * haloGlow
           + mix(uCol0, vec3(1.0), 0.45) * shockRing
           + uCol1 * ptrRipple * 0.45;

  // Soft tone-mapping so ambient foreground text remains 100% crisp
  vec3 softCol = col / (1.0 + col * 0.78);
  col = mix(col * 0.88, softCol * 0.72, uAmbient);

  // Subtle film grain + #05070C obsidian bed
  float grain = (hash(gl_FragCoord.xy + fract(t) * 100.0) - 0.5) * 0.014;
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
  signatureCycle = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const typeWrapRef = useRef<HTMLDivElement | null>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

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
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error('Mellow shader compile error:', gl.getShaderInfoLog(s));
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
    const smooth = (x: number) => x * x * (3 - 2 * x);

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

      if (signatureCycle && typeWrapRef.current) {
        const phase = t % 9.5;
        let wordAlpha = 0;
        if (phase >= 1.8 && phase < 5.6) {
          wordAlpha = smooth(Math.min(1, (phase - 1.8) / 0.5));
        } else if (phase >= 5.6 && phase < 7.0) {
          wordAlpha = Math.max(0, 1 - smooth((phase - 5.6) / 1.4));
        }
        typeWrapRef.current.style.opacity = String(wordAlpha * 0.85);
        letterRefs.current.forEach((el, i) => {
          if (!el) return;
          const appear = smooth(Math.max(0, Math.min(1, (phase - (2.0 + i * 0.18)) / 0.35)));
          const fadeOut = phase >= 5.6 ? Math.max(0, 1 - smooth((phase - 5.6) / 1.2)) : 1;
          const op = appear * fadeOut;
          el.style.opacity = String(op);
          el.style.transform = `translateY(${(1 - appear) * 14}px) scale(${0.88 + 0.12 * appear})`;
          el.style.filter = `blur(${(1 - op) * 7}px)`;
        });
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
  }, [interactive, ambient, signatureCycle]);

  return (
    <div className={`aurora-wave-wrap ${className}`}>
      <canvas
        ref={canvasRef}
        className="aurora-wave-canvas"
        aria-label="Mellow Hybrid RAG acoustic resonance WebGL visualization"
      />
      {signatureCycle && (
        <div ref={typeWrapRef} className="aurora-ribbon-type" aria-hidden="true">
          {['M', 'E', 'L', 'L', 'O', 'W'].map((ch, idx) => (
            <span
              key={idx}
              ref={(el) => {
                letterRefs.current[idx] = el;
              }}
              className="aurora-ribbon-ch"
            >
              {ch}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
