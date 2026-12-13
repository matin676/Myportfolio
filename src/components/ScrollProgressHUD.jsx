import React, { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { SECTIONS } from "../data/portfolioData.js";

/**
 * Top studio navigation bar with GPU-composited sliding active indicator,
 * theme toggle, Lite Mode toggle, Burst pill, and bottom-right SVG compass.
 */
export default function ScrollProgressHUD({
  compassControlRef,
  activeSection,
  isNotFound = false,
  onNavigate,
  reducedMotion,
  liteReason,
  onToggleReducedMotion,
  onSpawnBurst,
  theme,
  onToggleTheme,
}) {
  const navRef = useRef(null);
  const indicatorRef = useRef(null);
  const btnRefs = useRef([]);
  const burstLastClickRef = useRef(0);
  const arcRef = useRef(null);
  const pctRef = useRef(null);
  const lastProgressRef = useRef(0);

  const updateIndicator = useCallback(() => {
    const indicator = indicatorRef.current;
    const btn = isNotFound ? null : btnRefs.current[activeSection];
    if (!indicator || !btn || !btn.offsetWidth) {
      if (indicator) indicator.style.opacity = "0";
      return;
    }

    const left = btn.offsetLeft;
    const scaleX = btn.offsetWidth / 100;
    indicator.style.opacity = "1";
    indicator.style.transform = `translate3d(${left}px, 0, 0) scaleX(${scaleX.toFixed(4)})`;
  }, [activeSection, isNotFound]);

  useLayoutEffect(() => {
    updateIndicator();
  }, [updateIndicator]);

  useEffect(() => {
    window.addEventListener("resize", updateIndicator, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateIndicator).catch(() => {});
    }
    return () => window.removeEventListener("resize", updateIndicator);
  }, [updateIndicator]);

  const handlePillMove = (e) => {
    if (reducedMotion) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = Math.max(
      -4,
      Math.min(4, ((e.clientX - rect.left) / rect.width - 0.5) * 8),
    );
    const y = Math.max(
      -3,
      Math.min(3, ((e.clientY - rect.top) / rect.height - 0.5) * 6),
    );
    el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  };

  const handlePillLeave = (e) => {
    e.currentTarget.style.transform = "";
  };

  const handleBurstClick = () => {
    const now = performance.now();
    if (now - burstLastClickRef.current < 280) return;
    burstLastClickRef.current = now;
    onSpawnBurst();
  };

  const isDark = theme === "dark";
  const current = SECTIONS[activeSection] || SECTIONS[0];
  const radius = 15;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    if (!compassControlRef) return undefined;
    compassControlRef.current = {
      setProgress: (progress) => {
        lastProgressRef.current = progress;
        if (arcRef.current) {
          arcRef.current.style.strokeDashoffset = `${circumference * (1 - progress)}`;
        }
        if (pctRef.current) {
          pctRef.current.textContent = `${Math.round(progress * 100)}%`;
        }
      },
    };
    return () => {
      if (compassControlRef.current) {
        compassControlRef.current = null;
      }
    };
  }, [compassControlRef, circumference]);

  const initialPct = Math.round(lastProgressRef.current * 100);
  const initialOffset = circumference * (1 - lastProgressRef.current);

  return (
    <>
      <header className="studio-hud-bar" role="banner">
        <a
          href="#hero"
          className="hud-brand"
          aria-label="Matin Imam - Return to Studio Hero"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("hero");
          }}
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
          >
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
          <span>Matin Imam</span>
        </a>

        <nav ref={navRef} className="hud-nav" aria-label="Portfolio sections">
          <span
            ref={indicatorRef}
            className="hud-nav-indicator"
            aria-hidden="true"
          />
          {SECTIONS.map((sec, idx) => (
            <button
              key={sec.id}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              className={`hud-nav-btn ${!isNotFound && activeSection === idx ? "is-active" : ""}`}
              onMouseMove={handlePillMove}
              onMouseLeave={handlePillLeave}
              onClick={() => onNavigate(sec.id)}
            >
              {sec.label}
            </button>
          ))}
        </nav>

        <div className="hud-controls">
          <button
            type="button"
            className="hud-pill-btn"
            onMouseMove={handlePillMove}
            onMouseLeave={handlePillLeave}
            onClick={handleBurstClick}
            aria-label="Release interactive 3D spheres"
            title="Gently release translucent 3D spheres"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="5.5"
                cy="6"
                r="3.2"
                fill="var(--terracotta)"
                fillOpacity="0.72"
                stroke="var(--ink)"
                strokeWidth="0.9"
              />
              <circle
                cx="11"
                cy="10.5"
                r="2.6"
                fill="var(--cobalt)"
                fillOpacity="0.72"
                stroke="var(--ink)"
                strokeWidth="0.9"
              />
              <circle
                cx="11.5"
                cy="4.5"
                r="1.8"
                fill="var(--sage)"
                fillOpacity="0.75"
                stroke="var(--ink)"
                strokeWidth="0.9"
              />
            </svg>
            <span>Burst</span>
          </button>

          <button
            type="button"
            className={`hud-pill-btn hud-pill-btn--lite ${reducedMotion ? "is-on" : ""}`}
            onMouseMove={handlePillMove}
            onMouseLeave={handlePillLeave}
            onClick={onToggleReducedMotion}
            aria-pressed={reducedMotion}
            aria-label={
              reducedMotion ? "Disable Lite Mode" : "Enable Lite Mode"
            }
            title={
              liteReason === "auto-fps"
                ? "Lite Mode enabled automatically for smooth frame rates (click to override)"
                : "Toggle lightweight / reduced motion mode"
            }
          >
            <span>
              {reducedMotion
                ? liteReason === "auto-fps"
                  ? "Lite: Auto"
                  : "Lite: On"
                : "Lite Mode"}
            </span>
          </button>

          <button
            type="button"
            className={`hud-pill-btn hud-pill-btn--theme ${isDark ? "is-on" : ""}`}
            onMouseMove={handlePillMove}
            onMouseLeave={handlePillLeave}
            onClick={onToggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? "Switch to Light mode" : "Switch to Dark mode"}
            title={
              isDark
                ? "Switch to sunlit light theme"
                : "Switch to warm charcoal dark theme"
            }
          >
            {isDark ? (
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="8"
                  cy="8"
                  r="3.2"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <path
                  d="M8 1.5V3M8 13V14.5M1.5 8H3M13 8H14.5M3.4 3.4L4.5 4.5M11.5 11.5L12.6 12.6M12.6 3.4L11.5 4.5M4.5 11.5L3.4 12.6"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M13.2 9.8A5.4 5.4 0 0 1 6.2 2.8a5.5 5.5 0 1 0 7 7Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            <span>{isDark ? "Light" : "Dark"}</span>
          </button>
        </div>
      </header>

      <aside
        className="compass-progress"
        aria-label="Scroll progress indicator"
        aria-live="off"
      >
        <svg
          width="38"
          height="38"
          viewBox="0 0 38 38"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="19"
            cy="19"
            r={radius}
            stroke="var(--border-subtle)"
            strokeWidth="2.5"
          />
          <circle
            ref={arcRef}
            cx="19"
            cy="19"
            r={radius}
            stroke={current.color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={initialOffset}
            transform="rotate(-90 19 19)"
          />
          <circle cx="19" cy="19" r="3" fill="var(--ink)" />
        </svg>
        <div style={{ lineHeight: 1.15, fontVariantNumeric: "tabular-nums" }}>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.7rem",
              fontWeight: 600,
              color: "var(--ink)",
            }}
          >
            {isNotFound ? (
              "404 · Off Map"
            ) : (
              <>
                <span ref={pctRef}>{initialPct}%</span> ·{" "}
                {current.label.split(" / ")[1]}
              </>
            )}
          </div>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.62rem",
              color: "var(--ink-muted)",
            }}
          >
            {isNotFound ? "Lost Route" : current.pigment}
          </div>
        </div>
      </aside>
    </>
  );
}
