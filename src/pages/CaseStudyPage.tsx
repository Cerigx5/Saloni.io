import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { PROJECTS } from '../data/portfolio';
import { AURORA_SPECIALISTS, AuroraWaveCanvas } from '../components/AuroraWaveCanvas';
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

export const CaseStudyPage: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const { slug } = useParams<{ slug: string }>();
  const [activeSpec, setActiveSpec] = useState('allrounder');
  const [pulseBoost, setPulseBoost] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const triggerPulse = () => {
    setPulseBoost(1);
    setTimeout(() => setPulseBoost(0), 1300);
  };

  const caseStudies = PROJECTS.filter((p) => !p.isPlayground);
  const currentIndex = Math.max(
    0,
    caseStudies.findIndex((p) => p.slug === slug)
  );
  const project = caseStudies[currentIndex] || caseStudies[0];
  const nextProject = PROJECTS[(PROJECTS.findIndex((p) => p.slug === project.slug) + 1) % PROJECTS.length];
  const nextHref = nextProject.isPlayground ? '/playground' : `/work/${nextProject.slug}`;

  return (
    <main className="cs-page cs-dark">
      {project.id === 'aurora' && !motionOff && (
        <div className="cs-aurora-bg" aria-hidden="true">
          <AuroraWaveCanvas
            ambient
            solarEmerge
            signatureCycle
            specialistId={activeSpec}
            energyBoost={pulseBoost}
          />
        </div>
      )}
      <div className="cs-container">
        <section className="cs-hero">
          <PillButton label="← ALL PROJECTS" to="/" />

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
            {project.liveNote && (
              <span className="w-dot-live">{project.liveNote}</span>
            )}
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
                <AuroraWaveCanvas solarEmerge specialistId={activeSpec} energyBoost={pulseBoost} />
                <div className="cs-aurora-hud">
                  <span className="cs-aurora-tag">
                    LIVE WEBGL LORENTZIAN WAVE · {AURORA_SPECIALISTS.find((s) => s.id === activeSpec)?.name.toUpperCase()} ({AURORA_SPECIALISTS.find((s) => s.id === activeSpec)?.title.toUpperCase()})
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
                <p style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: 18 }}>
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
