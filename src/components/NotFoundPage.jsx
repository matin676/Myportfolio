import React, { useState } from 'react';
import { PROFILE } from '../data/portfolioData.js';
import MagneticButton from './MagneticButton.jsx';

export default function NotFoundPage({
  onGoHome,
  onCopyEmail,
  copiedEmail,
  onTriggerFracture,
  registerHeader,
  reducedMotion,
}) {
  const [shatterPulse, setShatterPulse] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleShatter = () => {
    onTriggerFracture?.();
    if (reducedMotion) return;
    setShatterPulse(true);
    window.setTimeout(() => setShatterPulse(false), 520);
  };

  const handleStageMove = (e) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 14;
    const y = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 10;
    setTilt({ x, y });
  };

  const handleStageLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <section className="notfound-section" aria-labelledby="notfound-heading">
      <div className="container">
        <div className="notfound-grid">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              <span>404 · Route Off Map</span>
            </div>

            <h1 id="notfound-heading" ref={registerHeader} className="notfound-title">
              This studio wing <span className="hero-title-accent">doesn&apos;t exist.</span>
            </h1>

            <p className="hero-subtitle" style={{ marginBottom: '1.5rem' }}>
              The requested path does not exist in this studio. It may have been moved, renamed, or fractured into another chapter.
            </p>

            <div className="hero-actions">
              <MagneticButton
                href="/"
                variant="primary"
                reducedMotion={reducedMotion}
                onClick={(e) => {
                  e.preventDefault();
                  onGoHome('hero');
                }}
              >
                Return to Studio
              </MagneticButton>

              <MagneticButton
                href={PROFILE.cvUrl}
                external
                variant="secondary"
                reducedMotion={reducedMotion}
              >
                View / Download CV
              </MagneticButton>

              <MagneticButton
                variant="secondary"
                reducedMotion={reducedMotion}
                copied={copiedEmail}
                copiedText="Copied"
                onClick={() => onCopyEmail(PROFILE.email)}
              >
                Copy {PROFILE.email}
              </MagneticButton>
            </div>

            <div className="notfound-quick-links" aria-label="Quick studio sections">
              <button
                type="button"
                className="tactile-tag"
                onClick={() => onGoHome('projects')}
              >
                <span>03 / Projects</span>
                <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className="tactile-tag"
                onClick={() => onGoHome('experience')}
              >
                <span>02 / Experience</span>
                <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className="tactile-tag"
                onClick={() => onGoHome('skills')}
              >
                <span>04 / Toolkit</span>
                <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className="tactile-tag"
                onClick={() => onGoHome('contact')}
              >
                <span>05 / Contact</span>
                <span aria-hidden="true">→</span>
              </button>
              <a href={`mailto:${PROFILE.email}`} className="tactile-tag">
                <span>{PROFILE.email}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <aside
            className="studio-card notfound-stage-card"
            onPointerMove={handleStageMove}
            onPointerLeave={handleStageLeave}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
              <span className="eyebrow">
                <span className="eyebrow-dot" style={{ background: 'var(--cobalt)' }} />
                <span>Interactive 404 Block</span>
              </span>
              <button
                type="button"
                className="hud-pill-btn"
                onClick={handleShatter}
                style={{ minWidth: 'auto' }}
              >
                <span>Shatter 404</span>
              </button>
            </div>

            <button
              type="button"
              className={`notfound-svg-trigger ${shatterPulse ? 'is-shattered' : ''}`}
              onClick={handleShatter}
              aria-label="Fracture and reassemble the 404 sculptural blocks"
              style={{
                transform: reducedMotion
                  ? undefined
                  : `perspective(800px) rotateY(${(tilt.x * 0.6).toFixed(2)}deg) rotateX(${(-tilt.y * 0.6).toFixed(2)}deg)`,
              }}
            >
              <svg
                viewBox="0 0 360 190"
                fill="none"
                aria-hidden="true"
                style={{ width: '100%', height: 'auto', aspectRatio: '360 / 190', display: 'block' }}
              >
                <rect x="20" y="152" width="320" height="16" rx="8" fill="var(--bg-stone)" stroke="var(--ink)" strokeWidth="1.4" />

                {/* Left 4 */}
                <g className="nf-shard nf-shard--a">
                  <path
                    d="M84 42L44 106H94V136H116V106H130V86H116V42H84ZM84 68V86H68L84 68Z"
                    fill="var(--surface-elevated)"
                    stroke="var(--ink)"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </g>

                {/* Center 0 */}
                <g className="nf-shard nf-shard--b">
                  <rect
                    x="146"
                    y="40"
                    width="68"
                    height="98"
                    rx="34"
                    fill="var(--terracotta)"
                    fillOpacity="0.9"
                    stroke="var(--ink)"
                    strokeWidth="2"
                  />
                  <rect
                    x="166"
                    y="62"
                    width="28"
                    height="54"
                    rx="14"
                    fill="var(--bg-cream)"
                    stroke="var(--ink)"
                    strokeWidth="1.8"
                  />
                </g>

                {/* Right 4 */}
                <g className="nf-shard nf-shard--c">
                  <path
                    d="M270 42L230 106H280V136H302V106H316V86H302V42H270ZM270 68V86H254L270 68Z"
                    fill="var(--bg-stone)"
                    stroke="var(--ink)"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </g>

                <circle cx="52" cy="46" r="7" fill="var(--cobalt)" fillOpacity="0.72" />
                <circle cx="318" cy="130" r="9" fill="var(--sage)" fillOpacity="0.72" />
              </svg>
            </button>

            <p style={{ margin: 0, fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
              Tap the 404 sculpture or empty studio space to fracture shards &amp; release sea-glass spheres.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
