import React from 'react';
import { PROFILE } from '../data/portfolioData.js';
import { safeHref } from '../utils/url.js';
import MagneticButton from './MagneticButton.jsx';

export default function FooterSection({
  registerHeader,
  reducedMotion,
}) {
  return (
    <footer id="contact" className="footer-section" aria-labelledby="contact-heading">
      <div className="container">
        <div className="studio-card footer-card" data-reveal="section">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-dot" style={{ background: 'var(--ochre)' }} aria-hidden="true" />
              <span>05 / Open for Collaboration</span>
            </div>
            <h2
              id="contact-heading"
              ref={registerHeader}
              className="section-title"
              style={{ marginTop: '0.65rem', maxWidth: '16ch' }}
            >
              Let&apos;s build something <span className="serif-italic">tactile</span> together.
            </h2>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '0.9rem',
            }}
          >
            <MagneticButton
              href={`mailto:${PROFILE.email}`}
              variant="primary"
              reducedMotion={reducedMotion}
            >
              Email {PROFILE.email}
            </MagneticButton>

            <MagneticButton
              href={PROFILE.cvUrl}
              external
              variant="secondary"
              reducedMotion={reducedMotion}
            >
              View / Download CV
            </MagneticButton>
          </div>

          <div className="hero-links-strip">
            {PROFILE.links.map((link) => {
              const href = safeHref(link.href, { allowMailto: true });
              if (!href) return null;
              const isMail = href.startsWith('mailto:');
              return (
                <a
                  key={link.label}
                  href={href}
                  target={isMail ? undefined : '_blank'}
                  rel={isMail ? undefined : 'noopener noreferrer'}
                  className="tactile-tag"
                >
                  <span>{link.label}</span>
                  <span style={{ color: 'var(--ink-muted)' }}>↗</span>
                </a>
              );
            })}
          </div>

          <div className="footer-bottom-bar">
            <span>
              © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}
            </span>
            <span>Java · Three.js · Custom GLSL · GSAP · Lenis</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
