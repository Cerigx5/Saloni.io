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
    palette: ['225,30,48', '175,20,36', '245,180,175'],
  },
  {
    id: 'chill',
    name: 'Calm & Soft',
    promptSample: '“unwind after a long day, no loud beats”',
    energy: 0.22,
    tone: 0.42,
    palette: ['212,38,58', '145,28,46', '225,195,195'],
  },
  {
    id: 'nostalgic',
    name: 'Old Classics',
    promptSample: '“purane bollywood retro classics”',
    energy: 0.46,
    tone: 0.36,
    palette: ['218,48,42', '165,42,32', '244,210,176'],
  },
  {
    id: 'happy',
    name: 'Feel Good',
    promptSample: '“cheer me up, nothing sad”',
    energy: 0.78,
    tone: 0.82,
    palette: ['244,44,62', '235,88,68', '255,224,205'],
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

function parseRgb(rgb: string): [number, number, number] {
  const parts = rgb.split(',').map((n) => parseFloat(n.trim()) || 0);
  return [parts[0] ?? 225, parts[1] ?? 30, parts[2] ?? 48];
}

function rgbStr(c: number[], alpha = 1): string {
  return `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${alpha})`;
}

/**
 * Mellow — Vintage Red & Black Vinyl Record Player Canvas
 * Renders a spinning black vinyl disc with microgrooves, rotating gloss sheen,
 * crimson-red vintage label, platter strobe rim, articulated tonearm + ruby stylus,
 * and a minimalist VU rhythm bar synced to Energy x Tone.
 */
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
    pointerX: 0.5,
    pointerY: 0.5,
    pointerActive: 0,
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
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 600;
    let height = 450;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(200, rect.width);
      height = Math.max(180, rect.height);
      const pw = Math.floor(width * dpr);
      const ph = Math.floor(height * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        stateRef.current.pointerX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        stateRef.current.pointerY = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
        stateRef.current.pointerActive = 1;
      }
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const BAR_COUNT = 28;
    const barSmoothed = new Float32Array(BAR_COUNT);
    let angle = 0;
    let lastTime = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;
      const t = now * 0.001;
      const st = stateRef.current;

      st.curEnergy += (st.targetEnergy - st.curEnergy) * 0.07;
      st.curTone += (st.targetTone - st.curTone) * 0.07;
      st.pulse *= 0.93;
      st.pointerActive *= 0.96;

      for (let c = 0; c < 3; c++) {
        for (let k = 0; k < 3; k++) {
          st.curCol[c][k] += (st.targetCol[c][k] - st.curCol[c][k]) * 0.06;
        }
      }

      // 33⅓ RPM feel scaled smoothly by energy
      const rpmSpeed = 0.75 + st.curEnergy * 1.65 + st.pulse * 1.1;
      angle += dt * rpmSpeed;

      const redMain = st.curCol[0];
      const redDeep = st.curCol[1];
      const highlightCol = st.curCol[2];
      const alphaScale = ambient ? 0.78 : 1.0;

      // Obsidian #05070C background
      ctx.fillStyle = '#05070C';
      ctx.fillRect(0, 0, width, height);

      // Anchor turntable to right in ambient stage so left text stays completely clear
      const discR = ambient
        ? Math.min(width * 0.25, height * 0.34)
        : Math.min(width * 0.285, height * 0.31);
      const cx = ambient ? width * 0.69 : width * 0.45;
      const cy = ambient ? height * 0.47 : height * 0.50;

      // Warm crimson halo beneath the vinyl platter
      const halo = ctx.createRadialGradient(cx, cy, discR * 0.2, cx, cy, discR * 1.65);
      halo.addColorStop(0, rgbStr(redMain, (0.24 + st.curEnergy * 0.1 + st.pulse * 0.18) * alphaScale));
      halo.addColorStop(0.55, rgbStr(redDeep, 0.09 * alphaScale));
      halo.addColorStop(1, 'rgba(5, 7, 12, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      // Subtle turntable plinth outline in non-ambient studio view
      if (!ambient) {
        const padW = Math.min(width - 28, discR * 2.72);
        const padH = Math.min(height - 24, discR * 2.38);
        const px = width * 0.5 - padW * 0.5;
        const py = height * 0.48 - padH * 0.5;
        ctx.strokeStyle = 'rgba(244, 246, 250, 0.1)';
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, padW, padH);
      }

      // ------------------------------------------------------------------
      // 1. Machined Platter Rim & Rotating Strobe Dots
      // ------------------------------------------------------------------
      const platterR = discR * 1.06;
      ctx.save();
      ctx.translate(cx, cy);

      ctx.fillStyle = '#0B0C10';
      ctx.beginPath();
      ctx.arc(0, 0, platterR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(244, 246, 250, ${0.18 * alphaScale})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, platterR, 0, Math.PI * 2);
      ctx.stroke();

      // Strobe speed dots around platter rim
      ctx.save();
      ctx.rotate(angle);
      const strobeCount = 48;
      for (let i = 0; i < strobeCount; i++) {
        const a = (i / strobeCount) * Math.PI * 2;
        const dx = Math.cos(a) * (discR * 1.03);
        const dy = Math.sin(a) * (discR * 1.03);
        ctx.fillStyle =
          i % 4 === 0
            ? rgbStr(redMain, 0.55 * alphaScale)
            : `rgba(244, 246, 250, ${0.22 * alphaScale})`;
        ctx.beginPath();
        ctx.arc(dx, dy, i % 4 === 0 ? 1.4 : 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // ------------------------------------------------------------------
      // 2. Vintage Black Vinyl Disc with Crimson Red Groove Highlights
      // ------------------------------------------------------------------
      const vinylGrad = ctx.createRadialGradient(0, 0, discR * 0.25, 0, 0, discR);
      vinylGrad.addColorStop(0, '#101014');
      vinylGrad.addColorStop(0.55, '#07070A');
      vinylGrad.addColorStop(1, '#121218');
      ctx.fillStyle = vinylGrad;
      ctx.beginPath();
      ctx.arc(0, 0, discR, 0, Math.PI * 2);
      ctx.fill();

      // Subtle red-splatter / vintage crimson ring bands embedded in black vinyl
      ctx.save();
      ctx.rotate(angle * 0.95);
      const trackRadii = [0.92, 0.80, 0.67, 0.54, 0.43];
      trackRadii.forEach((ratio, idx) => {
        const rTrack = discR * ratio;
        ctx.strokeStyle = rgbStr(
          idx % 2 === 0 ? redMain : redDeep,
          (0.14 + 0.08 * st.curEnergy) * alphaScale
        );
        ctx.lineWidth = idx === 2 ? 2.2 : 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, rTrack, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Fine concentric microgrooves
      const grooveGap = Math.max(2.6, discR * 0.022);
      for (let r = discR * 0.39; r < discR * 0.97; r += grooveGap) {
        const isTrackGap = Math.abs(r - discR * 0.68) < 2.2 || Math.abs(r - discR * 0.84) < 2.0;
        ctx.strokeStyle = isTrackGap
          ? `rgba(244, 246, 250, ${0.14 * alphaScale})`
          : `rgba(255, 255, 255, ${0.045 * alphaScale})`;
        ctx.lineWidth = isTrackGap ? 1.1 : 0.7;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Rotating anisotropic vinyl light sheen (dual glossy wedges)
      const beatPulse = 0.7 + 0.3 * Math.sin(t * (2.5 + st.curEnergy * 3.5));
      for (let w = 0; w < 2; w++) {
        const baseA = w * Math.PI - 0.55;
        const wedgeGrad = ctx.createRadialGradient(0, 0, discR * 0.36, 0, 0, discR * 0.98);
        wedgeGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        wedgeGrad.addColorStop(0.5, rgbStr(highlightCol, 0.10 * beatPulse * alphaScale));
        wedgeGrad.addColorStop(0.85, rgbStr(redMain, 0.12 * beatPulse * alphaScale));
        wedgeGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = wedgeGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, discR * 0.98, baseA, baseA + 0.62);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // ------------------------------------------------------------------
      // 3. Vintage Crimson Red Center Label + Typography + Spindle
      // ------------------------------------------------------------------
      const labelR = discR * 0.35;
      ctx.save();
      ctx.rotate(angle);

      // Crimson red label disc
      const labelGrad = ctx.createRadialGradient(-labelR * 0.2, -labelR * 0.2, 4, 0, 0, labelR);
      labelGrad.addColorStop(0, rgbStr(redMain, 0.96 * alphaScale));
      labelGrad.addColorStop(0.75, rgbStr(redDeep, 0.96 * alphaScale));
      labelGrad.addColorStop(1, 'rgba(72, 8, 16, 0.98)');
      ctx.fillStyle = labelGrad;
      ctx.beginPath();
      ctx.arc(0, 0, labelR, 0, Math.PI * 2);
      ctx.fill();

      // Crisp cream-paper hairline rings on label
      ctx.strokeStyle = `rgba(248, 244, 236, ${0.55 * alphaScale})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, labelR * 0.88, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(17, 17, 17, ${0.42 * alphaScale})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, labelR * 0.34, 0, Math.PI * 2);
      ctx.stroke();

      // Label text rotating with the record
      ctx.fillStyle = `rgba(248, 244, 236, ${0.92 * alphaScale})`;
      ctx.textAlign = 'center';
      ctx.font = `600 ${Math.max(8, Math.round(labelR * 0.19))}px sans-serif`;
      ctx.fillText('MELLOW', 0, -labelR * 0.46);

      ctx.font = `500 ${Math.max(6, Math.round(labelR * 0.13))}px ui-monospace, monospace`;
      ctx.fillStyle = `rgba(248, 244, 236, ${0.78 * alphaScale})`;
      ctx.fillText('33⅓ RPM · HI-FI', 0, labelR * 0.60);

      // Subtle Side A mark
      ctx.fillStyle = `rgba(17, 17, 17, ${0.75 * alphaScale})`;
      ctx.fillText('SIDE A', -labelR * 0.54, labelR * 0.04);
      ctx.fillText(`${Math.round(st.curEnergy * 100)}E`, labelR * 0.54, labelR * 0.04);
      ctx.restore();

      // Machined center spindle
      ctx.fillStyle = '#05070C';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(4, labelR * 0.11), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(244, 246, 250, ${0.72 * alphaScale})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.restore(); // end disc center transform

      // ------------------------------------------------------------------
      // 4. Articulated Vintage Tonearm & Glowing Ruby Stylus
      // ------------------------------------------------------------------
      const pivotX = cx + discR * 1.12;
      const pivotY = cy - discR * 0.74;

      // Stylus tracks softly onto the middle vinyl groove with subtle micro-sway
      const sway = Math.sin(t * 1.4) * 0.015 + st.pulse * 0.03;
      const needleX = cx + discR * (0.63 + sway);
      const needleY = cy + discR * (0.38 - sway * 0.6);
      const elbowX = pivotX - discR * 0.14;
      const elbowY = pivotY + discR * 0.72;

      // Pivot gimbal housing
      ctx.save();
      ctx.fillStyle = '#11131A';
      ctx.strokeStyle = `rgba(244, 246, 250, ${0.38 * alphaScale})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, Math.max(11, discR * 0.14), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = rgbStr(redMain, 0.85 * alphaScale);
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, Math.max(3, discR * 0.042), 0, Math.PI * 2);
      ctx.fill();

      // Counterweight tail behind pivot
      const tailDx = pivotX - elbowX;
      const tailDy = pivotY - elbowY;
      const tailLen = Math.hypot(tailDx, tailDy) || 1;
      const cwX = pivotX + (tailDx / tailLen) * (discR * 0.22);
      const cwY = pivotY + (tailDy / tailLen) * (discR * 0.22);
      ctx.strokeStyle = `rgba(244, 246, 250, ${0.42 * alphaScale})`;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(cwX, cwY);
      ctx.stroke();

      // Tonearm drop shadow on platter
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(pivotX + 3, pivotY + 5);
      ctx.quadraticCurveTo(elbowX + 3, elbowY + 5, needleX + 3, needleY + 5);
      ctx.stroke();

      // Sleek brushed-silver tonearm tube
      ctx.strokeStyle = `rgba(236, 236, 232, ${0.78 * alphaScale})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.quadraticCurveTo(elbowX, elbowY, needleX, needleY);
      ctx.stroke();

      // Headshell cartridge angled toward groove tangent
      const armAngle = Math.atan2(needleY - elbowY, needleX - elbowX);
      ctx.save();
      ctx.translate(needleX, needleY);
      ctx.rotate(armAngle);
      ctx.fillStyle = '#181A22';
      ctx.strokeStyle = `rgba(244, 246, 250, ${0.65 * alphaScale})`;
      ctx.lineWidth = 1.1;
      ctx.fillRect(-10, -4.5, 16, 9);
      ctx.strokeRect(-10, -4.5, 16, 9);
      ctx.restore();

      // Glowing ruby stylus needle point on groove
      const stylusGlow = ctx.createRadialGradient(needleX, needleY, 0, needleX, needleY, 16);
      stylusGlow.addColorStop(0, rgbStr(redMain, 0.95 * alphaScale));
      stylusGlow.addColorStop(0.45, rgbStr(redMain, 0.35 * alphaScale));
      stylusGlow.addColorStop(1, 'rgba(225, 30, 48, 0)');
      ctx.fillStyle = stylusGlow;
      ctx.beginPath();
      ctx.arc(needleX, needleY, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(needleX, needleY, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // ------------------------------------------------------------------
      // 5. Minimal Red & Paper Audio Rhythm Strip below Turntable
      // ------------------------------------------------------------------
      const specW = Math.min(discR * 2.15, width * 0.78);
      const specX0 = cx - specW * 0.5;
      const specBaseY = Math.min(height - 12, cy + platterR + (ambient ? 34 : 30));
      const maxBarH = Math.max(12, Math.min(26, specBaseY - (cy + platterR) - 4));
      const step = specW / BAR_COUNT;
      const barW = Math.max(2, step * 0.48);

      const beat = Math.pow(0.5 + 0.5 * Math.sin(t * (2.4 + st.curEnergy * 4.0)), 2);

      for (let i = 0; i < BAR_COUNT; i++) {
        const u = i / (BAR_COUNT - 1);
        const env = Math.sin(u * Math.PI);
        const wave =
          0.4 * Math.sin(u * 10.0 - t * (3.0 + st.curEnergy * 4.2)) +
          0.25 * Math.cos(u * 19.0 + t * (2.2 + st.curTone * 3.4)) +
          0.35;

        const ptrU = Math.min(1, Math.max(0, (st.pointerX * width - specX0) / Math.max(1, specW)));
        const ptrBoost = Math.exp(-Math.pow((u - ptrU) * 7.0, 2)) * st.pointerActive * 0.45;

        const targetH =
          (0.12 + 0.88 * env * (wave * 0.65 + beat * st.curEnergy * 0.75 + ptrBoost + st.pulse * 0.35)) *
          maxBarH *
          (0.45 + 0.6 * st.curEnergy);

        barSmoothed[i] += (targetH - barSmoothed[i]) * 0.22;
        const h = Math.max(2, barSmoothed[i]);
        const bx = specX0 + i * step + (step - barW) * 0.5;

        ctx.fillStyle = i % 3 === 0 ? `rgba(244, 246, 250, ${0.42 * alphaScale})` : rgbStr(redMain, 0.82 * alphaScale);
        ctx.fillRect(bx, specBaseY - h, barW, h);
      }

      // Clean corner turntable tag inside studio card
      if (!ambient) {
        ctx.save();
        ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(244, 246, 250, 0.5)';
        ctx.fillText('VINYL TURNTABLE · 33⅓ RPM', 16, 22);
        ctx.textAlign = 'right';
        ctx.fillStyle = rgbStr(redMain, 0.9);
        ctx.fillText(`● PLAY  ${Math.round(st.curEnergy * 100)}E · ${Math.round(st.curTone * 100)}T`, width - 16, 22);
        ctx.restore();
      }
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
        aria-label="Mellow vintage red and black vinyl turntable visualization"
      />
    </div>
  );
};
