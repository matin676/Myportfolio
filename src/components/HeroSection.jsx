import React, { useEffect, useState } from "react";
import { PROFILE } from "../data/portfolioData.js";
import { safeHref } from "../utils/url.js";
import MagneticButton from "./MagneticButton.jsx";

const CAREER_START_MS = new Date(2025, 0, 1, 0, 0, 0).getTime();
const MS_PER_YEAR = 365.2425 * 24 * 60 * 60 * 1000;

function getElapsedYears() {
  return Math.max(0, (Date.now() - CAREER_START_MS) / MS_PER_YEAR);
}

export default function HeroSection({
  onNavigate,
  onCopyEmail,
  copiedEmail,
  registerHeader,
  reducedMotion,
}) {
  const [displayYears, setDisplayYears] = useState(() =>
    reducedMotion ? getElapsedYears() : 0,
  );

  useEffect(() => {
    const target = getElapsedYears();
    if (reducedMotion) {
      setDisplayYears(target);
      return undefined;
    }

    let rafId = 0;
    const duration = 950;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayYears(target * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);

    const timer = window.setInterval(() => {
      setDisplayYears(getElapsedYears());
    }, 60000);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(timer);
    };
  }, [reducedMotion]);

  return (
    <section id="hero" className="hero-section" aria-labelledby="hero-heading">
      <div className="container">
        <div className="hero-grid">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              <span>{PROFILE.location} · Open Studio</span>
            </div>

            <h1 id="hero-heading" ref={registerHeader} className="hero-title" data-reveal="hero">
              {PROFILE.name}
              <span className="hero-title-accent">
                Creative &amp; Systems Engineer.
              </span>
            </h1>

            <p className="hero-subtitle" data-reveal="hero">
              <strong>{PROFILE.role}</strong> - {PROFILE.tagline}
            </p>

            {/* Kinetic SVG editorial rule & mask ornament */}
            <div
              style={{ marginBottom: "1.75rem", maxWidth: "460px" }}
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 460 36"
                fill="none"
                style={{ width: "100%", height: "auto", aspectRatio: "460 / 36", display: "block" }}
              >
                <defs>
                  <clipPath id="hero-kinetic-mask">
                    <rect x="0" y="6" width="460" height="24" rx="12" />
                  </clipPath>
                </defs>
                <g clipPath="url(#hero-kinetic-mask)">
                  <rect
                    x="0"
                    y="17"
                    width="460"
                    height="2"
                    fill="var(--hairline)"
                  />
                  <circle cx="14" cy="18" r="6" fill="var(--terracotta)" />
                  <rect
                    x="34"
                    y="12"
                    width="64"
                    height="12"
                    rx="6"
                    fill="var(--cobalt-soft)"
                    stroke="var(--cobalt)"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="110"
                    y="12"
                    width="42"
                    height="12"
                    rx="6"
                    fill="var(--ochre)"
                    fillOpacity="0.28"
                  />
                  <path
                    d="M168 18C184 8 200 28 216 18C232 8 248 28 264 18C280 8 296 28 312 18"
                    stroke="var(--ink)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <circle cx="336" cy="18" r="5" fill="var(--sage)" />
                  <text
                    x="352"
                    y="22"
                    fill="var(--ink-muted)"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    letterSpacing="1.4"
                  >
                    60FPS STUDIO
                  </text>
                </g>
              </svg>
            </div>

            <div className="hero-actions" data-reveal="hero">
              <MagneticButton
                variant="primary"
                reducedMotion={reducedMotion}
                onClick={() => onNavigate("projects")}
              >
                Explore Breakable Work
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

            <div className="hero-links-strip" data-reveal="hero">
              {PROFILE.links.map((link) => {
                const href = safeHref(link.href, { allowMailto: true });
                if (!href) return null;
                const isMail = href.startsWith("mailto:");
                return (
                  <a
                    key={link.label}
                    href={href}
                    target={isMail ? undefined : "_blank"}
                    rel={isMail ? undefined : "noopener noreferrer"}
                    className="tactile-tag"
                  >
                    <span>{link.label}</span>
                    <span style={{ color: "var(--ink-muted)" }}>
                      · {link.handle}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>

          <aside className="studio-card hero-studio-card" data-reveal="hero">
            <div className="eyebrow">
              <span
                className="eyebrow-dot"
                style={{ background: "var(--cobalt)" }}
              />
              <span>Interactive Physics Stage</span>
            </div>

            <p
              style={{
                margin: 0,
                fontSize: "0.95rem",
                lineHeight: 1.55,
                color: "var(--ink-muted)",
              }}
            >
              Move your pointer or touch to steer the translucent spheres, tap
              empty canvas space to release new ones, and scroll to fracture the
              3D monoliths between chapters.
            </p>

            <div className="hero-stat-row">
              <div className="hero-stat-box">
                <span className="hero-stat-value">TCS</span>
                <span className="hero-stat-label">ASE · GIFT City</span>
              </div>
              <div className="hero-stat-box">
                <span className="hero-stat-value">&lt; 1s</span>
                <span className="hero-stat-label">PostgreSQL Tuning</span>
              </div>
              <div className="hero-stat-box">
                <span className="hero-stat-value">8.10</span>
                <span className="hero-stat-label">CGPA · GEC Patan</span>
              </div>
              <div
                className="hero-stat-box"
                title="Working continuously since Jan 1, 2025"
              >
                <span
                  className="hero-stat-value"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {(Math.floor(displayYears * 10) / 10).toFixed(1)}+
                </span>
                <span className="hero-stat-label">Exp</span>
              </div>
            </div>

            <div
              className="scroll-bob"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingTop: "0.75rem",
                borderTop: "1px solid var(--hairline)",
                fontFamily: "var(--font-mono)",
                fontSize: "0.72rem",
                color: "var(--ink-muted)",
              }}
            >
              <span>SCROLL BREAKS THINGS ↓</span>
              <span>GLSL + LENIS</span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
