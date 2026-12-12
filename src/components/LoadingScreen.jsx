import React, { useEffect, useState } from 'react';

const STUDIO_NOTES = [
  'compiling glsl fragments & warming spheres...',
  'completableFuture.allOf(fonts, shaders, stage)...',
  "SELECT * FROM studio WHERE latency < '16ms';",
  'git checkout main --tactile-craft',
];

/**
 * Tactile print-studio / drafting-table first-load preloader synced to
 * real Hero readiness (fonts, WebGL compile, and settled animation frames).
 * Animates strictly via transform and opacity.
 */
export default function LoadingScreen({
  progress,
  statusLabel,
  leaving,
  reducedMotion,
  onSkip,
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  const paddedPct = String(clamped).padStart(2, '0');
  const scaleX = Math.max(0.06, clamped / 100);

  const [canSkip, setCanSkip] = useState(false);
  const [noteTick, setNoteTick] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setCanSkip(true), 1600);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (reducedMotion || leaving) return undefined;
    const interval = window.setInterval(() => {
      setNoteTick((n) => n + 1);
    }, 1500);
    return () => window.clearInterval(interval);
  }, [reducedMotion, leaving]);

  // Map real milestone stage to developer note, gently stepping if waiting
  let milestoneIdx = 0;
  if (clamped >= 100) milestoneIdx = 3;
  else if (clamped >= 80) milestoneIdx = 2;
  else if (clamped >= 40) milestoneIdx = 1;

  const activeNote =
    clamped >= 100 || reducedMotion
      ? STUDIO_NOTES[milestoneIdx]
      : STUDIO_NOTES[(milestoneIdx + noteTick) % STUDIO_NOTES.length];

  return (
    <div
      className={`loading-overlay ${leaving ? 'is-leaving' : ''} ${
        reducedMotion ? 'is-reduced' : ''
      }`}
      role="status"
      aria-live="polite"
      aria-label={`Loading portfolio studio: ${clamped}%`}
    >
      {/* Print-studio corner registration marks */}
      <div className="draft-crop draft-crop--tl" aria-hidden="true" />
      <div className="draft-crop draft-crop--tr" aria-hidden="true" />
      <div className="draft-crop draft-crop--bl" aria-hidden="true" />
      <div className="draft-crop draft-crop--br" aria-hidden="true" />

      <div className="loading-sheet">
        <div className="loading-sheet-top">
          <div className="loading-brand-row">
            <svg width="32" height="32" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="24" height="24" rx="7" fill="var(--ink)" />
              <path
                d="M8.5 19V9.5L14 14.5L19.5 9.5V19"
                stroke="var(--bg-cream)"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="21" cy="7" r="2.2" fill="var(--terracotta)" />
            </svg>
            <div>
              <div className="loading-name">Matin Imam</div>
              <div className="loading-role">Drafting Sheet · 01 / Studio</div>
            </div>
          </div>

          <div className="loading-pct-display" aria-hidden="true">
            {paddedPct}
            <span>%</span>
          </div>
        </div>

        {/* Custom SVG architectural drafting emblem with pigment swatches */}
        <div className="loading-emblem-frame" aria-hidden="true">
          <svg
            viewBox="0 0 320 132"
            fill="none"
            style={{ width: '100%', height: 'auto', aspectRatio: '320 / 132', display: 'block' }}
          >
            {/* Subtle drafting baseline & registration crosshairs */}
            <line x1="16" y1="108" x2="304" y2="108" stroke="var(--hairline)" strokeWidth="1" />
            <line x1="160" y1="10" x2="160" y2="122" stroke="var(--hairline)" strokeDasharray="3 4" />
            <circle cx="28" cy="24" r="3" stroke="var(--ink-muted)" strokeWidth="1" />
            <path d="M292 19V29M287 24H297" stroke="var(--ink-muted)" strokeWidth="1" />

            {/* Pigment swatches */}
            <g
              className="draft-motif"
              style={{
                transform: `translate3d(0, ${((1 - clamped / 100) * 6).toFixed(2)}px, 0)`,
                opacity: 0.45 + (clamped / 100) * 0.55,
              }}
            >
              <rect x="58" y="54" width="26" height="54" rx="5" fill="var(--bg-stone)" stroke="var(--ink)" strokeWidth="1.4" />
              <rect x="236" y="54" width="26" height="54" rx="5" fill="var(--bg-stone)" stroke="var(--ink)" strokeWidth="1.4" />
              <rect x="46" y="32" width="228" height="22" rx="7" fill="var(--terracotta)" fillOpacity="0.9" stroke="var(--ink)" strokeWidth="1.4" />
              <circle cx="160" cy="80" r="19" fill="var(--surface-elevated)" stroke="var(--ink)" strokeWidth="1.4" />
              <circle cx="160" cy="80" r="8" fill="var(--cobalt)" />
              <circle cx="108" cy="88" r="6" fill="var(--ochre)" fillOpacity="0.82" />
              <circle cx="212" cy="74" r="7" fill="var(--sage)" fillOpacity="0.82" />
            </g>
          </svg>
        </div>

        {/* Pigment wipe bar (transform: scaleX only) */}
        <div className="loading-bar-track" aria-hidden="true">
          <div
            className="loading-bar-fill"
            style={{ transform: `scaleX(${scaleX.toFixed(3)})` }}
          />
        </div>

        <div className="loading-footer-row">
          <div className="loading-notes">
            <span className="loading-compiler-line">{activeNote}</span>
            <span className="loading-stage-line">{statusLabel}</span>
          </div>

          <button
            type="button"
            className={`loading-skip-btn ${canSkip ? 'is-ready' : ''}`}
            onClick={onSkip}
            tabIndex={canSkip ? 0 : -1}
            aria-hidden={!canSkip}
          >
            Enter Studio →
          </button>
        </div>
      </div>
    </div>
  );
}
