import React, { useState } from 'react';
import { getProjectPrimaryAction, PROJECTS } from '../data/portfolioData.js';
import { safeHref } from '../utils/url.js';

function ProjectArchitecturalSVG({ type, accent, active }) {
  const stroke = 'var(--ink)';
  const stoneFill = 'var(--bg-stone)';
  const cardFill = 'var(--surface-elevated)';
  return (
    <svg
      viewBox="0 0 220 140"
      fill="none"
      aria-hidden="true"
      style={{
        width: '100%',
        height: 'auto',
        aspectRatio: '220 / 140',
        display: 'block',
        borderRadius: '16px',
        background: 'var(--svg-stage-bg)',
        border: '1px solid var(--border-subtle)',
        transition:
          'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.42s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.38s cubic-bezier(0.22, 1, 0.36, 1)',
        transform: active ? 'scale(1.03) rotate(-1deg)' : 'scale(1)',
      }}
    >
      {type === 'arch' && (
        <>
          <rect x="44" y="54" width="28" height="62" rx="6" fill={stoneFill} stroke={stroke} strokeWidth="1.4" />
          <rect x="148" y="54" width="28" height="62" rx="6" fill={stoneFill} stroke={stroke} strokeWidth="1.4" />
          <rect x="34" y="30" width="152" height="24" rx="8" fill={accent} fillOpacity="0.9" stroke={stroke} strokeWidth="1.4" />
          <circle cx="110" cy="86" r="18" fill={cardFill} stroke={stroke} strokeWidth="1.4" />
          <circle cx="110" cy="86" r="7" fill={accent} />
        </>
      )}
      {type === 'monolith' && (
        <>
          <rect x="40" y="28" width="90" height="84" rx="10" fill={cardFill} stroke={stroke} strokeWidth="1.4" />
          <rect x="92" y="42" width="88" height="72" rx="10" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="1.4" />
          <line x1="56" y1="54" x2="112" y2="54" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="56" y1="70" x2="100" y2="70" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="154" cy="60" r="8" fill={accent} />
        </>
      )}
      {type === 'grid' && (
        <>
          {[0, 1, 2].map((col) =>
            [0, 1].map((row) => (
              <rect
                key={`${col}-${row}`}
                x={38 + col * 50}
                y={28 + row * 44}
                width="40"
                height="34"
                rx="7"
                fill={(col + row) % 2 === 0 ? accent : stoneFill}
                fillOpacity={(col + row) % 2 === 0 ? 0.85 : 1}
                stroke={stroke}
                strokeWidth="1.3"
              />
            ))
          )}
        </>
      )}
      {type === 'disc' && (
        <>
          <circle cx="110" cy="70" r="44" fill={stoneFill} stroke={stroke} strokeWidth="1.4" />
          <circle cx="110" cy="70" r="28" fill={accent} fillOpacity="0.24" stroke={accent} strokeWidth="1.4" />
          <circle cx="110" cy="70" r="10" fill={stroke} />
          <path d="M150 36L172 28V84" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {type === 'stepped' && (
        <>
          <rect x="34" y="88" width="152" height="24" rx="6" fill={stroke} />
          <rect x="52" y="60" width="116" height="24" rx="6" fill={stoneFill} stroke={stroke} strokeWidth="1.4" />
          <rect x="74" y="32" width="72" height="24" rx="6" fill="var(--terracotta)" stroke={stroke} strokeWidth="1.4" />
        </>
      )}
    </svg>
  );
}

export default function ProjectsSection({
  registerHeader,
  reducedMotion,
  onSelectProject,
}) {
  const [hoveredId, setHoveredId] = useState(null);

  const handleCardMove = (e) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -3.5;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 4.2;
    card.style.transform = `perspective(960px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, -3px, 0)`;
  };

  const handleCardLeave = (e) => {
    e.currentTarget.style.transform = 'perspective(960px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
    setHoveredId(null);
  };

  const handleCardClick = (e, project) => {
    if (e.target && e.target.closest && e.target.closest('a, button')) {
      return;
    }
    onSelectProject?.(project);
  };

  return (
    <section id="projects" className="section-block" aria-labelledby="projects-heading">
      <div className="container">
        <div className="section-header-row">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-dot" style={{ background: 'var(--terracotta)' }} aria-hidden="true" />
              <span>03 / Featured Artifacts</span>
            </div>
            <h2 id="projects-heading" ref={registerHeader} className="section-title">
              Selected <span className="serif-italic">Builds</span> &amp; Experiments
            </h2>
          </div>

          <p className="section-aside">
            Click any artifact to inspect its architecture, engineering highlights, and constraints inside the case-study drawer.
          </p>
        </div>

        <div className="projects-grid">
          {PROJECTS.map((project, idx) => {
            const isFeatured = idx === 0;
            const isHovered = hoveredId === project.id;

            return (
              <article
                key={project.id}
                className={`studio-card project-card project-card--interactive ${isFeatured ? 'project-card--featured' : ''}`}
                data-reveal="section"
                onMouseEnter={() => setHoveredId(project.id)}
                onPointerMove={handleCardMove}
                onMouseLeave={handleCardLeave}
                onClick={(e) => handleCardClick(e, project)}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <span className="project-index-badge">
                      <span className="project-swatch" style={{ background: project.accent }} />
                      <span>{project.index} · {project.year}</span>
                    </span>
                    <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>
                      {project.subtitle}
                    </span>
                  </div>

                  <h3 style={{ margin: 0, fontSize: isFeatured ? 'clamp(1.6rem, 3vw, 2.2rem)' : '1.4rem', letterSpacing: '-0.02em' }}>
                    {project.title}
                  </h3>

                  <p style={{ margin: 0, fontSize: '0.94rem', lineHeight: 1.58, color: 'var(--ink-muted)' }}>
                    {project.description}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {project.stack.map((tech) => (
                      <span key={tech} className="tactile-tag">
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="project-links">
                    <button
                      type="button"
                      className="project-link-btn project-link-btn--primary"
                      aria-label={`View case study for ${project.title}`}
                      onClick={() => onSelectProject?.(project)}
                    >
                      <span>View Case Study</span>
                      <span aria-hidden="true">→</span>
                    </button>

                    {(() => {
                      const action = getProjectPrimaryAction(project);
                      const href = action ? safeHref(action.href) : null;
                      if (!href) return null;
                      return (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-link-btn"
                          aria-label={`${action.label} for ${project.title}`}
                        >
                          <span>{action.label}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      );
                    })()}
                  </div>
                </div>

                <ProjectArchitecturalSVG
                  type={project.geometryType}
                  accent={project.accent}
                  active={isHovered}
                />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
