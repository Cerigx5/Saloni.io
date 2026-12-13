import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ACCOMPLISHMENTS,
  EXPERIENCE,
  PROJECTS,
  SITE,
  SKILL_PILLARS,
  WORK_FILTERS,
  assetUrl,
} from '../data/portfolio';
import { PillButton, RollText } from './Common';
import { AURORA_SPECIALISTS, AuroraWaveCanvas } from './AuroraWaveCanvas';
import { MELLOW_MOOD_PRESETS, MellowMoodCanvas } from './MellowMoodCanvas';
import { CARDIO_MODE_PRESETS, CardioTelemetryCanvas } from './CardioTelemetryCanvas';
import { FluidInkCanvas } from './FluidInkCanvas';
import { WorkWebGLStage } from './WorkWebGLStage';

/* --------------------------------------------------------------------------
   1. Hero Pool (#top)
   -------------------------------------------------------------------------- */
export const HeroPool: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const [roleIdx, setRoleIdx] = useState(0);
  const [morphing, setMorphing] = useState(false);
  const [hintGone, setHintGone] = useState(false);

  useEffect(() => {
    if (motionOff) return;
    const interval = setInterval(() => {
      setMorphing(true);
      setTimeout(() => {
        setRoleIdx((prev) => (prev + 1) % SITE.heroRoles.length);
        setMorphing(false);
      }, 320);
    }, 4200);
    return () => clearInterval(interval);
  }, [motionOff]);

  const [line1, line2] = SITE.heroRoles[roleIdx];

  const handleScrollDown = () => {
    const el = document.getElementById('intro');
    if (el) {
      const lenis = (window as unknown as { __lenis?: { scrollTo: (el: HTMLElement, opts?: object) => void } }).__lenis;
      if (lenis) lenis.scrollTo(el, { duration: 1.1 });
      else el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="top" className="pool">
      <FluidInkCanvas
        id="inkTop"
        motionOff={motionOff}
        seedPattern="hero"
        onFirstInteract={() => setHintGone(true)}
      />

      <div className="over">
        <h1 className="hero-role" aria-label={`${line1} ${line2}`}>
          <span className="ln">
            <span className={`hero-glyph ${morphing ? 'morphing' : ''}`}>{line1}</span>
          </span>
          <span className="ln">
            <span className={`hero-glyph ${morphing ? 'morphing' : ''}`}>{line2}</span>
          </span>
        </h1>
      </div>

      <div className="pool-foot">
        <div className="pool-meta-left">
          <div>{SITE.heroMetaLeftTop}</div>
          <div>{SITE.heroMetaLeftBottom}</div>
        </div>

        <div className={`hint ${hintGone ? 'gone' : ''}`}>
          Move to stir the ink. Click to drop more.
        </div>

        <button type="button" className="scroll-cue" onClick={handleScrollDown}>
          <span>SCROLL</span>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path
              d="M7 2v10M7 12l-4-4M7 12l4-4"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </section>
  );
};

/* --------------------------------------------------------------------------
   2. Introduction Sticky Statement (#intro)
   -------------------------------------------------------------------------- */
export const IntroStatement: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const words = useMemo(() => SITE.introStatement.split(' '), []);

  useEffect(() => {
    if (motionOff) {
      setProgress(1);
      return;
    }
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const passed = Math.min(total, Math.max(0, -rect.top));
      setProgress(passed / total);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [motionOff]);

  return (
    <section id="intro" ref={sectionRef} className="intro">
      <div className="intro-pin">
        <p className="statement">
          {words.map((word, idx) => {
            const threshold = idx / Math.max(1, words.length - 1);
            const lit = motionOff || progress >= threshold * 0.9;
            return (
              <React.Fragment key={`${word}-${idx}`}>
                <span className="w" style={{ opacity: lit ? 1 : 0.14 }}>
                  {word}
                </span>
                {idx < words.length - 1 ? ' ' : ''}
              </React.Fragment>
            );
          })}
        </p>
        <div className="progress" aria-hidden="true">
          <div className="progress-fill" style={{ ['--p' as string]: progress }} />
        </div>
      </div>
    </section>
  );
};

/* --------------------------------------------------------------------------
   3. Selected Work (#work) — Desktop Sticky WebGL + Mobile/Static Filter List
   -------------------------------------------------------------------------- */
const GLYPH_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/{}*';

function useDecodedTitle(target: string, active: boolean) {
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);

  useEffect(() => {
    if (!active || prevRef.current === target) {
      setDisplay(target);
      prevRef.current = target;
      return;
    }
    prevRef.current = target;
    let frame = 0;
    const totalFrames = 14;
    const id = setInterval(() => {
      frame++;
      const ratio = frame / totalFrames;
      const resolvedCount = Math.floor(ratio * target.length);
      const nextStr = target
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < resolvedCount) return ch;
          return GLYPH_POOL[Math.floor(Math.random() * GLYPH_POOL.length)];
        })
        .join('');
      setDisplay(nextStr);
      if (frame >= totalFrames) {
        clearInterval(id);
        setDisplay(target);
      }
    }, 28);
    return () => clearInterval(id);
  }, [target, active]);

  return display;
}

export const SelectedWork: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 760 : true
  );
  const [filter, setFilter] = useState('ALL');
  const [auroraSpecId, setAuroraSpecId] = useState('allrounder');
  const [mellowMoodId, setMellowMoodId] = useState('romantic');
  const [cardioModeId, setCardioModeId] = useState('normal');
  const trackRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);

  const [stageState, setStageState] = useState({
    activeIdx: 0,
    nextIdx: 0,
    mix: 0,
    tabFills: PROJECTS.map((_, i) => (i === 0 ? 0.2 : 0)) as number[],
  });

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth > 760);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const useWebGL = isDesktop && !motionOff;

  useEffect(() => {
    if (!useWebGL) return;

    const onScroll = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.min(0.9999, Math.max(0, -rect.top / total));

      const count = PROJECTS.length;
      const seg = p * count;
      const idx = Math.min(count - 1, Math.floor(seg));
      const local = seg - idx;

      // Transition dissolve occurs during last 32% of each segment
      const transitionStart = 0.68;
      let mix = 0;
      let nextIdx = idx;
      if (idx < count - 1 && local > transitionStart) {
        mix = (local - transitionStart) / (1 - transitionStart);
        nextIdx = idx + 1;
      }

      const tabFills = PROJECTS.map((_, i) => {
        if (i < idx) return 1;
        if (i === idx) return Math.min(1, local / transitionStart);
        return 0;
      });

      setStageState({
        activeIdx: idx,
        nextIdx,
        mix,
        tabFills,
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [useWebGL]);

  const jumpToProject = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const total = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetTop = el.getBoundingClientRect().top + window.scrollY + (idx / PROJECTS.length) * total + 12;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, opts?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(targetTop, { duration: 1.0 });
    else window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const currentProject = PROJECTS[stageState.activeIdx] || PROJECTS[0];
  const decodedTitle = useDecodedTitle(currentProject.title, useWebGL);
  const projectHref = currentProject.isPlayground
    ? '/playground'
    : `/work/${currentProject.slug}`;

  const filteredProjects = useMemo(() => {
    if (filter === 'ALL') return PROJECTS;
    return PROJECTS.filter((p) => p.categories.includes(filter));
  }, [filter]);

  const stageWeight = (idx: number) => {
    if (!useWebGL) return 0;
    if (stageState.activeIdx === idx) return Math.max(0, 1 - stageState.mix);
    if (stageState.mix > 0 && stageState.nextIdx === idx) return stageState.mix;
    return 0;
  };

  const auroraWeight = stageWeight(0);
  const mellowWeight = stageWeight(1);
  const cardioWeight = stageWeight(2);
  const transitionBurst = useWebGL && stageState.mix > 0.02 && stageState.mix < 0.98
    ? Math.sin(stageState.mix * Math.PI) * 0.62
    : 0;

  return (
    <section id="work" className={`work work-dark ${useWebGL ? 'gl' : ''}`}>
      {useWebGL ? (
        <div ref={trackRef} className="work-gl-track">
          <div className="w-stage shader-active">
            {auroraWeight > 0.01 && (
              <div
                className="w-aurora-stage-bg"
                style={{ opacity: Math.pow(auroraWeight, 1.15) }}
                aria-hidden="true"
              >
                <AuroraWaveCanvas
                  ambient
                  solarEmerge
                  signatureCycle
                  specialistId={auroraSpecId}
                />
              </div>
            )}
            {mellowWeight > 0.01 && (
              <div
                className="w-aurora-stage-bg"
                style={{ opacity: Math.pow(mellowWeight, 1.15) }}
                aria-hidden="true"
              >
                <MellowMoodCanvas
                  ambient
                  signatureCycle
                  moodId={mellowMoodId}
                />
              </div>
            )}
            {cardioWeight > 0.01 && (
              <div
                className="w-aurora-stage-bg"
                style={{ opacity: Math.pow(cardioWeight, 1.15) }}
                aria-hidden="true"
              >
                <CardioTelemetryCanvas
                  ambient
                  signatureCycle
                  modeId={cardioModeId}
                />
              </div>
            )}
            <div
              ref={frameRef}
              className="w-frame-bg"
              style={{ opacity: transitionBurst }}
              aria-hidden="true"
            />
            <div
              className="w-gl-transition-veil"
              style={{ opacity: transitionBurst }}
              aria-hidden="true"
            >
              <WorkWebGLStage
                projects={PROJECTS}
                activeIndex={stageState.activeIdx}
                nextIndex={stageState.nextIdx}
                transitionProgress={stageState.mix}
                frameRef={frameRef}
              />
            </div>

            <div className="w-head">
              <span className="label">SELECTED WORK</span>
              <span className="w-count">
                {currentProject.num} / 0{PROJECTS.length}
              </span>
            </div>

            <div className="w-body">
              <div className="w-copy">
                <h2 className="w-title">{decodedTitle}</h2>

                <div className="w-meta">
                  <span>{currentProject.role}</span>
                  {currentProject.status && (
                    <span className="w-dot-live">• {currentProject.status}</span>
                  )}
                </div>

                <p className="w-desc">
                  {currentProject.summaryBefore}
                  <strong>{currentProject.summaryHighlight}</strong>
                </p>

                <div className="w-cta-row">
                  <Link to={projectHref} className="w-cta">
                    <span>{currentProject.ctaLabel}</span>
                    <span className="arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                  {currentProject.githubUrl && (
                    <a
                      href={currentProject.githubUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="w-cta w-cta-ghost"
                    >
                      <span>GITHUB</span>
                      <span className="arrow" aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  )}
                </div>

                {currentProject.id === 'aurora' && (
                  <div className="w-aurora-bar">
                    <span className="w-aurora-hint">
                      EXPERT SPECTRUM · CLICK TO FLASH &amp; MORPH AURORA
                    </span>
                    <div className="w-aurora-pills" role="group" aria-label="Aurora specialist spectrum">
                      {AURORA_SPECIALISTS.map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          className={`aurora-spec-pill ${auroraSpecId === sp.id ? 'active' : ''}`}
                          onClick={() => setAuroraSpecId(sp.id)}
                          title={`${sp.name} — ${sp.title}`}
                        >
                          {sp.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {currentProject.id === 'mellow' && (
                  <div className="w-aurora-bar">
                    <span className="w-aurora-hint">
                      MOOD HARMONICS · CLICK TO MODULATE ENERGY × TONE
                    </span>
                    <div className="w-aurora-pills" role="group" aria-label="Mellow mood resonance presets">
                      {MELLOW_MOOD_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          className={`aurora-spec-pill ${mellowMoodId === preset.id ? 'active' : ''}`}
                          onClick={() => setMellowMoodId(preset.id)}
                          title={`${preset.name} — ${preset.subtitle}`}
                        >
                          {preset.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {currentProject.id === 'cardiometrics' && (
                  <div className="w-aurora-bar">
                    <span className="w-aurora-hint">
                      12-LEAD ECG TELEMETRY · CLICK TO INSPECT MORPHOLOGY
                    </span>
                    <div className="w-aurora-pills" role="group" aria-label="CardioMetrics clinical rhythm modes">
                      {CARDIO_MODE_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          className={`aurora-spec-pill ${cardioModeId === preset.id ? 'active' : ''}`}
                          onClick={() => setCardioModeId(preset.id)}
                          title={`${preset.name} — ${preset.subtitle}`}
                        >
                          {preset.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="w-index" role="tablist" aria-label="Selected projects">
              {PROJECTS.map((proj, idx) => (
                <button
                  key={proj.id}
                  type="button"
                  role="tab"
                  aria-selected={stageState.activeIdx === idx}
                  className={`w-tab ${stageState.activeIdx === idx ? 'active' : ''}`}
                  style={{ ['--f' as string]: stageState.tabFills[idx] ?? 0 }}
                  onClick={() => jumpToProject(idx)}
                >
                  <span className="w-tab-num">{proj.num}</span>
                  <span>{proj.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="w-list">
          <div className="w-list-head">
            <span className="label">SELECTED WORK</span>
            <p className="w-list-lead">
              Applied AI engineering spanning Aurora multimodal agents, Mellow hybrid RAG music
              discovery, and CardioMetrics zero-hallucination clinical diagnostics.
            </p>
          </div>

          <div className="w-filters">
            {WORK_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-pill ${filter === f.id ? 'active' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                <span>{f.label}</span>
                <span>{f.count}</span>
              </button>
            ))}
          </div>

          <div className="w-cards">
            {filteredProjects.map((proj) => {
              const targetUrl = proj.isPlayground ? '/playground' : `/work/${proj.slug}`;
              return (
                <article key={proj.id} className="w-card">
                  <div className="w-copy">
                    <div className="w-meta">
                      <span>{proj.num}</span>
                      <span>{proj.role}</span>
                      {proj.status && <span className="w-dot-live">• {proj.status}</span>}
                    </div>
                    <h2 className="w-title">{proj.title}</h2>
                    <p className="w-desc">
                      {proj.summaryBefore}
                      <strong>{proj.summaryHighlight}</strong>
                    </p>
                    <div className="w-cta-row">
                      <Link to={targetUrl} className="w-cta">
                        <span>{proj.ctaLabel}</span>
                        <span className="arrow" aria-hidden="true">
                          →
                        </span>
                      </Link>
                      {proj.githubUrl && (
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="w-cta w-cta-ghost"
                        >
                          <span>GITHUB</span>
                          <span className="arrow" aria-hidden="true">
                            ↗
                          </span>
                        </a>
                      )}
                    </div>
                  </div>

                  <Link to={targetUrl} className="w-card-img-wrap">
                    {proj.id === 'aurora' && !motionOff ? (
                      <AuroraWaveCanvas specialistId={auroraSpecId} />
                    ) : proj.id === 'mellow' && !motionOff ? (
                      <MellowMoodCanvas moodId={mellowMoodId} />
                    ) : proj.id === 'cardiometrics' && !motionOff ? (
                      <CardioTelemetryCanvas modeId={cardioModeId} />
                    ) : (
                      <img
                        src={proj.image}
                        alt={`${proj.title} preview`}
                        loading="lazy"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    )}
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};

/* --------------------------------------------------------------------------
   4. Skills Marquee Band (.band)
   -------------------------------------------------------------------------- */
export const MarqueeBand: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const groupRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (motionOff) return;
    let offset = 0;
    let lastScroll = window.scrollY;
    let boost = 0;
    let raf = 0;

    const tick = () => {
      const sy = window.scrollY;
      const delta = Math.abs(sy - lastScroll);
      lastScroll = sy;
      boost = Math.min(18, boost * 0.92 + delta * 0.12);

      const groupW = groupRef.current?.offsetWidth || 1200;
      offset = (offset + 0.85 + boost) % groupW;

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${-offset}px, 0, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [motionOff]);

  const renderGroup = (ref?: React.Ref<HTMLDivElement>) => (
    <div ref={ref} className="band-group">
      {SITE.marqueeItems.map((item) => (
        <React.Fragment key={item}>
          <span>{item}</span>
          <span className="band-dot" aria-hidden="true" />
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="band" aria-label="Core capabilities">
      <div ref={trackRef} className="band-track">
        {renderGroup(groupRef)}
        {renderGroup()}
        {renderGroup()}
      </div>
    </div>
  );
};

/* --------------------------------------------------------------------------
   5. About Section (#about) — Kinetic Paper & Ink Stage + Bio
   -------------------------------------------------------------------------- */
function useInViewOnce(ref: React.RefObject<HTMLElement | null>, motionOff: boolean, threshold = 0.16) {
  const [visible, setVisible] = useState(motionOff);

  useEffect(() => {
    if (motionOff) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setVisible(true);
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, motionOff, threshold]);

  return visible;
}

export const AboutSection: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [shift, setShift] = useState(0);
  const inView = useInViewOnce(stageRef, motionOff, 0.2);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    if (motionOff) {
      setShift(0);
      return;
    }

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height * 0.5;
      const vh = window.innerHeight;
      const norm = Math.max(-1, Math.min(1, (vh * 0.5 - center) / vh));
      setShift(norm);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [motionOff]);

  const renderRollLine = (text: string, offset = 0) => (
    <span className="ab-roll-chars">
      {Array.from(text).map((ch, i) => (
        <span key={`${ch}-${i}`} className="ch" style={{ ['--i' as string]: offset + i }}>
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  );

  return (
    <section id="about" className="about">
      <span className="label">ABOUT</span>

      <div
        ref={stageRef}
        className={`ab-stage ${inView ? 'revealed' : ''}`}
        style={{ ['--s' as string]: shift }}
      >
        <FluidInkCanvas
          id="inkAbout"
          motionOff={motionOff}
          seedPattern="about"
          seamlessEdges
        />

        <div className="ab-hello-wrap" aria-label="Hi, I am Saloni Goyal.">
          <div className="ab-line ab-line-top">
            <span className="ab-line-mask">{renderRollLine('HI, I AM', 0)}</span>
          </div>

          <div className="ab-line ab-line-bottom">
            <span className="ab-line-mask">{renderRollLine('SALONI GOYAL.', 6)}</span>
          </div>
        </div>

        <span className="ab-caption ab-stage-cap">STIR THE INK. WATCH IT FLOW.</span>
      </div>

      <div className="ab-copy">
        <p className="ab-lead">{SITE.aboutLead}</p>
      </div>
    </section>
  );
};

/* --------------------------------------------------------------------------
   5b. Skills & Capabilities (#skills)
   -------------------------------------------------------------------------- */
export const SkillsSection: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const blockRef = useRef<HTMLElement | null>(null);
  const inView = useInViewOnce(blockRef, motionOff, 0.14);

  return (
    <section
      id="skills"
      ref={blockRef}
      className={`sec-band ab-block ab-skills-block ${inView ? 'in-view' : ''}`}
    >
      <div className="sec-rule" aria-hidden="true" />
      <div className="ab-block-head">
        <span className="label">SKILLS &amp; CAPABILITIES</span>
        <span className="ab-block-meta">03 CORE PILLARS</span>
      </div>
      <div className="ab-skills-grid">
        {SKILL_PILLARS.map((sk, idx) => (
          <div
            key={sk.num}
            className="ab-skill-col"
            style={{ ['--d' as string]: idx }}
          >
            <div className="ab-skill-top">
              <span className="ab-skill-num" aria-hidden="true">
                {sk.num}
              </span>
              <span className="ab-skill-arrow" aria-hidden="true">
                ↗
              </span>
            </div>
            <h3 className="ab-skill-title">{sk.title}</h3>
            <p className="ab-skill-desc">{sk.detail}</p>
            <div className="ab-skill-bar" aria-hidden="true" />
          </div>
        ))}
      </div>
    </section>
  );
};

/* --------------------------------------------------------------------------
   5c. Experience (#experience)
   -------------------------------------------------------------------------- */
export const ExperienceSection: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const blockRef = useRef<HTMLElement | null>(null);
  const inView = useInViewOnce(blockRef, motionOff, 0.14);
  const [expProgress, setExpProgress] = useState(motionOff ? 1 : 0);

  useEffect(() => {
    if (motionOff) {
      setExpProgress(1);
      return;
    }
    const onScroll = () => {
      if (!blockRef.current) return;
      const er = blockRef.current.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const ep = Math.max(0, Math.min(1, (vh * 0.75 - er.top) / Math.max(1, er.height)));
      setExpProgress(ep);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [motionOff]);

  return (
    <section
      id="experience"
      ref={blockRef}
      className={`sec-band ab-block ab-exp-block ${inView ? 'in-view' : ''}`}
      style={{ ['--exp-p' as string]: expProgress }}
    >
      <div className="sec-rule" aria-hidden="true" />
      <div className="ab-block-head">
        <span className="label">EXPERIENCE · ~2 YEARS AI &amp; CLOUD</span>
        <span className="ab-block-meta">02 ROLES · ENTERPRISE &amp; ANALYTICS</span>
      </div>
      <div className="ab-table ab-exp-timeline">
        <div className="ab-exp-spine" aria-hidden="true">
          <div className="ab-exp-spine-fill" />
        </div>
        {EXPERIENCE.map((exp, idx) => (
          <article
            key={exp.num}
            className="ab-exp-row"
            style={{ ['--d' as string]: idx }}
          >
            <div className="ab-exp-left">
              <span className="ab-row-num ab-node-dot">{exp.num}</span>
              <div>
                <div className="ab-exp-dur">{exp.duration}</div>
                <h3 className="ab-exp-co">{exp.company}</h3>
                <div className="ab-exp-role">{exp.role}</div>
              </div>
            </div>
            <div className="ab-exp-right">
              <div className="ab-exp-sub">{exp.subtitle}</div>
              <p className="ab-exp-desc">{exp.description}</p>
              <div className="ab-tag-row">
                {exp.tags.map((t) => (
                  <span key={t} className="ab-mini-tag">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

/* --------------------------------------------------------------------------
   5d. Accomplishments & Credentials (#accomplishments)
   -------------------------------------------------------------------------- */
export const AccomplishmentsSection: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const blockRef = useRef<HTMLElement | null>(null);
  const inView = useInViewOnce(blockRef, motionOff, 0.14);

  return (
    <section
      id="accomplishments"
      ref={blockRef}
      className={`sec-band ab-block ab-cred-block ${inView ? 'in-view' : ''}`}
    >
      <div className="sec-rule" aria-hidden="true" />
      <div className="ab-block-head">
        <span className="label">ACCOMPLISHMENTS &amp; CREDENTIALS</span>
        <span className="ab-block-meta">VERIFIED BADGES &amp; BENCHMARKS</span>
      </div>
      <p className="ab-cred-lead">
        Verified cloud &amp; AI certifications alongside algorithmic benchmarks.
      </p>
      <div className="ab-table">
        {ACCOMPLISHMENTS.map((acc, idx) => (
          <div
            key={acc.num}
            className="ab-cred-row"
            style={{ ['--d' as string]: idx }}
          >
            <span className="ab-row-num">{acc.num}</span>
            <span className="ab-cred-issuer">{acc.issuer}</span>
            <div className="ab-cred-main">
              <a
                href={acc.url}
                target="_blank"
                rel="noreferrer noopener"
                className="ab-cred-title"
              >
                {acc.title}
              </a>
              <p className="ab-cred-detail">{acc.detail}</p>
            </div>
            <PillButton label={acc.cta} suffix="↗" href={acc.url} external />
          </div>
        ))}
      </div>
    </section>
  );
};

/* --------------------------------------------------------------------------
   6. Footer Pool (#contact)
   -------------------------------------------------------------------------- */
export const FooterPool: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    }
  };

  const scrollToTop = () => {
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, opts?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(0, { duration: 1.2 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderAnimatedLine = (text: string, offset = 0) => (
    <span className="ft-line">
      {Array.from(text).map((ch, i) => (
        <span key={`${ch}-${i}`} className="ch" style={{ ['--i' as string]: offset + i }}>
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  );

  return (
    <footer id="contact" className="pool foot-pool">
      <FluidInkCanvas id="inkFoot" motionOff={motionOff} seedPattern="footer" />

      <div className="foot-top">
        <img src={assetUrl('/images/saloni-signature.png')} alt="Saloni" className="brand-sig" />

        <button type="button" className="back-top" onClick={scrollToTop}>
          <RollText text="BACK TO TOP ↑" />
        </button>
      </div>

      <div className="foot-hero">
        <a href={`mailto:${SITE.email}`} className="ft-wrap" aria-label="Let's connect">
          {renderAnimatedLine('LET’S', 0)}
          {renderAnimatedLine('CONNECT!', 5)}
        </a>

        <div className="reach-wrap">
          <div className="reach">
            <div className="reach-row">
              <span className="reach-k">EMAIL</span>
              <a href={`mailto:${SITE.email}`} className="reach-v">
                {SITE.email}
              </a>
              <PillButton label={copied ? 'COPIED' : 'COPY'} onClick={handleCopy} />
            </div>

            <div className="reach-row">
              <span className="reach-k">LINKEDIN</span>
              <a
                href={SITE.linkedinUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="reach-v"
              >
                {SITE.linkedinLabel}
              </a>
              <PillButton label="OPEN" suffix="↗" href={SITE.linkedinUrl} external />
            </div>

            <div className="reach-row">
              <span className="reach-k">GITHUB</span>
              <a
                href={SITE.githubUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="reach-v"
              >
                {SITE.githubLabel}
              </a>
              <PillButton label="OPEN" suffix="↗" href={SITE.githubUrl} external />
            </div>

            <div className="reach-row">
              <span className="reach-k">LEETCODE</span>
              <a
                href={SITE.leetcodeUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="reach-v"
              >
                {SITE.leetcodeLabel}
              </a>
              <PillButton label="OPEN" suffix="↗" href={SITE.leetcodeUrl} external />
            </div>

            <div id="copyStatus" className="copy-status" role="status" aria-live="polite">
              {copied ? 'Copied to your clipboard.' : ''}
            </div>
          </div>
        </div>
      </div>

      <div className="pool-foot">
        <div className="pool-meta-left">{SITE.location}</div>
        <div className="hint">One more stir before you go?</div>
        <div className="scroll-cue">© {SITE.year}</div>
      </div>
    </footer>
  );
};
