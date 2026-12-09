import React, { useEffect, useRef } from 'react';

export interface AuroraSpecialist {
  id: string;
  name: string;
  title: string;
  palette: [string, string, string, string]; // "r,g,b"
}

export const AURORA_SPECIALISTS: AuroraSpecialist[] = [
  {
    id: 'allrounder',
    name: 'Aurora',
    title: 'All-rounder',
    palette: ['255,64,32', '255,170,40', '80,220,180', '60,150,255'],
  },
  {
    id: 'vita',
    name: 'Vita',
    title: 'Health & Labs',
    palette: ['255,40,58', '255,110,70', '255,80,150', '255,225,215'],
  },
  {
    id: 'forge',
    name: 'Forge',
    title: 'Fitness',
    palette: ['90,255,110', '215,255,40', '255,170,30', '20,225,180'],
  },
  {
    id: 'sol',
    name: 'Sol',
    title: 'Mindfulness',
    palette: ['150,90,255', '70,150,255', '80,235,215', '225,175,255'],
  },
  {
    id: 'quill',
    name: 'Quill',
    title: 'Docs & PDFs',
    palette: ['255,180,80', '255,225,150', '120,200,255', '255,240,215'],
  },
  {
    id: 'iris',
    name: 'Iris',
    title: 'Vision & Studio',
    palette: ['255,90,180', '160,120,255', '90,230,255', '255,200,240'],
  },
  {
    id: 'kepler',
    name: 'Kepler',
    title: 'Teacher',
    palette: ['40,120,255', '30,225,255', '255,200,60', '170,215,255'],
  },
];

interface AuroraWaveCanvasProps {
  /** Active specialist id — changing triggers the gather-to-filament handover */
  specialistId?: string;
  /** Extra energy boost (0..1) e.g. from pulse button or scroll */
  energyBoost?: number;
  /** Whether pointer movement excites the wave */
  interactive?: boolean;
  /** Ambient background mode: softer vertical offset, full-bleed dark cosmos bed */
  ambient?: boolean;
  /** Solar emergence mode: radiates outward from a glowing solar core behind the stage */
  solarEmerge?: boolean;
  /** Repeat the signature 10s Nuke Flash -> Tiny Beam -> Ribbon types AURORA -> Wave cycle */
  signatureCycle?: boolean;
  /** Optional className for sizing */
  className?: string;
}

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

/**
 * Ported directly from Aurora's Chromatic Siri/Aurora Wave shader
 * (D:\Project-claude\static\js\visualizer.js) in expressive dark-mode flex glow:
 * analytic Lorentzian distance-field glow + 4-band chromatic aberration +
 * volumetric band fill + obsidian starlight bed.
 */
const FRAG_SRC = `
precision highp float;

uniform vec2  iResolution;
uniform float iTime;
uniform float uLow;
uniform float uMid;
uniform float uHigh;
uniform float uResolved;
uniform float uScale;
uniform vec3  uPal0;
uniform vec3  uPal1;
uniform vec3  uPal2;
uniform vec3  uPal3;
uniform float uFlash;
uniform float uAmp;
uniform float uAmbient;
uniform float uSolar;
uniform float uBeam;
uniform float uNukeFlash;

const float PI = 3.14159265359;
const float AMPLITUDE  = 0.28;
const float FREQ       = 1.1;
const float ABER_FREQ  = 1.0;
const float SPEED      = 2.1;
const float ABERRATION = 2.4;
const float THICKNESS  = 3.0;
const float INTENSITY  = 2.0;
const float FALLOFF    = 1.45;
const float EDGE_MASK  = 0.36;
const float BAND_FILL  = 32000.0;
const float BAND_THICK = 0.08;
const float SOFTNESS   = 2.5;
const float LOW_AMP    = 1.45;
const float LOW_INT    = 0.85;
const float MID_ABER   = 0.34;
const float MID_ABAMP  = 0.042;
const float MID_SOFT   = 0.16;
const float HIGH_ABER  = 0.24;
const float HIGH_ABAMP = 0.048;

vec3 spectral4(int s) {
  if (s == 0) return uPal0;
  if (s == 1) return uPal1;
  if (s == 2) return uPal2;
  return uPal3;
}

void main() {
  vec2 R = iResolution.xy;
  float aspect = R.x / max(R.y, 1.0);
  vec2 p = (gl_FragCoord.xy + 0.5) * 2.0 / R - 1.0;
  p.x *= aspect;
  float yScreen = p.y;
  p /= max(uScale, 0.1);

  float t = iTime;
  float low = uLow;
  float mid = uMid;
  float high = uHigh;
  float res = clamp(uResolved, 0.0, 1.0);
  float drift = mod(t, 20.0 * PI) * SPEED;

  float xN = p.x / max(aspect, 1.0);
  float env = cos(PI * 0.5 * min(abs(0.9 * xN), 1.0));
  env *= env;

  float flexBreath = 1.48 + 0.26 * sin(t * 1.12);
  float A1 = (AMPLITUDE * flexBreath + 0.16 * low * LOW_AMP) * uAmp;
  float A2 = A1 + mid * MID_ABAMP + high * HIGH_ABAMP;
  float AB = (ABERRATION * (1.52 + 0.24 * cos(t * 0.85)) + mid * MID_ABER + high * HIGH_ABER)
           * res * (1.0 - 0.94 * uFlash);
  float th = mix(0.1, 0.01 * THICKNESS, res);
  float inten = mix(0.1, 0.01 * (INTENSITY * (1.42 + 0.20 * sin(t * 1.45)) + low * LOW_INT), res)
              * (1.0 + 3.2 * uFlash);
  float soft = 0.01 * res * max(0.0, SOFTNESS + mid * MID_SOFT);

  float yMain = A1 * env * res * sin(p.x * FREQ + drift)
              + 0.092 * env * res * sin(p.x * 2.15 - t * 1.85);

  float bandFillTh = max(BAND_THICK, 1e-4);
  float bandAmt = 1e-4 * BAND_FILL * inten;
  vec3 num = vec3(0.0);
  vec3 den = vec3(0.0);
  float waveForm = smoothstep(0.18, 0.62, res);

  for (int s = 0; s < 4; s++) {
    vec3 pal = spectral4(s);
    vec3 hue = mix(pal, vec3(1.0), uFlash);
    den += hue;
    float ab = mix(-AB, AB, float(s) / 3.0);
    float yL = A2 * env * res * sin(p.x * ABER_FREQ + drift + ab)
             + 0.11 * env * res * sin(p.x * 2.15 - t * 1.80 + float(s) * 0.48);
    float d = abs(p.y - yL);
    float line = inten / (sqrt(d * d + soft * soft) + th);
    float lo = min(yMain, yL);
    float hi = max(yMain, yL);
    float dBand = max(0.0, max(p.y - hi, lo - p.y));
    float band = waveForm * bandAmt / (dBand + bandFillTh);
    num += hue * (line + band);
  }

  float dLum = max(0.001, (den.r + den.g + den.b) / 3.0);
  vec3 col = num / mix(den, vec3(dLum), 0.72);

  float dM = abs(p.y - yMain);
  vec2 dotCenter = vec2(uAmbient > 0.5 ? 0.24 : 0.0, 0.0);
  float rDot = length(p - dotCenter);
  float rCenter = length(vec2((p.x - dotCenter.x) * 0.72, p.y - dotCenter.y));
  float solarCore = exp(-pow(rCenter * 2.15, 2.0)) * (0.45 + 0.08 * sin(t * 0.9) + 0.35 * (1.0 - res));
  float solarCorona = exp(-pow(rCenter * 1.15, 2.0)) * (0.34 + 0.18 * low);

  col += 0.5 * inten / (sqrt(dM * dM + soft * soft) + th);
  col = pow(max(col, 0.0), vec3(1.45));

  float emT = clamp((abs(yScreen) - 1.0) / (-max(EDGE_MASK, 1e-4)), 0.0, 1.0);
  float em = emT * emT * (3.0 - 2.0 * emT);
  float gauss = exp(-pow(xN * FALLOFF, 2.0));
  col *= em * gauss * res;

  // Solar emergence glow + condensed luminous dot + anamorphic beam + slow nuke flash
  vec3 sunTint = mix(uPal0, uPal1, 0.55);
  vec3 coronaTint = mix(uPal2, uPal3, 0.45);
  vec3 solarGlow = (sunTint * solarCore * 0.55 + coronaTint * solarCorona * 0.32) * uSolar;

  // Condensed singularity dot + soft horizontal anamorphic light beam
  float dotPoint = exp(-pow(rDot * mix(10.5, 4.2, uNukeFlash), 2.0));
  float dotHalo  = exp(-pow(rDot * 2.6, 2.0));
  float beamLine = exp(-abs(p.y - dotCenter.y) * mix(72.0, 18.0, uNukeFlash))
                 * exp(-pow((p.x - dotCenter.x) * mix(2.2, 0.85, uNukeFlash), 2.0));
  vec3 beamCol = vec3(1.0, 0.99, 0.96) * (dotPoint * 2.2 + dotHalo * 0.65 + beamLine * 1.25) * uBeam;

  // Slow, cinematic white-pearl nuke flash blooming outward from the dot
  float nukeRadial = exp(-pow(rCenter * mix(2.8, 0.58, uNukeFlash), 2.0));
  float nukeRing   = exp(-pow((rCenter - uNukeFlash * 1.15) * 4.2, 2.0)) * 0.42;
  vec3 nukeCol = mix(vec3(1.0, 0.985, 0.96), sunTint, 0.18) * (nukeRadial + nukeRing) * uNukeFlash * 1.65;

  // In ambient background mode, tone-map peak luminance into deep saturated aurora
  // so white text remains 100% legible everywhere, while keeping dot, beam & flash luminous
  vec3 softCol = col / (1.0 + col * 0.65);
  col = mix(col, softCol * 0.64, uAmbient) + solarGlow + beamCol + nukeCol;

  // Deep obsidian bed matching #05070C seamlessly
  vec3 baseObsidian = vec3(0.020, 0.027, 0.047);
  vec3 darkBed = vec3(0.022, 0.034, 0.068) * exp(-pow(yScreen * 1.35, 2.0)) * gauss;
  vec3 outCol = clamp(baseObsidian + darkBed + col, 0.0, 1.0);

  gl_FragColor = vec4(outCol, 1.0);
}
`;

function parsePalette(list: [string, string, string, string]): number[][] {
  return list.map((rgb) =>
    rgb.split(',').map((n) => (parseFloat(n.trim()) || 0) / 255)
  );
}

export const AuroraWaveCanvas: React.FC<AuroraWaveCanvasProps> = ({
  specialistId = 'allrounder',
  energyBoost = 0,
  interactive = true,
  ambient = false,
  solarEmerge = false,
  signatureCycle = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const typeWrapRef = useRef<HTMLDivElement | null>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const specRef = useRef({
    palCur: parsePalette(AURORA_SPECIALISTS[0].palette),
    palNext: null as number[][] | null,
    flashing: false,
    flashT0: 0,
    flashAmt: 0,
    ampScale: 1,
    energyBoost,
    pointerEnergy: 0,
    lastId: specialistId,
  });

  specRef.current.energyBoost = energyBoost;

  useEffect(() => {
    if (specialistId === specRef.current.lastId) return;
    specRef.current.lastId = specialistId;
    const found =
      AURORA_SPECIALISTS.find((s) => s.id === specialistId) || AURORA_SPECIALISTS[0];
    specRef.current.palNext = parsePalette(found.palette);
    specRef.current.flashT0 = performance.now();
    specRef.current.flashing = true;
  }, [specialistId]);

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
        console.error('Aurora shader compile error:', gl.getShaderInfoLog(s));
      }
      return s;
    };

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT_SRC));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG_SRC));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Aurora shader link error:', gl.getProgramInfoLog(prog));
    }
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
      uLow: gl.getUniformLocation(prog, 'uLow'),
      uMid: gl.getUniformLocation(prog, 'uMid'),
      uHigh: gl.getUniformLocation(prog, 'uHigh'),
      uResolved: gl.getUniformLocation(prog, 'uResolved'),
      uScale: gl.getUniformLocation(prog, 'uScale'),
      uPal0: gl.getUniformLocation(prog, 'uPal0'),
      uPal1: gl.getUniformLocation(prog, 'uPal1'),
      uPal2: gl.getUniformLocation(prog, 'uPal2'),
      uPal3: gl.getUniformLocation(prog, 'uPal3'),
      uFlash: gl.getUniformLocation(prog, 'uFlash'),
      uAmp: gl.getUniformLocation(prog, 'uAmp'),
      uAmbient: gl.getUniformLocation(prog, 'uAmbient'),
      uSolar: gl.getUniformLocation(prog, 'uSolar'),
      uBeam: gl.getUniformLocation(prog, 'uBeam'),
      uNukeFlash: gl.getUniformLocation(prog, 'uNukeFlash'),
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
      if (hasLast) {
        const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
        specRef.current.pointerEnergy = Math.min(
          1.0,
          specRef.current.pointerEnergy + dist * 0.008
        );
      }
      lastX = e.clientX;
      lastY = e.clientY;
      hasLast = true;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const FLASH_MS = 1200;
    const GATHER = 0.26;
    const HOLD = 0.34;
    const easeOutBack = (x: number) => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    };

    const startTime = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const st = specRef.current;

      if (st.flashing) {
        const k = Math.min(1, (now - st.flashT0) / FLASH_MS);
        if (k < GATHER) {
          const u = k / GATHER;
          const e = u * u;
          st.flashAmt = e;
          st.ampScale = 1 - 0.58 * e;
        } else if (k < HOLD) {
          st.flashAmt = 1;
          st.ampScale = 0.42;
          if (st.palNext) {
            st.palCur = st.palNext;
            st.palNext = null;
          }
        } else {
          if (st.palNext) {
            st.palCur = st.palNext;
            st.palNext = null;
          }
          const u = (k - HOLD) / (1 - HOLD);
          st.flashAmt = Math.pow(1 - u, 2.2);
          st.ampScale = 0.42 + 0.58 * easeOutBack(u);
          if (k >= 1) {
            st.flashing = false;
            st.flashAmt = 0;
            st.ampScale = 1;
          }
        }
      }

      st.pointerEnergy *= 0.94;
      const t = (now - startTime) * 0.001;
      let resolved = Math.min(1, t / 1.5);
      let beamAmt = 0;
      let nukeAmt = 0;
      let cycleAmp = st.ampScale;
      let cycleFlash = st.flashAmt;

      // Precision 10.0-second cinematic choreography (smooth easing, zero abrupt jumps):
      // 0.00-1.40s: Aurora gathers gracefully into a single luminous singularity dot
      // 1.40-2.90s: Slow, epic white-pearl nuke flash & solar shockwave ring from the dot
      // 2.60-5.80s: Aurora ribbon unfurls from the dot & types A U R O R A
      // 5.80-7.00s: AURORA dissolves gently into stardust back into the flowing wave
      // 7.00-10.0s: Pure flowing chromatic Aurora wave
      const smooth = (x: number) => x * x * (3 - 2 * x);
      const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

      if (signatureCycle) {
        const phase = t % 10.0;
        if (phase < 1.4) {
          const u = smooth(phase / 1.4);
          beamAmt = u * 0.92;
          cycleAmp *= 1 - 0.9 * u;
          resolved = Math.max(0.03, 1 - 0.95 * u);
        } else if (phase < 2.9) {
          const u = (phase - 1.4) / 1.5;
          // Smooth bell curve peaking at 2.15s (slow 1.5s flash, not a quick blink)
          const bell = Math.sin(u * Math.PI);
          nukeAmt = Math.pow(bell, 0.85);
          beamAmt = 0.92 * (1 - smooth(u) * 0.55);
          cycleAmp *= 0.1 + 0.45 * smooth(u);
          resolved = 0.03 + 0.48 * smooth(u);
          cycleFlash = Math.min(1, cycleFlash + nukeAmt * 0.95);
        } else if (phase < 7.0) {
          const u = (phase - 2.9) / 4.1;
          const open = easeOutCubic(Math.min(1, u * 2.1));
          resolved = 0.51 + 0.49 * open;
          beamAmt = Math.max(0, 0.41 * (1 - smooth(Math.min(1, u * 3.2))));
          nukeAmt = Math.max(0, 0.15 * (1 - smooth(Math.min(1, u * 4.0))));
          cycleAmp *= 0.55 + 0.45 * open;
        }

        // Sync AURORA ribbon typing in DOM with smooth letter-spacing & glow dissolve
        const wrap = typeWrapRef.current;
        if (wrap) {
          let wordAlpha = 0;
          if (phase >= 2.6 && phase < 5.8) {
            wordAlpha = smooth(Math.min(1, (phase - 2.6) / 0.45));
          } else if (phase >= 5.8 && phase < 7.0) {
            wordAlpha = Math.max(0, 1 - smooth((phase - 5.8) / 1.2));
          }
          wrap.style.opacity = String(wordAlpha);

          const letters = letterRefs.current;
          for (let i = 0; i < 6; i++) {
            const el = letters[i];
            if (!el) continue;
            const startAt = 2.75 + i * 0.22;
            const appear = smooth(Math.max(0, Math.min(1, (phase - startAt) / 0.35)));
            const fadeOut = phase >= 5.8 ? Math.max(0, 1 - smooth((phase - 5.8) / 1.1)) : 1;
            const op = appear * fadeOut;
            el.style.opacity = String(op);
            el.style.transform = `translateY(${(1 - appear) * 14}px) scale(${0.86 + 0.14 * appear})`;
            el.style.filter = `blur(${(1 - op) * 8}px)`;
          }
        }
      } else {
        const emergeFlash =
          solarEmerge && !st.flashing && t < 1.35
            ? Math.pow(Math.max(0, 1 - t / 1.35), 2.1) * 0.85
            : 0;
        cycleFlash = Math.min(1, st.flashAmt + emergeFlash);
      }

      const energy = Math.min(1, 0.25 + st.pointerEnergy * 0.72 + st.energyBoost * 0.55);
      const low = 0.25 + energy * 0.56 + 0.08 * Math.sin(t * 1.4);
      const mid = 0.21 + energy * 0.46 + 0.07 * Math.cos(t * 1.9);
      const high = 0.17 + energy * 0.44 + 0.06 * Math.sin(t * 2.7);

      gl.uniform2f(uni.iResolution, canvas.width, canvas.height);
      gl.uniform1f(uni.iTime, t);
      gl.uniform1f(uni.uLow, low);
      gl.uniform1f(uni.uMid, mid);
      gl.uniform1f(uni.uHigh, high);
      gl.uniform1f(uni.uResolved, resolved);
      gl.uniform1f(uni.uScale, ambient ? 1.18 : 1.04);
      gl.uniform3fv(uni.uPal0, st.palCur[0]);
      gl.uniform3fv(uni.uPal1, st.palCur[1]);
      gl.uniform3fv(uni.uPal2, st.palCur[2]);
      gl.uniform3fv(uni.uPal3, st.palCur[3]);
      gl.uniform1f(uni.uFlash, cycleFlash);
      gl.uniform1f(uni.uAmp, cycleAmp);
      gl.uniform1f(uni.uAmbient, ambient ? 1.0 : 0.0);
      gl.uniform1f(uni.uSolar, solarEmerge ? 1.0 : 0.0);
      gl.uniform1f(uni.uBeam, beamAmt);
      gl.uniform1f(uni.uNukeFlash, nukeAmt);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [interactive, ambient, solarEmerge, signatureCycle]);

  return (
    <div className={`aurora-wave-wrap ${className}`}>
      <canvas
        ref={canvasRef}
        className="aurora-wave-canvas"
        aria-label="Aurora multimodal WebGL wave visualization"
      />
      {signatureCycle && (
        <div ref={typeWrapRef} className="aurora-ribbon-type" aria-hidden="true">
          {['A', 'U', 'R', 'O', 'R', 'A'].map((ch, idx) => (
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
