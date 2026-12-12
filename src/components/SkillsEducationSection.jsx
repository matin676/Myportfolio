import React from 'react';
import { EDUCATION_AND_HIGHLIGHTS, SKILLS } from '../data/portfolioData.js';

export default function SkillsEducationSection({ registerHeader }) {
  return (
    <section id="skills" className="section-block" aria-labelledby="skills-heading">
      <div className="container">
        <div className="section-header-row">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-dot" style={{ background: 'var(--sage)' }} aria-hidden="true" />
              <span>04 / Toolkit &amp; Credentials</span>
            </div>
            <h2 id="skills-heading" ref={registerHeader} className="section-title">
              Engineering <span className="serif-italic">Craft</span> &amp; Foundations
            </h2>
          </div>

          <p className="section-aside">
            Bridging custom GLSL shaders and WebGL choreography with high-throughput Java backends and relational data modeling.
          </p>
        </div>

        <div className="skills-layout">
          {SKILLS.map((group) => (
            <div key={group.category} className="studio-card skill-group-card" data-reveal="section">
              <h3 className="eyebrow" style={{ margin: 0 }}>
                <span className="eyebrow-dot" style={{ background: group.accent }} aria-hidden="true" />
                <span>{group.category}</span>
              </h3>
              <div className="skill-chip-grid">
                {group.items.map((item) => (
                  <span key={item} className="skill-chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="edu-layout">
          {EDUCATION_AND_HIGHLIGHTS.map((item) => (
            <article key={item.title} className="studio-card edu-card" data-reveal="section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <span className="eyebrow">
                  <span className="eyebrow-dot" style={{ background: item.accent }} />
                  <span>{item.badge}</span>
                </span>
                <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>
                  {item.period}
                </span>
              </div>

              <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.16rem', letterSpacing: '-0.015em' }}>
                {item.title}
              </h3>
              <p style={{ margin: '0 0 0.75rem', fontSize: '0.88rem', fontWeight: 500, color: 'var(--ink)' }}>
                {item.org}
              </p>
              <p style={{ margin: '0 0 1rem', fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--ink-muted)' }}>
                {item.description}
              </p>

              <span className="tactile-tag" style={{ fontWeight: 600 }}>
                {item.metric}
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
