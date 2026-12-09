import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SITE, assetUrl } from '../data/portfolio';

/* --------------------------------------------------------------------------
   RollText: Character-by-character vertical roll hover animation
   -------------------------------------------------------------------------- */
export const RollText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  return (
    <span className={`roll ${className}`}>
      {Array.from(text).map((ch, i) => (
        <span
          key={`${ch}-${i}`}
          className="ch"
          style={{ ['--i' as string]: i }}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  );
};

/* --------------------------------------------------------------------------
   PillButton: Liquid ink fill from bottom + vertical dual-span text roll
   -------------------------------------------------------------------------- */
interface PillButtonProps {
  label: string;
  suffix?: string;
  href?: string;
  to?: string;
  onClick?: () => void;
  external?: boolean;
  className?: string;
}

export const PillButton: React.FC<PillButtonProps> = ({
  label,
  suffix,
  href,
  to,
  onClick,
  external,
  className = '',
}) => {
  const inner = (
    <span className="pl-roll">
      <span>
        {label}
        {suffix && <span aria-hidden="true">{suffix}</span>}
      </span>
      <span aria-hidden="true">
        {label}
        {suffix && <span>{suffix}</span>}
      </span>
    </span>
  );

  if (to) {
    return (
      <Link to={to} className={`pill ${className}`}>
        {inner}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer noopener' : undefined}
        className={`pill ${className}`}
      >
        {inner}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={`pill ${className}`}>
      {inner}
    </button>
  );
};

/* --------------------------------------------------------------------------
   InkCursor: Fullscreen difference-blended circular brush + ink droplet trail
   -------------------------------------------------------------------------- */
export const InkCursor: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer || motionOff) {
      document.documentElement.classList.remove('ink-cur');
      return;
    }

    document.documentElement.classList.add('ink-cur');
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let radius = 12;
    let targetRadius = 12;
    let visible = false;
    let speedEnergy = 0;

    const TRAIL_LEN = 9;
    const trail: { x: number; y: number }[] = Array.from({ length: TRAIL_LEN }, () => ({
      x: -100,
      y: -100,
    }));

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        curX = targetX;
        curY = targetY;
        trail.forEach((p) => {
          p.x = targetX;
          p.y = targetY;
        });
        visible = true;
      }

      const speed = Math.hypot(e.movementX, e.movementY);
      speedEnergy = Math.min(1, speedEnergy + speed * 0.025);

      const el = document.elementFromPoint(e.clientX, e.clientY);
      const isInteractive = Boolean(el?.closest('a, button, .w-frame, .ft-wrap'));
      targetRadius = isInteractive ? 24 : 12;
    };

    const onLeave = () => {
      visible = false;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);
    window.addEventListener('resize', resize);

    let raf = 0;
    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (visible) {
        curX += (targetX - curX) * 0.28;
        curY += (targetY - curY) * 0.28;
        radius += (targetRadius - radius) * 0.2;
        speedEnergy *= 0.9;

        // Update smooth monochrome plasma ribbon trail
        let prevX = curX;
        let prevY = curY;
        for (let i = 0; i < TRAIL_LEN; i++) {
          const p = trail[i];
          p.x += (prevX - p.x) * 0.42;
          p.y += (prevY - p.y) * 0.42;
          prevX = p.x;
          prevY = p.y;
        }

        // Subtle white/black plasma aura when moving (via mix-blend-mode: difference)
        if (speedEnergy > 0.03) {
          for (let i = TRAIL_LEN - 1; i >= 0; i--) {
            const p = trail[i];
            const k = 1 - i / TRAIL_LEN;
            const r = radius * (0.45 + 0.75 * k) * (0.7 + 0.45 * speedEnergy);
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 1.45);
            grad.addColorStop(0, `rgba(255, 255, 255, ${0.26 * k * speedEnergy})`);
            grad.addColorStop(0.55, `rgba(255, 255, 255, ${0.1 * k * speedEnergy})`);
            grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r * 1.45, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Core crisp cursor disc
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(curX, curY, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('ink-cur');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', resize);
    };
  }, [motionOff]);

  return <canvas ref={canvasRef} className="ink-cursor" aria-hidden="true" />;
};

/* --------------------------------------------------------------------------
   Preloader: SVG Metaball Goo Ink Drop + Tabular Counter (000 -> 100)
   -------------------------------------------------------------------------- */
export const Preloader: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [pct, setPct] = useState(0);
  const [out, setOut] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 1450;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      // Ease out cubic for crisp counter ramp
      const eased = 1 - Math.pow(1 - t, 2.4);
      const val = Math.max(0, Math.min(100, Math.round(eased * 100)));
      setPct(val);

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setOut(true);
          onDone();
          setTimeout(() => setHidden(true), 850);
        }, 160);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  if (hidden) return null;

  const p = Math.max(0, Math.min(1, pct / 100));
  const padded = String(pct).padStart(3, '0');

  return (
    <div className={`loader ${out ? 'out' : ''}`} aria-hidden={out}>
      <div className="loader-top">
        <img
          src={assetUrl('/images/saloni-signature.png')}
          alt="Saloni"
          className="brand-sig brand-sig-dark"
        />
        <span className="loader-note">AI ENGINEERING PORTFOLIO</span>
      </div>

      <div className="loader-center">
        <div className="loader-sig-stage">
          <div
            className="loader-sig-halo"
            style={{ transform: `scale(${0.75 + p * 0.35})`, opacity: 0.08 + p * 0.08 }}
            aria-hidden="true"
          />
          <div className="loader-sig-box">
            <img
              src={assetUrl('/images/saloni-signature.png')}
              alt="Saloni"
              className="loader-sig-ghost"
              aria-hidden="true"
            />
            <img
              src={assetUrl('/images/saloni-signature.png')}
              alt="Saloni"
              className="loader-sig-ink"
              style={{ clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}
            />
          </div>
          <div className="loader-sig-rule" aria-hidden="true">
            <div
              className="loader-sig-rule-fill"
              style={{ transform: `scaleX(${p})` }}
            />
          </div>
          <div className="loader-sig-sub">SALONI GOYAL · AI &amp; CLOUD ARCHITECT</div>
        </div>
      </div>

      <div className="loader-foot">
        <div className="loader-num">{padded}</div>
        <div className="loader-note">LOADING SYSTEMS</div>
      </div>
    </div>
  );
};
