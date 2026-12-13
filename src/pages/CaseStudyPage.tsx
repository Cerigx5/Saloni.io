import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Lock, Volume2 } from 'lucide-react';
import { PROJECTS } from '../data/portfolio';
import { AURORA_SPECIALISTS, AuroraWaveCanvas } from '../components/AuroraWaveCanvas';
import { MELLOW_MOOD_PRESETS, MellowMoodCanvas } from '../components/MellowMoodCanvas';
import { CARDIO_MODE_PRESETS, CardioTelemetryCanvas } from '../components/CardioTelemetryCanvas';
import { PillButton } from '../components/Common';
import { FooterPool } from '../components/Sections';

const AURORA_LOOP_PHASES = [
  { num: '01', name: 'PERCEIVE', note: 'Text · Camera · Doc' },
  { num: '02', name: 'SHORTCUT', note: 'Deterministic fast-path' },
  { num: '03', name: 'ROUTE', note: '7 experts + hysteresis' },
  { num: '04', name: 'RETRIEVE', note: '14 bounded tools' },
  { num: '05', name: 'COMPOSE', note: 'Grounded context' },
  { num: '06', name: 'ACT', note: 'Streaming + critic' },
  { num: '07', name: 'LEARN', note: 'Memory & rules' },
];

interface GroundedBiomarker {
  id: string;
  label: string;
  valueText: string;
  status: 'normal' | 'attention';
  fillPct: number;
  normalStart: number;
  normalEnd: number;
  spanText: string;
}

const CARDIO_BIOMARKERS: GroundedBiomarker[] = [
  {
    id: 'lvef',
    label: 'Left Ventricular EF',
    valueText: '32% · Reduced',
    status: 'attention',
    fillPct: 32,
    normalStart: 50,
    normalEnd: 75,
    spanText: 'LVEF 0.32 (32%)',
  },
  {
    id: 'troponin',
    label: 'Troponin I (Normalized)',
    valueText: '0.01 ng/mL · Normal',
    status: 'normal',
    fillPct: 14,
    normalStart: 0,
    normalEnd: 35,
    spanText: 'Troponin I: 10 ng/L',
  },
  {
    id: 'bnp',
    label: 'BNP Biomarker',
    valueText: '640 pg/mL · Elevated',
    status: 'attention',
    fillPct: 72,
    normalStart: 0,
    normalEnd: 28,
    spanText: 'BNP: 640 pg/mL',
  },
];

export const CaseStudyPage: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const { slug } = useParams<{ slug: string }>();

  // Aurora state
  const [activeSpec, setActiveSpec] = useState('allrounder');
  const [auroraPulse, setAuroraPulse] = useState(0);

  // Mellow state
  const [activeMood, setActiveMood] = useState('romantic');
  const [mellowEnergy, setMellowEnergy] = useState(34);
  const [mellowTone, setMellowTone] = useState(58);
  const [mellowPulse, setMellowPulse] = useState(0);
  const padRef = useRef<HTMLDivElement | null>(null);
  const draggingPadRef = useRef(false);

  // CardioMetrics state
  const [cardioView, setCardioView] = useState<'clinician' | 'senior'>('clinician');
  const [activeCardioMode, setActiveCardioMode] = useState('normal');
  const [activeBiomarkerId, setActiveBiomarkerId] = useState('lvef');
  const [readingAloud, setReadingAloud] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const selectMoodPreset = (presetId: string) => {
    setActiveMood(presetId);
    const found = MELLOW_MOOD_PRESETS.find((m) => m.id === presetId);
    if (found) {
      setMellowEnergy(Math.round(found.energy * 100));
      setMellowTone(Math.round(found.tone * 100));
    }
    setMellowPulse((p) => p + 1);
  };

  const updateFromPad = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    const y = Math.min(1, Math.max(0, 1 - (clientY - rect.top) / Math.max(1, rect.height)));
    setMellowEnergy(Math.round(5 + x * 90));
    setMellowTone(Math.round(5 + y * 90));
  };

  const caseStudies = PROJECTS.filter((p) => !p.isPlayground);
  const currentIndex = Math.max(
    0,
    caseStudies.findIndex((p) => p.slug === slug)
  );
  const project = caseStudies[currentIndex] || caseStudies[0];
  const nextProject = PROJECTS[(PROJECTS.findIndex((p) => p.slug === project.slug) + 1) % PROJECTS.length];
  const nextHref = nextProject.isPlayground ? '/playground' : `/work/${nextProject.slug}`;

  const activeSpecObj = AURORA_SPECIALISTS.find((s) => s.id === activeSpec);
  const activeMoodObj = MELLOW_MOOD_PRESETS.find((m) => m.id === activeMood);
  const activeBiomarker = CARDIO_BIOMARKERS.find((b) => b.id === activeBiomarkerId) || CARDIO_BIOMARKERS[0];

  return (
    <main className="cs-page cs-dark">
      {/* Only Aurora carries its signature ambient background wave */}
      {project.id === 'aurora' && !motionOff && (
        <div className="cs-aurora-bg" aria-hidden="true">
          <AuroraWaveCanvas
            ambient
            solarEmerge
            signatureCycle
            specialistId={activeSpec}
            energyBoost={auroraPulse}
          />
        </div>
      )}

      <div className="cs-container">
        <section className="cs-hero">
          <div className="cs-hero-actions">
            <PillButton label="← ALL PROJECTS" to="/" />
            {project.githubUrl && (
              <PillButton label="GITHUB REPO" suffix="↗" href={project.githubUrl} external />
            )}
          </div>

          <h1 className="cs-title">{project.title}</h1>

          <p className="cs-lead">
            {project.summaryBefore}
            <strong>{project.summaryHighlight}</strong>
          </p>

          <div className="cs-meta-grid">
            <div className="cs-meta-cell">
              <div className="cs-meta-k">ROLE</div>
              <div className="cs-meta-v">{project.role}</div>
            </div>
            <div className="cs-meta-cell">
              <div className="cs-meta-k">CONTEXT</div>
              <div className="cs-meta-v">{project.company}</div>
            </div>
            <div className="cs-meta-cell">
              <div className="cs-meta-k">YEAR</div>
              <div className="cs-meta-v">{project.year}</div>
            </div>
            <div className="cs-meta-cell">
              <div className="cs-meta-k">FOCUS</div>
              <div className="cs-meta-v">{project.services.join(' · ')}</div>
            </div>
          </div>

          <div className="cs-notes">
            {project.liveNote && <span className="w-dot-live">{project.liveNote}</span>}
            {project.privacyNote && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Lock size={13} />
                <span>{project.privacyNote}</span>
              </span>
            )}
          </div>

          {/* ----------------------------------------------------------------
              01 / AURORA — Signature WebGL Lorentzian Stage
             ---------------------------------------------------------------- */}
          {project.id === 'aurora' && !motionOff ? (
            <div className="cs-aurora-wrap">
              <div className="cs-hero-img cs-aurora-stage">
                <AuroraWaveCanvas solarEmerge specialistId={activeSpec} energyBoost={auroraPulse} />
                <div className="cs-aurora-hud">
                  <span className="cs-aurora-tag">
                    LIVE WEBGL LORENTZIAN WAVE · {activeSpecObj?.name.toUpperCase()} ({activeSpecObj?.title.toUpperCase()})
                  </span>
                  <button
                    type="button"
                    className="aurora-spec-pill active"
                    onClick={() => {
                      setAuroraPulse(1);
                      setTimeout(() => setAuroraPulse(0), 1300);
                    }}
                  >
                    FLEX SIGNAL PULSE
                  </button>
                </div>
              </div>

              <div className="cs-aurora-controls">
                <span className="label">SPECIALIST HANDOVER</span>
                <div className="w-aurora-pills" role="group" aria-label="Aurora specialist spectrum">
                  {AURORA_SPECIALISTS.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      className={`aurora-spec-pill ${activeSpec === sp.id ? 'active' : ''}`}
                      onClick={() => setActiveSpec(sp.id)}
                    >
                      <span>{sp.name}</span>
                      <span className="aurora-spec-sub">{sp.title}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="cs-loop-strip" aria-label="Aurora 7-phase agent loop">
                {AURORA_LOOP_PHASES.map((ph) => (
                  <div key={ph.num} className="cs-loop-cell">
                    <span className="cs-loop-num">{ph.num}</span>
                    <span className="cs-loop-name">{ph.name}</span>
                    <span className="cs-loop-note">{ph.note}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : project.id === 'mellow' && !motionOff ? (
            /* ----------------------------------------------------------------
               02 / MELLOW — Clean Studio Vinyl & Interactive 2D Mood Pad
               ---------------------------------------------------------------- */
            <div className="cs-studio-card">
              <div className="cs-studio-head">
                <span className="label">INTERACTIVE MOOD STUDIO</span>
                <div className="w-dial-tabs" role="group" aria-label="Mellow mood presets">
                  {MELLOW_MOOD_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={`w-dial-tab ${activeMood === preset.id ? 'active' : ''}`}
                      onClick={() => selectMoodPreset(preset.id)}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="cs-mellow-grid">
                {/* Left: Clean Vinyl Acoustic Disc */}
                <div className="cs-mellow-vinyl-pane">
                  <div className="cs-vinyl-frame">
                    <MellowMoodCanvas
                      moodId={activeMood}
                      energyOverride={mellowEnergy / 100}
                      toneOverride={mellowTone / 100}
                      pulseBoost={mellowPulse}
                    />
                    <div className="cs-vinyl-spindle" aria-hidden="true" />
                  </div>
                  <div className="cs-mellow-prompt-box">
                    <span className="cs-mellow-prompt-k">EXAMPLE PROMPT</span>
                    <p className="cs-mellow-prompt-v">{activeMoodObj?.promptSample}</p>
                  </div>
                </div>

                {/* Right: Tactile 2D XY Mood Pad */}
                <div className="cs-mellow-pad-pane">
                  <div className="cs-pad-header">
                    <span>DRAG TO TUNE THE VIBE</span>
                    <span className="cs-pad-coords">
                      ENERGY {mellowEnergy}% · TONE {mellowTone}%
                    </span>
                  </div>

                  <div
                    ref={padRef}
                    className="cs-xy-pad"
                    role="slider"
                    aria-label="2D Energy and Tone tuner pad"
                    aria-valuetext={`Energy ${mellowEnergy}%, Tone ${mellowTone}%`}
                    tabIndex={0}
                    onPointerDown={(e) => {
                      draggingPadRef.current = true;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      window.getSelection()?.removeAllRanges();
                      updateFromPad(e.clientX, e.clientY);
                    }}
                    onPointerMove={(e) => {
                      if (draggingPadRef.current) updateFromPad(e.clientX, e.clientY);
                    }}
                    onPointerUp={(e) => {
                      draggingPadRef.current = false;
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    }}
                  >
                    <span className="cs-xy-axis cs-xy-top">BRIGHT</span>
                    <span className="cs-xy-axis cs-xy-bottom">MOODY</span>
                    <span className="cs-xy-axis cs-xy-left">CALM</span>
                    <span className="cs-xy-axis cs-xy-right">HYPE</span>
                    <div
                      className="cs-xy-crosshair-x"
                      style={{ bottom: `${mellowTone}%` }}
                      aria-hidden="true"
                    />
                    <div
                      className="cs-xy-crosshair-y"
                      style={{ left: `${mellowEnergy}%` }}
                      aria-hidden="true"
                    />
                    <div
                      className="cs-xy-dot"
                      style={{ left: `${mellowEnergy}%`, bottom: `${mellowTone}%` }}
                      aria-hidden="true"
                    />
                  </div>

                  <p className="cs-pad-caption">
                    Moving horizontally shifts tempo and energy; moving vertically shifts emotional brightness.
                  </p>
                </div>
              </div>
            </div>
          ) : project.id === 'cardiometrics' && !motionOff ? (
            /* ----------------------------------------------------------------
               03 / CARDIOMETRICS — Dual-Mode Clinical & Senior Workbench
               ---------------------------------------------------------------- */
            <div className="cs-studio-card">
              <div className="cs-studio-head">
                <span className="label">DUAL-MODE WORKBENCH PREVIEW</span>
                <div className="cs-mode-switch" role="tablist" aria-label="CardioMetrics audience modes">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={cardioView === 'clinician'}
                    className={`cs-mode-btn ${cardioView === 'clinician' ? 'active' : ''}`}
                    onClick={() => {
                      setCardioView('clinician');
                      if (activeCardioMode === 'companion') setActiveCardioMode('normal');
                    }}
                  >
                    Clinician Workbench
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={cardioView === 'senior'}
                    className={`cs-mode-btn ${cardioView === 'senior' ? 'active' : ''}`}
                    onClick={() => {
                      setCardioView('senior');
                      setActiveCardioMode('companion');
                    }}
                  >
                    Senior Companion (70+)
                  </button>
                </div>
              </div>

              {cardioView === 'clinician' ? (
                <div className="cs-cardio-body">
                  {/* Top: Clean ECG Strip */}
                  <div className="cs-ecg-strip">
                    <CardioTelemetryCanvas modeId={activeCardioMode} />
                    <div className="cs-ecg-bar">
                      <span className="cs-ecg-status">
                        {CARDIO_MODE_PRESETS.find((c) => c.id === activeCardioMode)?.subtitle}
                      </span>
                      <div className="w-dial-tabs">
                        {CARDIO_MODE_PRESETS.filter((c) => c.id !== 'companion').map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            className={`w-dial-tab ${activeCardioMode === preset.id ? 'active' : ''}`}
                            onClick={() => setActiveCardioMode(preset.id)}
                          >
                            {preset.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom: Source Evidence Highlight + Biomarker Bars */}
                  <div className="cs-cardio-split">
                    <div className="cs-evidence-doc">
                      <div className="cs-evidence-head">
                        <span>SOURCE REPORT EXCERPT</span>
                        <span>EXACT LINE GROUNDING</span>
                      </div>
                      <p className="cs-evidence-text">
                        ECHOCARDIOGRAM &amp; LABS —{' '}
                        <span className={activeBiomarkerId === 'lvef' ? 'cs-hl' : ''}>
                          LVEF 0.32 (32%)
                        </span>{' '}
                        with mild global hypokinesis.{' '}
                        <span className={activeBiomarkerId === 'troponin' ? 'cs-hl' : ''}>
                          Troponin I: 10 ng/L
                        </span>{' '}
                        (normalized to 0.01 ng/mL).{' '}
                        <span className={activeBiomarkerId === 'bnp' ? 'cs-hl' : ''}>
                          BNP: 640 pg/mL
                        </span>
                        . Patient reports no chest pain or acute distress.
                      </p>
                      <div className="cs-evidence-foot">
                        Selected finding verified at verbatim span: <strong>“{activeBiomarker.spanText}”</strong>
                      </div>
                    </div>

                    <div className="cs-biomarker-list">
                      <div className="cs-evidence-head">
                        <span>CLICK FINDING TO TRACE SOURCE</span>
                        <span>RANGE</span>
                      </div>
                      {CARDIO_BIOMARKERS.map((bio) => (
                        <button
                          key={bio.id}
                          type="button"
                          className={`cs-bio-row ${activeBiomarkerId === bio.id ? 'active' : ''}`}
                          onClick={() => setActiveBiomarkerId(bio.id)}
                        >
                          <div className="cs-bio-top">
                            <span className="cs-bio-name">{bio.label}</span>
                            <span className={`cs-bio-val ${bio.status}`}>{bio.valueText}</span>
                          </div>
                          <div className="cs-bio-track" aria-hidden="true">
                            <div
                              className="cs-bio-normal"
                              style={{
                                left: `${bio.normalStart}%`,
                                width: `${bio.normalEnd - bio.normalStart}%`,
                              }}
                            />
                            <div
                              className={`cs-bio-pin ${bio.status}`}
                              style={{ left: `${bio.fillPct}%` }}
                            />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* Senior Companion (70+) Warm Calm High-Contrast Preview */
                <div className="cs-senior-card">
                  <div className="cs-senior-top">
                    <span className="cs-senior-badge">CALM SUMMARY · HIGH CONTRAST (70+)</span>
                    <button
                      type="button"
                      className={`cs-read-btn ${readingAloud ? 'active' : ''}`}
                      onClick={() => setReadingAloud((v) => !v)}
                    >
                      <Volume2 size={16} />
                      <span>{readingAloud ? 'Reading Aloud…' : 'Read Aloud'}</span>
                    </button>
                  </div>

                  <p className={`cs-senior-lead ${readingAloud ? 'speaking' : ''}`}>
                    Your heart muscle is pumping a little softer than usual (32%), while your
                    Troponin blood test looks completely calm and normal.
                  </p>

                  <div className="cs-senior-cols">
                    <div className="cs-senior-box good">
                      <h4>What Looks Good</h4>
                      <p>Troponin I is 0.01 ng/mL (normal), showing no sign of sudden heart strain.</p>
                    </div>
                    <div className="cs-senior-box ask">
                      <h4>Questions For Your Doctor</h4>
                      <p>“Should we adjust any daily medicines to help my heart pumping strength?”</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="cs-hero-img">
              <img src={project.image} alt={`${project.title} showcase`} />
            </div>
          )}
        </section>

        {project.kpis && (
          <div className="cs-kpis">
            {project.kpis.map((kpi) => (
              <div key={kpi.label} className="cs-kpi">
                <div className="cs-kpi-val">{kpi.value}</div>
                <div className="cs-kpi-lbl">{kpi.label}</div>
              </div>
            ))}
          </div>
        )}

        {project.sections?.map((sec) => (
          <section key={sec.eyebrow} className="cs-section">
            <div>
              <span className="label">{sec.eyebrow}</span>
            </div>
            <div className="cs-sec-body">
              <h2 className="cs-sec-head">{sec.heading}</h2>
              {sec.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {sec.callout && (
                <div className="cs-callout">
                  <h4>{sec.callout.title}</h4>
                  <p>{sec.callout.text}</p>
                </div>
              )}
              {sec.imageCaption && (
                <p
                  style={{
                    fontSize: 12,
                    color: 'var(--muted)',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    marginTop: 18,
                  }}
                >
                  {sec.imageCaption}
                </p>
              )}
            </div>
          </section>
        ))}

        <div className="cs-bottom-nav">
          <PillButton label="← ALL PROJECTS" to="/" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ fontSize: 12, letterSpacing: '0.12em', color: 'var(--muted)' }}>
              NEXT PROJECT
            </span>
            <PillButton label={nextProject.title} suffix="→" to={nextHref} />
          </div>
        </div>
      </div>

      <FooterPool motionOff={motionOff} />
    </main>
  );
};
