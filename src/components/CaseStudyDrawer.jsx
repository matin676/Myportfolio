import React, { useEffect, useRef } from 'react';

/**
 * Tactile slide-over Case Study drawer with Escape dismissal, backdrop click,
 * focus trap, focus restoration, and Lenis scroll isolation.
 */
export default function CaseStudyDrawer({ project, onClose }) {
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const prevFocusRef = useRef(null);

  useEffect(() => {
    if (!project) return undefined;

    prevFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the close button on open
    const focusTimer = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (prevFocusRef.current && typeof prevFocusRef.current.focus === 'function') {
        prevFocusRef.current.focus();
      }
    };
  }, [project, onClose]);

  if (!project) return null;

  const { caseStudy } = project;

  return (
    <div
      className="drawer-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        ref={panelRef}
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-study-title"
        data-lenis-prevent
      >
        <div className="drawer-header">
          <div>
            <div className="eyebrow" style={{ marginBottom: '0.45rem' }}>
              <span className="project-swatch" style={{ background: project.accent }} />
              <span>
                Case Study · {project.index} · {project.year}
              </span>
            </div>
            <h2 id="case-study-title" className="drawer-title">
              {project.title}
            </h2>
            <p className="drawer-subtitle">{project.subtitle}</p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="drawer-close-btn"
            onClick={onClose}
            aria-label="Close case study drawer"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="drawer-body" data-lenis-prevent>
          <section className="drawer-section">
            <h3 className="drawer-section-heading">Context &amp; Challenge</h3>
            <p className="drawer-copy">{caseStudy.contextChallenge}</p>
          </section>

          <section className="drawer-section">
            <h3 className="drawer-section-heading">Technical Architecture</h3>
            <p className="drawer-copy">{caseStudy.architecture}</p>
          </section>

          <section className="drawer-section">
            <h3 className="drawer-section-heading">Key Engineering Highlights</h3>
            <ul className="drawer-highlights">
              {caseStudy.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="drawer-section">
            <h3 className="drawer-section-heading">Tech Stack</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {project.stack.map((tech) => (
                <span key={tech} className="tactile-tag">
                  {tech}
                </span>
              ))}
            </div>
          </section>
        </div>

        <div className="drawer-footer">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="project-link-btn project-link-btn--primary"
            >
              <span>Open Live Demo</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
          <a
            href={project.codeUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="project-link-btn"
          >
            <span>View Source on GitHub</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </aside>
    </div>
  );
}
