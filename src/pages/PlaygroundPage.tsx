import React, { useEffect, useMemo, useState } from 'react';
import { PLAYGROUND_FILTERS, PLAYGROUND_SKETCHES } from '../data/portfolio';
import { PillButton } from '../components/Common';
import { PlaygroundCanvas } from '../components/PlaygroundCanvas';
import { FooterPool } from '../components/Sections';

export const PlaygroundPage: React.FC<{ motionOff: boolean }> = ({ motionOff }) => {
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'ALL') return PLAYGROUND_SKETCHES;
    return PLAYGROUND_SKETCHES.filter((s) => s.tags.includes(filter));
  }, [filter]);

  const countFor = (tag: string) =>
    tag === 'ALL'
      ? PLAYGROUND_SKETCHES.length
      : PLAYGROUND_SKETCHES.filter((s) => s.tags.includes(tag)).length;

  return (
    <main>
      <div className="cs-container">
        <section className="pg-hero">
          <span className="label">PLAYGROUND</span>
          <h1 className="pg-title">
            <span>PLAY</span>
            <span>GROUND.</span>
          </h1>
          <p className="cs-lead" style={{ marginBottom: 24 }}>
            Interactive AI visualizers, shader physics, and generative experiments coded by hand.
            Every sketch below runs live in your browser.
          </p>
          <PillButton label="← BACK TO WORK" to="/" />
        </section>

        <div className="pg-filters" role="tablist" aria-label="Filter playground sketches">
          {PLAYGROUND_FILTERS.map((tag) => (
            <button
              key={tag}
              type="button"
              role="tab"
              aria-selected={filter === tag}
              className={`pg-pill ${filter === tag ? 'active' : ''}`}
              onClick={() => setFilter(tag)}
            >
              {tag} {countFor(tag)}
            </button>
          ))}
        </div>

        <div className="pg-grid">
          {filtered.map((sketch) => (
            <article key={sketch.id} className="pg-card">
              <div className="pg-canvas-box">
                <PlaygroundCanvas type={sketch.type} motionOff={motionOff} />
              </div>
              <h2 className="pg-card-title">{sketch.title}</h2>
              <p className="pg-card-prompt">{sketch.prompt}</p>
              <div className="pg-card-tags">
                {sketch.tags.map((tag) => (
                  <span key={tag} className="pg-tag">
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>

      <FooterPool motionOff={motionOff} />
    </main>
  );
};
