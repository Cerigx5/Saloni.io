import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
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

const MELLOW_RAG_PHASES = [
  { num: '01', name: 'NLU INTENT', note: '10 moods + negation scope' },
  { num: '02', name: 'BGE DENSE', note: 'ChromaDB semantic index' },
  { num: '03', name: 'BM25 SPARSE', note: 'Exact title & lyric lexical' },
  { num: '04', name: 'RRF FUSION', note: '2D Energy × Tone scoring' },
  { num: '05', name: 'CURATE', note: 'Gemini / deterministic + Audius' },
];

const CARDIO_CLINICAL_PHASES = [
  { num: '01', name: 'INGEST & OCR', note: 'PDF · TXT · JSON · 12-Lead ECG' },
  { num: '02', name: 'ENTITY & OOD', note: 'Unit norm + negation + guardrail' },
  { num: '03', name: 'ML + PRIORS', note: 'TF-IDF + 29-dim Bio + ACC/AHA' },
  { num: '04', name: 'VERBATIM SPANS', note: 'Exact [start, end] evidence' },
  { num: '05', name: 'CALM COMPANION', note: 'WCAG AAA 70+ plain-English RAG' },
];

export const CaseStudyPage: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const { slug } = useParams<{ slug: string }>();
  const [activeSpec, setActiveSpec] = useState('allrounder');
  const [activeMood, setActiveMood] = useState('romantic');
  const [mellowEnergy, setMellowEnergy] = useState(38);
  const [mellowTone, setMellowTone] = useState(62);
  const [activeCardioMode, setActiveCardioMode] = useState('normal');
  const [pulseBoost, setPulseBoost] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const triggerPulse = () => {
    setPulseBoost((prev) => prev + 1);
  };

  const selectMoodPreset = (presetId: string) => {
    setActiveMood(presetId);
    const found = MELLOW_MOOD_PRESETS.find((m) => m.id === presetId);
    if (found) {
      setMellowEnergy(Math.round(found.energy * 100));
      setMellowTone(Math.round(found.tone * 100));
    }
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
  const activeCardioObj = CARDIO_MODE_PRESETS.find((c) => c.id === activeCardioMode);

  const clearStraySelection = () => {
    window.getSelection()?.removeAllRanges();
  };

  return (
    <main className="cs-page cs-dark">
      {!motionOff && (
        <div className="cs-aurora-bg" aria-hidden="true">
          {project.id === 'aurora' && (
            <AuroraWaveCanvas
              ambient
              solarEmerge
              signatureCycle
              specialistId={activeSpec}
              energyBoost={pulseBoost > 0 ? 1 : 0}
            />
          )}
          {project.id === 'mellow' && (
            <MellowMoodCanvas
              ambient
              signatureCycle
              moodId={activeMood}
              energyOverride={mellowEnergy / 100}
              toneOverride={mellowTone / 100}
              pulseBoost={pulseBoost}
            />
          )}
          {project.id === 'cardiometrics' && (
            <CardioTelemetryCanvas
              ambient
              signatureCycle
              modeId={activeCardioMode}
              scanPulse={pulseBoost}
            />
          )}
        </div>
      )}

      <div className="cs-container">
        <section className="cs-hero">
          <div className="cs-hero-actions">
            <PillButton label="← ALL PROJECTS" to="/" />
            {project.githubUrl && (
              <PillButton label="VIEW ON GITHUB" suffix="↗" href={project.githubUrl} external />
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
              <div className="cs-meta-k">STACK / FOCUS</div>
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

          {project.id === 'aurora' && !motionOff ? (
            <div className="cs-aurora-wrap">
              <div className="cs-hero-img cs-aurora-stage">
                <AuroraWaveCanvas
                  solarEmerge
                  specialistId={activeSpec}
                  energyBoost={pulseBoost > 0 ? 1 : 0}
                />
                <div className="cs-aurora-hud">
                  <span className="cs-aurora-tag">
                    LIVE WEBGL LORENTZIAN WAVE · {activeSpecObj?.name.toUpperCase()} ({activeSpecObj?.title.toUpperCase()})
                  </span>
                  <button
                    type="button"
                    className="aurora-spec-pill active"
                    onClick={triggerPulse}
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
            <div className="cs-aurora-wrap">
              <div className="cs-hero-img cs-aurora-stage">
                <MellowMoodCanvas
                  moodId={activeMood}
                  energyOverride={mellowEnergy / 100}
                  toneOverride={mellowTone / 100}
                  pulseBoost={pulseBoost}
                />
                <div className="cs-aurora-hud">
                  <span className="cs-aurora-tag">
                    LIVE ACOUSTIC RESONANCE · {activeMoodObj?.name.toUpperCase()} ({mellowEnergy}E / {mellowTone}T)
                  </span>
                  <button
                    type="button"
                    className="aurora-spec-pill active"
                    onClick={triggerPulse}
                  >
                    PULSE HARMONICS
                  </button>
                </div>
              </div>

              <div className="cs-aurora-controls">
                <span className="label">MOOD &amp; 2D TUNER</span>
                <div className="w-aurora-pills" role="group" aria-label="Mellow mood presets">
                  {MELLOW_MOOD_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={`aurora-spec-pill ${activeMood === preset.id ? 'active' : ''}`}
                      onClick={() => selectMoodPreset(preset.id)}
                    >
                      <span>{preset.name}</span>
                      <span className="aurora-spec-sub">{preset.subtitle.split('·')[0].trim()}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="cs-tuner-bar" aria-label="Mellow continuous Energy and Tone sliders">
                <label className="cs-tuner-field">
                  <span className="cs-tuner-lbl">
                    <span>ENERGY (CALM ↔ HYPE)</span>
                    <strong>{mellowEnergy}%</strong>
                  </span>
                  <input
                    type="range"
                    min={5}
                    max={98}
                    value={mellowEnergy}
                    onPointerDown={clearStraySelection}
                    onChange={(e) => {
                      clearStraySelection();
                      setMellowEnergy(Number(e.target.value));
                    }}
                    className="cs-tuner-slider"
                  />
                </label>
                <label className="cs-tuner-field">
                  <span className="cs-tuner-lbl">
                    <span>TONE (MOODY ↔ BRIGHT)</span>
                    <strong>{mellowTone}%</strong>
                  </span>
                  <input
                    type="range"
                    min={5}
                    max={98}
                    value={mellowTone}
                    onPointerDown={clearStraySelection}
                    onChange={(e) => {
                      clearStraySelection();
                      setMellowTone(Number(e.target.value));
                    }}
                    className="cs-tuner-slider"
                  />
                </label>
              </div>

              <div className="cs-loop-strip cs-loop-strip--5" aria-label="Mellow 5-stage hybrid RAG pipeline">
                {MELLOW_RAG_PHASES.map((ph) => (
                  <div key={ph.num} className="cs-loop-cell">
                    <span className="cs-loop-num">{ph.num}</span>
                    <span className="cs-loop-name">{ph.name}</span>
                    <span className="cs-loop-note">{ph.note}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : project.id === 'cardiometrics' && !motionOff ? (
            <div className="cs-aurora-wrap">
              <div className="cs-hero-img cs-aurora-stage">
                <CardioTelemetryCanvas
                  modeId={activeCardioMode}
                  scanPulse={pulseBoost}
                />
                <div className="cs-aurora-hud">
                  <span className="cs-aurora-tag">
                    LIVE 12-LEAD ECG TELEMETRY · {activeCardioObj?.name.toUpperCase()} ({activeCardioObj?.subtitle.toUpperCase()})
                  </span>
                  <button
                    type="button"
                    className="aurora-spec-pill active"
                    onClick={triggerPulse}
                  >
                    TRIGGER R-PEAK SCAN
                  </button>
                </div>
              </div>

              <div className="cs-aurora-controls">
                <span className="label">CLINICAL MORPHOLOGY</span>
                <div className="w-aurora-pills" role="group" aria-label="CardioMetrics rhythm modes">
                  {CARDIO_MODE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={`aurora-spec-pill ${activeCardioMode === preset.id ? 'active' : ''}`}
                      onClick={() => setActiveCardioMode(preset.id)}
                    >
                      <span>{preset.name}</span>
                      <span className="aurora-spec-sub">{preset.bpm} BPM</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="cs-loop-strip cs-loop-strip--5" aria-label="CardioMetrics 5-stage clinical pipeline">
                {CARDIO_CLINICAL_PHASES.map((ph) => (
                  <div key={ph.num} className="cs-loop-cell">
                    <span className="cs-loop-num">{ph.num}</span>
                    <span className="cs-loop-name">{ph.name}</span>
                    <span className="cs-loop-note">{ph.note}</span>
                  </div>
                ))}
              </div>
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
