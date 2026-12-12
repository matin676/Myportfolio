import React from 'react';
import { EXPERIENCE } from '../data/portfolioData.js';

export default function ExperienceSection({ registerHeader }) {
  return (
    <section id="experience" className="section-block" aria-labelledby="experience-heading">
      <div className="container">
        <div className="section-header-row">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-dot" style={{ background: 'var(--cobalt)' }} aria-hidden="true" />
              <span>02 / Experience Timeline</span>
            </div>
            <h2 id="experience-heading" ref={registerHeader} className="section-title">
              Systems <span className="serif-italic">Architecture</span> at Scale
            </h2>
          </div>

          <p className="section-aside">
            Production backend engineering grounded in strict transactional integrity, async throughput, and sub-second database performance.
          </p>
        </div>

        {EXPERIENCE.map((exp) => (
          <article key={exp.id} className="studio-card experience-shell" data-reveal="section">
            <div className="experience-meta-header">
              <div>
                <div className="eyebrow" style={{ marginBottom: '0.45rem' }}>
                  <span className="eyebrow-dot" style={{ background: exp.accent }} />
                  <span>{exp.period}</span>
                </div>
                <h3 style={{ margin: 0, fontSize: 'clamp(1.45rem, 2.8vw, 2.05rem)', letterSpacing: '-0.02em' }}>
                  {exp.role}
                </h3>
                <p style={{ margin: '0.35rem 0 0', fontWeight: 500, color: 'var(--cobalt)' }}>
                  {exp.company} · <span style={{ color: 'var(--ink-muted)' }}>{exp.location}</span>
                </p>
              </div>

              <div className="tactile-tag" style={{ background: 'var(--cobalt-soft)', borderColor: 'var(--cobalt-border)' }}>
                <span>Java · Spring Boot · PostgreSQL</span>
              </div>
            </div>

            <p style={{ margin: '1.25rem 0 0', fontSize: '1rem', lineHeight: 1.6, color: 'var(--ink-muted)', maxWidth: '72ch' }}>
              {exp.summary}
            </p>

            <div className="experience-grid">
              {exp.highlights.map((item, idx) => (
                <div key={item.title} className="experience-pillar">
                  <div className="pillar-top">
                    <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                      0{idx + 1}
                    </span>
                    <span className="pillar-metric">{item.metric}</span>
                  </div>
                  <h4 style={{ margin: '0 0 0.5rem', fontSize: '1.08rem', fontWeight: 600 }}>
                    {item.title}
                  </h4>
                  <p style={{ margin: '0 0 0.9rem', fontSize: '0.92rem', lineHeight: 1.55, color: 'var(--ink-muted)' }}>
                    {item.detail}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {item.tags.map((tag) => (
                      <span key={tag} className="tactile-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
