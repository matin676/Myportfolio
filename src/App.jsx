import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SECTIONS } from "./data/portfolioData.js";
import { createScrollController } from "./utils/scrollController.js";
import { copyTextToClipboard } from "./utils/clipboard.js";
import { registerPortfolioWebMcpTools } from "./utils/webMcp.js";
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
import LoadingScreen from "./components/LoadingScreen.jsx";
import BackToTopButton from "./components/BackToTopButton.jsx";

gsap.registerPlugin(ScrollTrigger);

const THEME_STORAGE_KEY = "matin-portfolio-theme";
const BOOT_SESSION_KEY = "matin-portfolio-booted";
const HOME_TITLE =
  "Matin Imam - Creative & Systems Engineer | Java, Spring Boot, React, Three.js & GLSL";
const NOT_FOUND_TITLE = "404 - Matin Imam";

function hasBootedThisSession() {
  if (typeof window === "undefined") return true;
  try {
    return window.sessionStorage.getItem(BOOT_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function markBootedThisSession() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(BOOT_SESSION_KEY, "1");
  } catch {
    // Ignore sessionStorage errors
  }
}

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
  const backToTopControlRef = useRef(null);
  const activeSectionRef = useRef(0);
  const headerElsRef = useRef([]);
  const lastCopyRef = useRef(0);
  const toastTimerRef = useRef(0);
  const copiedTimerRef = useRef(0);

  const logBootDiagnostics = useCallback((phase) => {
    if (!import.meta.env.DEV) return;
    const mountedSections = document.querySelectorAll(
      "main section, main footer",
    ).length;
    console.log(`[Portfolio Boot:${phase}]`, {
      scrollHeight: document.documentElement.scrollHeight,
      bodyOverflowY: window.getComputedStyle(document.body).overflowY,
      lenisLimit: scrollCtrlRef.current?.lenis?.limit ?? null,
      mountedSections,
    });
  }, []);

  const initialMotion = useRef(getInitialMotionState()).current;
  const initialPathname = useRef(
    typeof window === "undefined" ? "/" : window.location.pathname,
  ).current;
  const initialShouldLoad = useRef(
    isValidHomePath(initialPathname) && !hasBootedThisSession(),
  ).current;

  const [reducedMotion, setReducedMotion] = useState(initialMotion.reduced);
  const [liteReason, setLiteReason] = useState(initialMotion.reason);
  const [autoLiteBannerOpen, setAutoLiteBannerOpen] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);
  const [pathname, setPathname] = useState(initialPathname);
  const [activeSection, setActiveSection] = useState(0);
  const [toastMsg, setToastMsg] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // Hero-ready first-load splash state
  const [loaderMounted, setLoaderMounted] = useState(initialShouldLoad);
  const [loaderLeaving, setLoaderLeaving] = useState(false);
  const [loaderProgress, setLoaderProgress] = useState(
    initialShouldLoad ? 14 : 100,
  );
  const [loaderLabel, setLoaderLabel] = useState("Preparing typography…");
  const [fontsSettled, setFontsSettled] = useState(!initialShouldLoad);
  const [webglSettled, setWebglSettled] = useState(!initialShouldLoad);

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

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const scrollCtrl = createScrollController({
      reducedMotion: initialMotion.reduced,
      onScrollUpdate: (state) => {
        webglRef.current?.setScrollState(state);
        compassControlRef.current?.setProgress(state.progress);
        backToTopControlRef.current?.setProgress(
          state.progress,
          window.scrollY || 0,
        );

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

    if (loaderMounted) {
      scrollCtrl.setPaused(true);
    }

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

  // Resilient section reveals: starts after preloader exits and never strands elements at opacity: 0
  useEffect(() => {
    if (isNotFound || loaderMounted) return undefined;

    const sectionNodes = Array.from(
      document.querySelectorAll('[data-reveal="section"]'),
    );

    const ensureVisibleNow = (el) => {
      if (!el || el.dataset.revealed === "1") return;
      el.dataset.revealed = "1";
      if (reducedMotion) {
        gsap.set(el, { opacity: 1, y: 0, clearProps: "transform,opacity" });
        return;
      }
      gsap.fromTo(
        el,
        { y: 24, opacity: 0.01 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );
    };

    const sweepViewport = () => {
      const cutoff = window.innerHeight * 0.96;
      for (let i = 0; i < sectionNodes.length; i++) {
        const el = sectionNodes[i];
        if (el.dataset.revealed === "1") continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= cutoff) {
          ensureVisibleNow(el);
        }
      }
    };

    const ctx = gsap.context(() => {
      if (!reducedMotion) {
        gsap.fromTo(
          '[data-reveal="hero"]',
          { y: 18, opacity: 0.01 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.06,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
        );
      }

      sectionNodes.forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 95%",
          once: true,
          onEnter: () => ensureVisibleNow(el),
          onEnterBack: () => ensureVisibleNow(el),
        });
      });
    });

    // IntersectionObserver + scroll fallback so rapid jumps never leave sections hidden
    let observer = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          for (let i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) {
              ensureVisibleNow(entries[i].target);
              observer?.unobserve(entries[i].target);
            }
          }
        },
        { rootMargin: "0px 0px -4% 0px", threshold: 0.01 },
      );
      sectionNodes.forEach((el) => observer.observe(el));
    }

    const onScrollSweep = () => sweepViewport();
    window.addEventListener("scroll", onScrollSweep, { passive: true });

    // Resume Lenis, resize bounds, and refresh ScrollTrigger after preloader unmount
    scrollCtrlRef.current?.setPaused(Boolean(selectedProject));
    let rafId = window.requestAnimationFrame(() => {
      scrollCtrlRef.current?.refresh();
      sweepViewport();
    });
    const postExitTimer = window.setTimeout(() => {
      scrollCtrlRef.current?.refresh();
      sweepViewport();
    }, 140);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(postExitTimer);
      window.removeEventListener("scroll", onScrollSweep);
      observer?.disconnect();
      ctx.revert();
      sectionNodes.forEach((el) => {
        el.style.opacity = "";
        el.style.transform = "";
      });
    };
  }, [isNotFound, loaderMounted, reducedMotion]);

  // Pause Lenis background scroll while Case Study drawer or first-load splash is open
  useEffect(() => {
    const locked = Boolean(selectedProject) || loaderMounted;
    scrollCtrlRef.current?.setPaused(locked);
    document.documentElement.classList.toggle("is-boot-locked", loaderMounted);

    let rafId = 0;
    if (!loaderMounted) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      if (!selectedProject) {
        rafId = window.requestAnimationFrame(() => {
          scrollCtrlRef.current?.setPaused(false);
          scrollCtrlRef.current?.refresh();
          logBootDiagnostics("after-exit");
        });
      }
    } else {
      logBootDiagnostics("before-exit");
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.documentElement.classList.remove("is-boot-locked");
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [selectedProject, loaderMounted, logBootDiagnostics]);

  // Mark session booted if landing directly on 404 so returning to / never replays loader
  useEffect(() => {
    if (!initialShouldLoad) {
      markBootedThisSession();
    }
  }, [initialShouldLoad]);

  // Milestone 1: Font readiness + 4.5s safety bypass
  useEffect(() => {
    if (!loaderMounted) return undefined;

    let cancelled = false;
    const markFonts = () => {
      if (!cancelled) setFontsSettled(true);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(markFonts, markFonts);
    } else {
      markFonts();
    }

    const safetyTimer = window.setTimeout(() => {
      if (cancelled) return;
      setFontsSettled(true);
      setWebglSettled(true);
    }, 4500);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, [loaderMounted]);

  // Update progress milestones & dismiss after 2 settled rAFs with Hero layout in place
  useEffect(() => {
    if (!loaderMounted || loaderLeaving) return undefined;

    if (fontsSettled && !webglSettled) {
      setLoaderProgress(46);
      setLoaderLabel("Warming 3D shaders…");
      return undefined;
    }

    if (!fontsSettled && webglSettled) {
      setLoaderProgress(58);
      setLoaderLabel("Settling display fonts…");
      return undefined;
    }

    if (!fontsSettled || !webglSettled) {
      return undefined;
    }

    setLoaderProgress(88);
    setLoaderLabel("Settling opening frame…");

    let raf1 = 0;
    let raf2 = 0;
    let cancelled = false;

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (cancelled) return;
        const heroEl = document.getElementById("hero");
        if (heroEl) {
          heroEl.getBoundingClientRect();
        }
        setLoaderProgress(100);
        setLoaderLabel("Ready");
        markBootedThisSession();
        setLoaderLeaving(true);
      });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [loaderMounted, loaderLeaving, fontsSettled, webglSettled]);

  // Unmount preloader DOM cleanly once exit transition finishes (never canceled by loaderLeaving update)
  useEffect(() => {
    if (!loaderMounted || !loaderLeaving) return undefined;

    const fadeMs = reducedMotion ? 140 : 420;
    const dismissTimer = window.setTimeout(() => {
      setLoaderMounted(false);
      if (document.activeElement === document.body) {
        document.getElementById("main-content")?.focus({ preventScroll: true });
      }
    }, fadeMs);

    return () => {
      window.clearTimeout(dismissTimer);
    };
  }, [loaderMounted, loaderLeaving, reducedMotion]);

  const handleWebGLReady = useCallback(() => {
    setWebglSettled(true);
  }, []);

  const handleSkipLoader = useCallback(() => {
    setFontsSettled(true);
    setWebglSettled(true);
    setLoaderProgress(100);
    setLoaderLabel("Ready");
    markBootedThisSession();
    setLoaderLeaving(true);
  }, []);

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

  const handleScrollToTop = useCallback(() => {
    if (scrollCtrlRef.current) {
      scrollCtrlRef.current.scrollToTop();
    } else {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
  }, [reducedMotion]);

  // Register guarded WebMCP tools when browser exposes modelContext
  useEffect(() => {
    return registerPortfolioWebMcpTools({
      onNavigate: handleNavigate,
      onOpenProject: setSelectedProject,
      onSetTheme: (mode) => {
        setTheme((prev) => {
          const next =
            mode === "toggle" ? (prev === "dark" ? "light" : "dark") : mode;
          if (next !== "light" && next !== "dark") return prev;
          try {
            window.localStorage.setItem(THEME_STORAGE_KEY, next);
          } catch {
            // Ignore storage write errors
          }
          return next;
        });
      },
      onSetReducedMotion: (mode) => {
        setReducedMotion((prev) => {
          const next = mode === "toggle" ? !prev : mode === "on";
          setLiteReason(next ? "manual" : null);
          if (!next) setAutoLiteBannerOpen(false);
          webglRef.current?.setReducedMotion(next, { manual: true });
          scrollCtrlRef.current?.setReducedMotion(next);
          return next;
        });
      },
    });
  }, [handleNavigate]);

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
        onReady={handleWebGLReady}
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

      <main id="main-content" tabIndex={-1} className="portfolio-shell">
        {isNotFound ? (
          <NotFoundPage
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
              reducedMotion={reducedMotion}
            />
          </>
        )}
      </main>

      <BackToTopButton
        controlRef={backToTopControlRef}
        hidden={Boolean(selectedProject) || loaderMounted || isNotFound}
        onScrollTop={handleScrollToTop}
        reducedMotion={reducedMotion}
      />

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

      {loaderMounted && (
        <LoadingScreen
          progress={loaderProgress}
          statusLabel={loaderLabel}
          leaving={loaderLeaving}
          reducedMotion={reducedMotion}
          onSkip={handleSkipLoader}
        />
      )}
    </>
  );
}
