import React, { useEffect, useRef } from 'react';
import { PlaygroundSketch } from '../data/portfolio';

export const PlaygroundCanvas: React.FC<{
  type: PlaygroundSketch['type'];
  motionOff?: boolean;
}> = ({ type, motionOff = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 360;
    let h = 270;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(120, rect.width);
      h = Math.max(90, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let mx = 0.5;
    let my = 0.5;
    let pulse = 0;

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      my = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    };

    const onDown = () => {
      pulse = 1;
    };

    canvas.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('resize', resize);

    // Per-sketch persistent state
    const particles = Array.from({ length: 140 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: 0,
      vy: 0,
    }));

    const tokens = ['SYS', 'ATTN', 'Q·K', 'RAG', 'TOOL', 'EVAL', 'TOK', 'OUT'];
    const splitLines = [
      'AURORA // STEP_01   18.4ms',
      'TOPK_RERANK         96.4%',
      'KV_CACHE_HIT        99.1%',
      'EVAL_PASS           OK   ',
    ];

    let raf = 0;
    let t = 0;

    const render = () => {
      if (!motionOff) t += 0.018;
      pulse *= 0.94;

      if (type === 'flow-field') {
        ctx.fillStyle = 'rgba(17,17,17,0.14)';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#E9E9E6';
        ctx.lineWidth = 1.2;
        particles.forEach((p) => {
          const dx = p.x - mx;
          const dy = p.y - my;
          const ang =
            Math.sin(p.x * 5 + t) * Math.cos(p.y * 5 - t) * Math.PI * 2 +
            Math.atan2(dy, dx) * 0.5;
          const nx = p.x + Math.cos(ang) * 0.006;
          const ny = p.y + Math.sin(ang) * 0.006;
          ctx.beginPath();
          ctx.moveTo(p.x * w, p.y * h);
          ctx.lineTo(nx * w, ny * h);
          ctx.stroke();
          p.x = nx < 0 ? 1 : nx > 1 ? 0 : nx;
          p.y = ny < 0 ? 1 : ny > 1 ? 0 : ny;
        });
      } else if (type === 'attention-matrix') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, w, h);
        const n = tokens.length;
        const pad = 42;
        const cell = Math.min((w - pad * 1.4) / n, (h - pad * 1.4) / n);
        const ox = (w - cell * n) / 2;
        const oy = (h - cell * n) / 2;
        const hoverRow = Math.floor(((my * h - oy) / (cell * n)) * n);
        const hoverCol = Math.floor(((mx * w - ox) / (cell * n)) * n);

        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let r = 0; r < n; r++) {
          ctx.fillStyle = r === hoverRow ? '#ffffff' : 'rgba(233,233,230,0.45)';
          ctx.fillText(tokens[r], ox - 20, oy + r * cell + cell / 2);
          for (let c = 0; c < n; c++) {
            const weight =
              0.2 +
              0.8 *
                Math.pow(
                  Math.max(0, Math.sin(r * 0.9 + c * 0.7 + t * 1.2) * 0.5 + 0.5),
                  2
                );
            const focused = r === hoverRow || c === hoverCol;
            ctx.fillStyle = focused
              ? `rgba(59, 102, 245, ${0.35 + weight * 0.65})`
              : `rgba(233, 233, 230, ${weight * 0.85})`;
            ctx.fillRect(ox + c * cell + 2, oy + r * cell + 2, cell - 4, cell - 4);
          }
        }
      } else if (type === 'latent-walk') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, w, h);
        const cx = w * 0.5;
        const cy = h * 0.5;
        for (let ring = 0; ring < 14; ring++) {
          const rad = 16 + ring * 9 + pulse * 18;
          ctx.beginPath();
          for (let a = 0; a <= 64; a++) {
            const theta = (a / 64) * Math.PI * 2;
            const warp =
              Math.sin(theta * 3 + t + ring * 0.4) * (10 + mx * 16) +
              Math.cos(theta * 2 - t * 1.3) * (8 + my * 12);
            const px = cx + Math.cos(theta) * (rad + warp);
            const py = cy + Math.sin(theta) * (rad * 0.72 + warp * 0.7);
            if (a === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = `rgba(233,233,230,${0.18 + (ring / 14) * 0.65})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      } else if (type === 'diffusion-denoise') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, w, h);
        const step = mx;
        const cols = 30;
        const rows = 22;
        const cw = w / cols;
        const ch = h / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const nx = c / cols - 0.5;
            const ny = r / rows - 0.5;
            const dist = Math.hypot(nx, ny);
            const target = Math.exp(-dist * dist * 14) * (0.5 + 0.5 * Math.sin(dist * 18 - t * 2));
            const noise = Math.abs(Math.sin(c * 12.9898 + r * 78.233 + t * 5));
            const val = noise * (1 - step) + target * step;
            ctx.fillStyle = `rgba(233,233,230,${Math.min(1, Math.max(0.05, val))})`;
            ctx.fillRect(c * cw + 1, r * ch + 1, cw - 2, ch - 2);
          }
        }
      } else if (type === 'embedding-galaxy') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, w, h);
        const rotY = t * 0.6 + (mx - 0.5) * 3.0;
        const rotX = (my - 0.5) * 2.0;
        for (let i = 0; i < 110; i++) {
          const cluster = i % 3;
          const baseAng = (cluster * Math.PI * 2) / 3 + i * 0.25;
          const x3 = Math.cos(baseAng) * (0.3 + (i % 7) * 0.08);
          const y3 = Math.sin(i * 1.7 + cluster) * 0.45;
          const z3 = Math.sin(baseAng) * (0.3 + (i % 5) * 0.09);

          const rx = x3 * Math.cos(rotY) - z3 * Math.sin(rotY);
          const rz = x3 * Math.sin(rotY) + z3 * Math.cos(rotY);
          const ry = y3 * Math.cos(rotX) - rz * Math.sin(rotX);

          const scale = 140 / (1.8 + rz);
          const sx = w * 0.5 + rx * scale;
          const sy = h * 0.5 + ry * scale;
          const palette = ['#E9E9E6', '#3B66F5', '#D97736'];
          ctx.fillStyle = palette[cluster];
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(1.4, 3.4 - rz), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (type === 'fluid-ink') {
        ctx.fillStyle = '#E9E9E6';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 6; i++) {
          const px = w * (0.2 + i * 0.12) + Math.sin(t * 1.4 + i) * 24 + (mx - 0.5) * 40;
          const py = h * 0.5 + Math.cos(t * 1.1 + i * 1.3) * 36 + (my - 0.5) * 40;
          const rg = ctx.createRadialGradient(px, py, 4, px, py, 64 + pulse * 26);
          rg.addColorStop(0, 'rgba(17,17,17,0.88)');
          rg.addColorStop(0.5, 'rgba(17,17,17,0.32)');
          rg.addColorStop(1, 'rgba(17,17,17,0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(px, py, 64 + pulse * 26, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (type === 'split-flap') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, w, h);
        ctx.font = '500 13px monospace';
        ctx.textBaseline = 'middle';
        splitLines.forEach((line, row) => {
          const y = 52 + row * 48;
          ctx.fillStyle = '#1e1e22';
          ctx.fillRect(24, y - 16, w - 48, 32);
          ctx.strokeStyle = 'rgba(233,233,230,0.16)';
          ctx.beginPath();
          ctx.moveTo(24, y);
          ctx.lineTo(w - 24, y);
          ctx.stroke();
          ctx.fillStyle = '#E9E9E6';
          const jitter = pulse > 0.1 ? Math.floor(Math.random() * 9) : '';
          ctx.fillText(pulse > 0.15 ? `${line.slice(0, -1)}${jitter}` : line, 36, y);
        });
      } else if (type === 'ascii-vision') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, w, h);
        const chars = ' .:-=+*#%@';
        ctx.font = '11px monospace';
        for (let y = 16; y < h - 8; y += 14) {
          for (let x = 12; x < w - 12; x += 10) {
            const dx = x / w - mx;
            const dy = y / h - my;
            const d = Math.hypot(dx, dy);
            const v = Math.sin(d * 24 - t * 3) * 0.5 + 0.5;
            const idx = Math.min(chars.length - 1, Math.floor(v * chars.length));
            ctx.fillStyle = d < 0.22 ? '#3B66F5' : '#E9E9E6';
            ctx.fillText(chars[idx], x, y);
          }
        }
      } else if (type === 'reaction-diffusion') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 24; i++) {
          const r = 12 + i * 8 + Math.sin(t + i) * 5 + pulse * 16;
          ctx.strokeStyle = `rgba(233,233,230,${0.08 + (i % 4) * 0.18})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(
            w * 0.5 + Math.cos(i + t * 0.5) * 18,
            h * 0.5 + Math.sin(i * 0.7 - t * 0.4) * 14,
            r,
            r * 0.68,
            t * 0.2 + i * 0.1,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }
      } else if (type === 'acoustic-wave') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, w, h);
        const bars = 42;
        const bw = (w - 48) / bars;
        for (let i = 0; i < bars; i++) {
          const amp =
            (Math.sin(i * 0.35 + t * 3.2) * 0.5 + 0.5) *
            (Math.cos(i * 0.18 - t * 1.9) * 0.5 + 0.5) *
            (h * 0.65);
          ctx.fillStyle = '#E9E9E6';
          ctx.fillRect(24 + i * bw, h * 0.5 - amp * 0.5, bw - 3, Math.max(4, amp));
        }
      } else if (type === 'kinetic-type') {
        ctx.fillStyle = '#E9E9E6';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#111111';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const lines = ['SALONI', 'NEURAL', 'SYSTEMS'];
        lines.forEach((word, i) => {
          ctx.save();
          const y = h * (0.28 + i * 0.22);
          const sx = 0.75 + Math.abs(mx - 0.5) * 1.2 + Math.sin(t * 2 + i) * 0.15;
          const sy = 0.8 + Math.abs(my - 0.5) * 0.9;
          ctx.translate(w * 0.5, y);
          ctx.scale(sx, sy);
          ctx.font = '600 42px sans-serif';
          ctx.fillText(word, 0, 0);
          ctx.restore();
        });
      } else {
        // cellular-automata
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, w, h);
        const cols = 24;
        const rows = 18;
        const cw = (w - 32) / cols;
        const ch = (h - 32) / rows;
        const gen = Math.floor(t * 4);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const alive = ((r * 7 + c * 13 + gen) ^ (r + gen)) % 5 === 0;
            if (alive) {
              ctx.fillStyle = (r + c) % 3 === 0 ? '#2E9168' : '#E9E9E6';
              ctx.fillRect(16 + c * cw + 1, 16 + r * ch + 1, cw - 2, ch - 2);
            }
          }
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('resize', resize);
    };
  }, [type, motionOff]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
};
