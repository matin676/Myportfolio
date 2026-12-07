import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SECTIONS } from "./data/portfolioData.js";
import { createScrollController } from "./utils/scrollController.js";
import { copyTextToClipboard } from "./utils/clipboard.js";
import WebGLStage from "./components/WebGLStage.jsx";
import CustomCursor from "./components/CustomCursor.jsx";
import ScrollProgressHUD from "./components/ScrollProgressHUD.jsx";
import HeroSection from "./components/HeroSection.jsx";
import ExperienceSection from "./components/ExperienceSection.jsx";
import ProjectsSection from "./components/ProjectsSection.jsx";
import SkillsEducationSection from "./components/SkillsEducationSection.jsx";
import FooterSection from "./components/FooterSection.jsx";
import CaseStudyDrawer from "./components/CaseStudyDrawer.jsx";
import NotFoundPage from "./components/NotFoundPage.jsx";

gsap.registerPlugin(ScrollTrigger);

const THEME_STORAGE_KEY = "matin-portfolio-theme";
const HOME_TITLE =
  "Matin Imam - Creative & Systems Engineer | Java, Spring Boot, React, Three.js & GLSL";
const NOT_FOUND_TITLE = "404 - Matin Imam";

function isValidHomePath(pathname) {
  const clean = (pathname || "/").replace(/\/+$/, "") || "/";
  return clean === "/" || clean === "/index.html";
}

function getInitialMotionState() {
  if (typeof window === "undefined") {
    return { reduced: false, reason: null };
  }
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (prefersReduced) {
    return { reduced: true, reason: "reduced-motion" };
  }
  const lowCores =
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency <= 2;
  if (lowCores) {
    return { reduced: true, reason: "device" };
  }
  return { reduced: false, reason: null };
}

function getInitialTheme() {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Ignore storage read errors
  }
  return "light";
}

export default function App() {
  const webglRef = useRef(null);
  const scrollCtrlRef = useRef(null);
  const compassControlRef = useRef(null);
  const activeSectionRef = useRef(0);
  const headerElsRef = useRef([]);
  const lastCopyRef = useRef(0);
  const toastTimerRef = useRef(0);
  const copiedTimerRef = useRef(0);

  const initialMotion = useRef(getInitialMotionState()).current;
  const [reducedMotion, setReducedMotion] = useState(initialMotion.reduced);
  const [liteReason, setLiteReason] = useState(initialMotion.reason);
  const [autoLiteBannerOpen, setAutoLiteBannerOpen] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);
  const [pathname, setPathname] = useState(() =>
    typeof window === "undefined" ? "/" : window.location.pathname,
  );
  const [activeSection, setActiveSection] = useState(0);
  const [toastMsg, setToastMsg] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const isNotFound = !isValidHomePath(pathname);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(""), 2500);
  }, []);

  const registerHeader = useCallback((el) => {
    if (el && !headerElsRef.current.includes(el)) {
      headerElsRef.current.push(el);
      if (webglRef.current) {
        webglRef.current.registerHeaderElements(headerElsRef.current);
      }
    }
  }, []);

  // Sync browser History API navigation (back/forward)
  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Update document <title> and robots meta cleanly for 404 vs Home
  useEffect(() => {
    document.title = isNotFound ? NOT_FOUND_TITLE : HOME_TITLE;
    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) {
      robotsMeta.setAttribute(
        "content",
        isNotFound ? "noindex, nofollow" : "index, follow",
      );
    }
    if (isNotFound) {
      setSelectedProject(null);
      window.scrollTo(0, 0);
    }
  }, [isNotFound]);

  // Apply theme to DOM, meta theme-color, and running WebGL scene smoothly
  useEffect(() => {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", isDark ? "#121214" : "#F7F5F0");
    }
    if (webglRef.current) {
      webglRef.current.setTheme(isDark);
    }
  }, [theme]);

  // React to live OS prefers-reduced-motion changes
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = (e) => {
      setReducedMotion(e.matches);
      setLiteReason(e.matches ? "reduced-motion" : null);
      webglRef.current?.setReducedMotion(e.matches, { manual: false });
      scrollCtrlRef.current?.setReducedMotion(e.matches);
    };
    mq.addEventListener("change", onMotionChange);
    return () => mq.removeEventListener("change", onMotionChange);
  }, []);

  // Initialize Lenis smooth scroll & GSAP editorial reveals
  useEffect(() => {
    const scrollCtrl = createScrollController({
      reducedMotion: initialMotion.reduced,
      onScrollUpdate: (state) => {
        webglRef.current?.setScrollState(state);
        compassControlRef.current?.setProgress(state.progress);

        const idx = Math.min(
          SECTIONS.length - 1,
          Math.max(0, Math.round(state.progress * (SECTIONS.length - 1))),
        );
        if (idx !== activeSectionRef.current) {
          activeSectionRef.current = idx;
          setActiveSection(idx);
        }
      },
    });
    scrollCtrlRef.current = scrollCtrl;

    const syncTicker = () => {
      webglRef.current?.setScrollState(scrollCtrl.state);
    };
    gsap.ticker.add(syncTicker);

    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
      gsap.ticker.remove(syncTicker);
      scrollCtrl.destroy();
      scrollCtrlRef.current = null;
    };
  }, [initialMotion.reduced]);

  // Run section reveal animations whenever Home view mounts
  useEffect(() => {
    if (isNotFound || initialMotion.reduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('[data-reveal="hero"]', {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
      });

      gsap.utils.toArray('[data-reveal="section"]').forEach((el) => {
        gsap.from(el, {
          y: 34,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });

      ScrollTrigger.refresh();
    });

    return () => ctx.revert();
  }, [isNotFound, initialMotion.reduced]);

  // Pause Lenis background scroll while Case Study drawer is open
  useEffect(() => {
    scrollCtrlRef.current?.setPaused(Boolean(selectedProject));
  }, [selectedProject]);

  const handleAutoLite = useCallback(() => {
    setReducedMotion(true);
    setLiteReason("auto-fps");
    setAutoLiteBannerOpen(true);
    scrollCtrlRef.current?.setReducedMotion(true);
  }, []);

  const handleRestoreFullQuality = useCallback(() => {
    setReducedMotion(false);
    setLiteReason(null);
    setAutoLiteBannerOpen(false);
    webglRef.current?.setReducedMotion(false, { manual: true });
    scrollCtrlRef.current?.setReducedMotion(false);
    showToast("Restored full 3D quality");
  }, [showToast]);

  const handleNavigate = useCallback(
    (sectionId) => {
      if (isNotFound) {
        const targetHash =
          sectionId && sectionId !== "hero" ? `/#${sectionId}` : "/";
        window.history.pushState({}, "", targetHash);
        setPathname("/");
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            if (sectionId && sectionId !== "hero") {
              scrollCtrlRef.current?.scrollToSection(sectionId);
            } else {
              window.scrollTo(0, 0);
            }
          });
        });
        return;
      }

      if (scrollCtrlRef.current) {
        scrollCtrlRef.current.scrollToSection(sectionId);
      } else {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: "smooth" });
      }
    },
    [isNotFound],
  );

  const handleToggleReducedMotion = useCallback(() => {
    setReducedMotion((prev) => {
      const next = !prev;
      setLiteReason(next ? "manual" : null);
      if (!next) {
        setAutoLiteBannerOpen(false);
      }
      webglRef.current?.setReducedMotion(next, { manual: true });
      scrollCtrlRef.current?.setReducedMotion(next);
      return next;
    });
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const handleSpawnBurst = useCallback(() => {
    webglRef.current?.triggerBurstAtCenter();
  }, []);

  const handleTriggerNotFoundFracture = useCallback(() => {
    webglRef.current?.triggerNotFoundFracture();
  }, []);

  const handleCopyEmail = useCallback(
    async (email) => {
      const now = performance.now();
      if (now - lastCopyRef.current < 600) return;
      lastCopyRef.current = now;

      const ok = await copyTextToClipboard(email);
      if (ok) {
        setCopiedEmail(true);
        if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = window.setTimeout(
          () => setCopiedEmail(false),
          2000,
        );
        showToast(`Copied ${email} to clipboard`);
      } else {
        showToast(`Email: ${email}`);
      }
    },
    [showToast],
  );

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <WebGLStage
        reducedMotion={reducedMotion}
        isDark={theme === "dark"}
        notFoundMode={isNotFound}
        headerElementsRef={headerElsRef}
        webglRef={webglRef}
        onAutoLite={handleAutoLite}
      />

      <CustomCursor reducedMotion={reducedMotion} />

      <ScrollProgressHUD
        compassControlRef={compassControlRef}
        activeSection={activeSection}
        isNotFound={isNotFound}
        onNavigate={handleNavigate}
        reducedMotion={reducedMotion}
        liteReason={liteReason}
        onToggleReducedMotion={handleToggleReducedMotion}
        onSpawnBurst={handleSpawnBurst}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main id="main-content" className="portfolio-shell">
        {isNotFound ? (
          <NotFoundPage
            pathname={pathname}
            onGoHome={handleNavigate}
            onCopyEmail={handleCopyEmail}
            copiedEmail={copiedEmail}
            onTriggerFracture={handleTriggerNotFoundFracture}
            registerHeader={registerHeader}
            reducedMotion={reducedMotion}
          />
        ) : (
          <>
            <HeroSection
              onNavigate={handleNavigate}
              onCopyEmail={handleCopyEmail}
              copiedEmail={copiedEmail}
              registerHeader={registerHeader}
              reducedMotion={reducedMotion}
            />
            <ExperienceSection registerHeader={registerHeader} />
            <ProjectsSection
              registerHeader={registerHeader}
              reducedMotion={reducedMotion}
              onSelectProject={setSelectedProject}
            />
            <SkillsEducationSection registerHeader={registerHeader} />
            <FooterSection
              registerHeader={registerHeader}
              onNavigate={handleNavigate}
              reducedMotion={reducedMotion}
            />
          </>
        )}
      </main>

      <CaseStudyDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      {autoLiteBannerOpen && reducedMotion && (
        <div className="auto-lite-banner" role="status" aria-live="polite">
          <span
            className="eyebrow-dot"
            style={{ background: "var(--ochre)" }}
          />
          <span>Lite Mode enabled for smooth FPS</span>
          <button
            type="button"
            className="hud-pill-btn"
            style={{ minWidth: "auto", padding: "0.32rem 0.7rem" }}
            onClick={handleRestoreFullQuality}
          >
            Restore Full Quality
          </button>
          <button
            type="button"
            className="auto-lite-dismiss"
            aria-label="Dismiss Lite Mode notice"
            onClick={() => setAutoLiteBannerOpen(false)}
          >
            ×
          </button>
        </div>
      )}

      {toastMsg && (
        <div className="studio-toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </>
  );
}
