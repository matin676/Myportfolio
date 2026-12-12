import React, { useEffect, useRef } from 'react';
import { safeHref } from '../utils/url.js';

/**
 * Tactile magnetic button/link with damped rAF pointer follow,
 * clamped offset, scale(0.97) press feedback, and zero-shift copied state.
 */
export default function MagneticButton({
  href,
  onClick,
  children,
  variant = 'primary',
  external = false,
  download,
  copied = false,
  copiedText = 'Copied ✓',
  className = '',
  reducedMotion = false,
  ...rest
}) {
  const ref = useRef(null);
  const stateRef = useRef({
    tx: 0,
    ty: 0,
    cx: 0,
    cy: 0,
    scale: 1,
    targetScale: 1,
    rafId: 0,
  });

  useEffect(() => {
    const s = stateRef.current;
    return () => {
      if (s.rafId) cancelAnimationFrame(s.rafId);
    };
  }, []);

  const scheduleTick = () => {
    const s = stateRef.current;
    if (s.rafId) return;

    const tick = () => {
      const el = ref.current;
      if (!el) {
        s.rafId = 0;
        return;
      }

      s.cx += (s.tx - s.cx) * 0.18;
      s.cy += (s.ty - s.cy) * 0.18;
      s.scale += (s.targetScale - s.scale) * 0.24;

      el.style.transform = `translate3d(${s.cx.toFixed(2)}px, ${s.cy.toFixed(2)}px, 0) scale(${s.scale.toFixed(4)})`;

      const settled =
        Math.abs(s.tx - s.cx) < 0.04 &&
        Math.abs(s.ty - s.cy) < 0.04 &&
        Math.abs(s.targetScale - s.scale) < 0.001;

      if (settled) {
        if (s.tx === 0 && s.ty === 0 && s.targetScale === 1) {
          el.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
        }
        s.rafId = 0;
      } else {
        s.rafId = requestAnimationFrame(tick);
      }
    };

    s.rafId = requestAnimationFrame(tick);
  };

  const handleMove = (e) => {
    if (reducedMotion || !ref.current || e.pointerType === 'touch') return;
    const rect = ref.current.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 12;
    const rawY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 10;
    stateRef.current.tx = Math.max(-6, Math.min(6, rawX));
    stateRef.current.ty = Math.max(-5, Math.min(5, rawY));
    scheduleTick();
  };

  const handleLeave = () => {
    stateRef.current.tx = 0;
    stateRef.current.ty = 0;
    stateRef.current.targetScale = 1;
    scheduleTick();
  };

  const handlePointerDown = () => {
    stateRef.current.targetScale = 0.97;
    scheduleTick();
  };

  const handlePointerUp = () => {
    stateRef.current.targetScale = 1;
    scheduleTick();
  };

  const classes = `magnetic-btn magnetic-btn--${variant} ${copied ? 'is-copied' : ''} ${className}`.trim();

  const inner = (
    <>
      <span className="copy-swap">
        <span className={`copy-swap-layer ${copied ? 'is-hidden' : ''}`}>
          {children}
        </span>
        <span
          className={`copy-swap-layer copy-swap-layer--alt ${copied ? 'is-visible' : ''}`}
          aria-hidden={!copied}
        >
          {copiedText}
        </span>
      </span>
      <svg
        className="magnetic-btn-arrow"
        width="15"
        height="15"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3.5 12.5L12.5 3.5M12.5 3.5H5.5M12.5 3.5V10.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </>
  );

  const safeUrl = href ? safeHref(href, { allowMailto: true }) : null;

  if (safeUrl) {
    return (
      <a
        ref={ref}
        href={safeUrl}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        download={download}
        className={classes}
        data-magnetic="true"
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onClick={onClick}
        {...rest}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type="button"
      className={classes}
      data-magnetic="true"
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onClick={onClick}
      {...rest}
    >
      {inner}
    </button>
  );
}
