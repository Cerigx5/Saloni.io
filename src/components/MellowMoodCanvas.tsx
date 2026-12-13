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
    palette: ['250,36,60', '235,112,96', '160,82,190'],
  },
  {
    id: 'chill',
    name: 'Calm & Soft',
    promptSample: '“unwind after a long day, no loud beats”',
    energy: 0.22,
    tone: 0.42,
    palette: ['82,148,255', '64,212,188', '132,118,235'],
  },
  {
    id: 'nostalgic',
    name: 'Old Classics',
    promptSample: '“purane bollywood retro classics”',
    energy: 0.46,
    tone: 0.36,
    palette: ['224,148,84', '168,108,224', '246,204,152'],
  },
  {
    id: 'happy',
    name: 'Feel Good',
    promptSample: '“cheer me up, nothing sad”',
    energy: 0.78,
    tone: 0.82,
    palette: ['252,172,64', '250,82,98', '255,222,138'],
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
  return [parts[0] ?? 250, parts[1] ?? 36, parts[2] ?? 60];
}

function rgbStr(c: number[], alpha = 1): string {
  return `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${alpha})`;
}

/**
 * Mellow — Interactive Reel-to-Reel Music Recorder & Live Audio Spectrum Canvas
 * Renders twin spinning tape reels, magnetic tape path across guide rollers & playhead,
 * and a rhythmic multi-band equalizer + waveform driven by Energy x Tone.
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
    let height = 400;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(200, rect.width);
      height = Math.max(160, rect.height);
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

    const BAR_COUNT = 36;
    const barSmoothed = new Float32Array(BAR_COUNT);
    let angle = 0;
    let tapeOffset = 0;
    let lastTime = performance.now();
    let raf = 0;

    const drawReel = (
      cx: number,
      cy: number,
      radius: number,
      rot: number,
      tapeFillRatio: number,
      col0: number[],
      col1: number[],
      alphaScale: number
    ) => {
      ctx.save();
      ctx.translate(cx, cy);

      // Soft aura behind reel
      const glow = ctx.createRadialGradient(0, 0, radius * 0.15, 0, 0, radius * 1.35);
      glow.addColorStop(0, rgbStr(col0, 0.16 * alphaScale));
      glow.addColorStop(1, rgbStr(col0, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.35, 0, Math.PI * 2);
      ctx.fill();

      // Magnetic tape spool pack (subtle concentric grooves)
      const packR = radius * (0.48 + 0.34 * tapeFillRatio);
      ctx.fillStyle = `rgba(14, 17, 26, ${0.9 * alphaScale})`;
      ctx.beginPath();
      ctx.arc(0, 0, packR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = rgbStr(col1, 0.16 * alphaScale);
      ctx.lineWidth = 1;
      for (let r = radius * 0.42; r < packR; r += 6) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Outer machined flange rim
      ctx.strokeStyle = `rgba(244, 246, 250, ${0.32 * alphaScale})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(244, 246, 250, ${0.12 * alphaScale})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.91, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating 3-window metallic reel spokes
      ctx.rotate(rot);
      for (let i = 0; i < 3; i++) {
        const a0 = (i * Math.PI * 2) / 3;
        const a1 = a0 + 0.56;
        ctx.strokeStyle = `rgba(244, 246, 250, ${0.34 * alphaScale})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.78, a0, a1);
        ctx.arc(0, 0, radius * 0.36, a1, a0, true);
        ctx.closePath();
        ctx.stroke();

        // Radial index tick
        ctx.beginPath();
        ctx.moveTo(Math.cos(a0 - 0.25) * radius * 0.86, Math.sin(a0 - 0.25) * radius * 0.86);
        ctx.lineTo(Math.cos(a0 - 0.25) * radius * 0.96, Math.sin(a0 - 0.25) * radius * 0.96);
        ctx.strokeStyle = rgbStr(col0, 0.55 * alphaScale);
        ctx.stroke();
      }

      // Center NAB hub & spindle lock
      ctx.fillStyle = `rgba(244, 246, 250, ${0.14 * alphaScale})`;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(244, 246, 250, ${0.5 * alphaScale})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = rgbStr(col0, 0.85 * alphaScale);
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(3, radius * 0.065), 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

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

      const speed = 0.55 + st.curEnergy * 2.15 + st.pulse * 1.4;
      angle += dt * speed;
      tapeOffset = (tapeOffset + dt * speed * 22) % 24;

      const col0 = st.curCol[0];
      const col1 = st.curCol[1];
      const col2 = st.curCol[2];
      const alphaScale = ambient ? 0.72 : 0.96;

      // Obsidian #05070C base
      ctx.fillStyle = '#05070C';
      ctx.fillRect(0, 0, width, height);

      // Anchor deck cleanly on right in ambient stage so left editorial copy reads cleanly
      const deckCx = ambient ? width * 0.70 : width * 0.50;
      const deckCy = ambient ? height * 0.43 : height * 0.41;
      const deckSpan = ambient ? Math.min(width * 0.54, height * 0.80) : Math.min(width * 0.86, height * 0.72);

      // Soft ambient backdrop aura behind recorder
      const bgGlow = ctx.createRadialGradient(deckCx, deckCy, 10, deckCx, deckCy, deckSpan * 0.95);
      bgGlow.addColorStop(0, rgbStr(col0, (0.18 + st.curEnergy * 0.08 + st.pulse * 0.14) * alphaScale));
      bgGlow.addColorStop(0.55, rgbStr(col2, 0.07 * alphaScale));
      bgGlow.addColorStop(1, 'rgba(5, 7, 12, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural deck plate frame
      const plateW = deckSpan * 1.06;
      const plateH = deckSpan * 0.78;
      const plateX = deckCx - plateW * 0.5;
      const plateY = deckCy - plateH * 0.48;

      ctx.strokeStyle = `rgba(244, 246, 250, ${0.12 * alphaScale})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(plateX, plateY, plateW, plateH);

      // Tape Reel Geometry (spaced below header strip)
      const reelR = Math.max(30, deckSpan * 0.205);
      const leftReelX = deckCx - deckSpan * 0.265;
      const rightReelX = deckCx + deckSpan * 0.265;
      const reelY = plateY + plateH * 0.44;

      // Subtle breathing tape-pack transfer between left & right reels
      const transfer = 0.5 + 0.22 * Math.sin(t * 0.25);
      drawReel(leftReelX, reelY, reelR, angle, transfer, col0, col1, alphaScale);
      drawReel(rightReelX, reelY, reelR, angle * 1.04 + 0.7, 1 - transfer * 0.45, col1, col2, alphaScale);

      // Guide rollers & central Record / Play Head assembly
      const headY = plateY + plateH * 0.76;
      const leftGuideX = deckCx - deckSpan * 0.34;
      const rightGuideX = deckCx + deckSpan * 0.34;
      const capstanX = deckCx + deckSpan * 0.14;
      const headX = deckCx;

      // Magnetic tape ribbon path
      ctx.save();
      ctx.strokeStyle = `rgba(244, 246, 250, ${0.38 * alphaScale})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(leftReelX - reelR * 0.62, reelY + reelR * 0.48);
      ctx.lineTo(leftGuideX, headY - 4);
      ctx.lineTo(headX, headY + 4);
      ctx.lineTo(capstanX, headY + 2);
      ctx.lineTo(rightGuideX, headY - 4);
      ctx.lineTo(rightReelX + reelR * 0.62, reelY + reelR * 0.48);
      ctx.stroke();

      // Animated tape motion ticks along the magnetic tape
      ctx.setLineDash([4, 14]);
      ctx.lineDashOffset = -tapeOffset;
      ctx.strokeStyle = rgbStr(col0, 0.75 * alphaScale);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(leftGuideX, headY - 4);
      ctx.lineTo(headX, headY + 4);
      ctx.lineTo(capstanX, headY + 2);
      ctx.lineTo(rightGuideX, headY - 4);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Guide rollers
      [
        { x: leftGuideX, y: headY - 4, r: 6 },
        { x: capstanX, y: headY + 2, r: 7 },
        { x: rightGuideX, y: headY - 4, r: 6 },
      ].forEach((g) => {
        ctx.fillStyle = '#0B101C';
        ctx.strokeStyle = `rgba(244, 246, 250, ${0.45 * alphaScale})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Central Play / Record Head + REC LED pulse
      const recPulse = 0.55 + 0.45 * Math.sin(t * (2.5 + st.curEnergy * 3.5));
      ctx.fillStyle = '#0F1524';
      ctx.strokeStyle = `rgba(244, 246, 250, ${0.42 * alphaScale})`;
      ctx.lineWidth = 1.2;
      ctx.fillRect(headX - 18, headY - 11, 36, 18);
      ctx.strokeRect(headX - 18, headY - 11, 36, 18);

      ctx.fillStyle = rgbStr(col0, (0.55 + 0.45 * recPulse) * alphaScale);
      ctx.beginPath();
      ctx.arc(headX, headY - 2, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Live Multi-Band Equalizer Spectrum + Harmonic Waveform below the tape deck
      const specW = plateW * 0.92;
      const specX0 = deckCx - specW * 0.5;
      const specBaseY = plateY + plateH + (ambient ? 44 : 38);
      const maxBarH = Math.max(26, Math.min(72, height - specBaseY - 20));
      const step = specW / BAR_COUNT;
      const barW = Math.max(2, step * 0.52);

      // Subtle baseline rule
      ctx.strokeStyle = `rgba(244, 246, 250, ${0.16 * alphaScale})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(specX0, specBaseY);
      ctx.lineTo(specX0 + specW, specBaseY);
      ctx.stroke();

      const beat = Math.pow(0.5 + 0.5 * Math.sin(t * (2.2 + st.curEnergy * 4.2)), 2);

      for (let i = 0; i < BAR_COUNT; i++) {
        const u = i / (BAR_COUNT - 1);
        const env = Math.sin(u * Math.PI); // taper edges gracefully
        const bassBoost = Math.exp(-Math.pow((u - 0.25) * 3.2, 2)) * (0.4 + 0.6 * st.curEnergy);
        const trebleShimmer = Math.exp(-Math.pow((u - 0.72) * 3.5, 2)) * st.curTone * 0.55;
        const wave =
          0.38 * Math.sin(u * 11.0 - t * (3.2 + st.curEnergy * 4.5)) +
          0.26 * Math.cos(u * 21.0 + t * (2.4 + st.curTone * 3.8)) +
          0.36;

        // Pointer local resonance boost
        const ptrU = Math.min(1, Math.max(0, (st.pointerX * width - specX0) / Math.max(1, specW)));
        const ptrBoost = Math.exp(-Math.pow((u - ptrU) * 7.5, 2)) * st.pointerActive * 0.45;

        const targetH =
          (0.14 + 0.86 * env * (wave * 0.65 + bassBoost * beat * 0.75 + trebleShimmer + ptrBoost + st.pulse * 0.35)) *
          maxBarH *
          (0.45 + 0.65 * st.curEnergy);

        barSmoothed[i] += (targetH - barSmoothed[i]) * 0.22;
        const h = Math.max(2.5, barSmoothed[i]);
        const bx = specX0 + i * step + (step - barW) * 0.5;

        const barCol = u < 0.5 ? col0 : col1;
        const grad = ctx.createLinearGradient(bx, specBaseY - h, bx, specBaseY);
        grad.addColorStop(0, rgbStr(col1, 0.92 * alphaScale));
        grad.addColorStop(1, rgbStr(barCol, 0.28 * alphaScale));
        ctx.fillStyle = grad;
        ctx.fillRect(bx, specBaseY - h, barW, h);

        // Subtle mirrored reflection underneath
        ctx.fillStyle = rgbStr(barCol, 0.14 * alphaScale);
        ctx.fillRect(bx, specBaseY + 2, barW, h * 0.28);
      }

      // Smooth flowing audio ribbon over the spectrum
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const u = i / 72;
        const x = specX0 + u * specW;
        const env = Math.sin(u * Math.PI);
        const y =
          specBaseY -
          maxBarH * 0.52 -
          env *
            (10 + 18 * st.curEnergy) *
            (Math.sin(u * (8 + st.curTone * 8) - t * (3.8 + st.curEnergy * 3.5)) * 0.65 +
              Math.cos(u * 19 + t * 2.1) * 0.35);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(244, 246, 250, ${0.52 * alphaScale})`;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Minimal REC / ENERGY readout tag on deck plate corners (overlap-safe)
      ctx.save();
      ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = `rgba(244, 246, 250, ${0.52 * alphaScale})`;
      ctx.fillText(plateW > 280 ? 'TAPE DECK // STEREO' : 'TAPE DECK', plateX + 12, plateY + 18);
      ctx.textAlign = 'right';
      ctx.fillStyle = rgbStr(col0, 0.88 * alphaScale);
      ctx.fillText(
        `● REC  ${Math.round(st.curEnergy * 100)}E · ${Math.round(st.curTone * 100)}T`,
        plateX + plateW - 12,
        plateY + 18
      );
      ctx.restore();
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
        aria-label="Mellow reel-to-reel music recorder and live audio spectrum visualization"
      />
    </div>
  );
};
