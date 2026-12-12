import React, { useEffect, useRef, useState } from 'react';

const THRESHOLD_PROGRESS = 0.25;
const THRESHOLD_PX = 400;

/**
 * Floating bottom-right tactile Back-to-Top button with circular SVG scroll ring,
 * kinetic plumb-bob upward arrow, threshold reveal, and modal/loader hiding.
 */
export default function BackToTopButton({
  controlRef,
  hidden = false,
  onScrollTop,
  reducedMotion = false,
}) {
  const btnRef = useRef(null);
  const arcRef = useRef(null);
  const lastProgressRef = useRef(0);
  const lastScrollYRef = useRef(0);
  const hiddenRef = useRef(hidden);
  hiddenRef.current = hidden;

  const [launching, setLaunching] = useState(false);
  const launchTimerRef = useRef(0);

  const radius = 24;
  const circumference = 2 * Math.PI * radius;

  const syncVisibility = (progress, scrollY) => {
    const btn = btnRef.current;
    if (!btn) return;
    const shouldShow =
      !hiddenRef.current && (progress > THRESHOLD_PROGRESS || scrollY > THRESHOLD_PX);
    btn.classList.toggle('is-visible', shouldShow);
    btn.tabIndex = shouldShow ? 0 : -1;
    btn.setAttribute('aria-hidden', String(!shouldShow));
  };

  useEffect(() => {
    if (!controlRef) return undefined;
    controlRef.current = {
      setProgress: (progress, scrollY = window.scrollY || 0) => {
        lastProgressRef.current = progress;
        lastScrollYRef.current = scrollY;
        if (arcRef.current) {
          arcRef.current.style.strokeDashoffset = `${circumference * (1 - progress)}`;
        }
        syncVisibility(progress, scrollY);
      },
    };
    return () => {
      if (controlRef.current) {
        controlRef.current = null;
      }
    };
  }, [controlRef, circumference]);

  // Immediately hide/restore when drawer, 404, or first-load splash toggles
  useEffect(() => {
    syncVisibility(lastProgressRef.current, lastScrollYRef.current);
  }, [hidden]);

  useEffect(() => {
    return () => {
      if (launchTimerRef.current) window.clearTimeout(launchTimerRef.current);
    };
  }, []);

  const handleClick = () => {
    if (!reducedMotion) {
      setLaunching(true);
      if (launchTimerRef.current) window.clearTimeout(launchTimerRef.current);
      launchTimerRef.current = window.setTimeout(() => setLaunching(false), 460);
    }
    onScrollTop?.();
  };

  return (
    <button
      ref={btnRef}
      type="button"
      className={`back-to-top-btn ${launching ? 'is-launching' : ''} ${
        reducedMotion ? 'is-reduced' : ''
      }`}
      aria-label="Back to top"
      aria-hidden="true"
      tabIndex={-1}
      onClick={handleClick}
    >
      <svg
        className="back-to-top-ring"
        width="58"
        height="58"
        viewBox="0 0 58 58"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="29"
          cy="29"
          r={radius}
          stroke="var(--border-subtle)"
          strokeWidth="2.2"
        />
        <circle
          ref={arcRef}
          cx="29"
          cy="29"
          r={radius}
          stroke="var(--terracotta)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          transform="rotate(-90 29 29)"
        />
      </svg>

      <svg
        className="back-to-top-arrow"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        {/* Plumb-bob studio cap dot */}
        <circle cx="12" cy="19.2" r="2" fill="var(--terracotta)" />
        {/* Crisp upward chevron + stem */}
        <path
          d="M12 15.5V5.5M12 5.5L7 10.5M12 5.5L17 10.5"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
