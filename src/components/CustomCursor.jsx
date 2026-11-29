import React, { useEffect, useRef } from 'react';

/**
 * Custom SVG pointer ring with velocity-responsive deformation,
 * magnetic hover expansion, and subtle click feedback.
 */
export default function CustomCursor({ reducedMotion }) {
  const ringRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer || reducedMotion) {
      document.body.classList.remove('has-custom-cursor');
      return undefined;
    }

    document.body.classList.add('has-custom-cursor');

    const pos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    const ring = { x: pos.x, y: pos.y, scale: 1, targetScale: 1 };
    let rafId = 0;

    const onMove = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      const target = e.target;
      const interactive = target && target.closest && target.closest('a, button, [data-magnetic]');
      ring.targetScale = interactive ? 1.55 : 1;
    };

    const onDown = () => {
      ring.targetScale = 0.72;
    };

    const onUp = () => {
      ring.targetScale = 1;
    };

    const loop = () => {
      const dx = pos.x - ring.x;
      const dy = pos.y - ring.y;
      ring.x += dx * 0.18;
      ring.y += dy * 0.18;
      ring.scale += (ring.targetScale - ring.scale) * 0.2;

      const speed = Math.min(Math.hypot(dx, dy) * 0.015, 0.35);
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const sx = ring.scale * (1 + speed);
      const sy = ring.scale * (1 - speed * 0.45);

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) rotate(${angle}deg) scale(${sx}, ${sy})`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    rafId = requestAnimationFrame(loop);

    return () => {
      document.body.classList.remove('has-custom-cursor');
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div className="custom-cursor-layer" aria-hidden="true">
      <svg
        ref={ringRef}
        className="custom-cursor-ring"
        viewBox="0 0 44 44"
        fill="none"
      >
        <circle
          cx="22"
          cy="22"
          r="18"
          stroke="var(--ink)"
          strokeWidth="1.25"
          strokeDasharray="6 4"
          strokeOpacity="0.72"
        />
        <circle cx="22" cy="4" r="2" fill="var(--terracotta)" />
      </svg>
      <div ref={dotRef} className="custom-cursor-dot" />
    </div>
  );
}
