import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Integrates Lenis smooth inertia scrolling with GSAP ScrollTrigger
 * and exposes normalized scroll progress + smoothed velocity for WebGL uniforms.
 */
export function createScrollController({
  reducedMotion = false,
  onScrollUpdate,
} = {}) {
  let isReduced = reducedMotion;

  const lenis = new Lenis({
    duration: reducedMotion ? 0.4 : 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: !reducedMotion,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.25,
  });

  const state = {
    progress: 0,
    velocity: 0,
    smoothedVelocity: 0,
    activeSection: 0,
  };

  lenis.on('scroll', ({ scroll, limit, velocity }) => {
    ScrollTrigger.update();
    const maxScroll = Math.max(limit || document.documentElement.scrollHeight - window.innerHeight, 1);
    state.progress = Math.min(Math.max(scroll / maxScroll, 0), 1);
    state.velocity = velocity || 0;
    if (onScrollUpdate) {
      onScrollUpdate(state);
    }
  });

  const tick = (time) => {
    lenis.raf(time * 1000);
    state.smoothedVelocity += (state.velocity * 0.045 - state.smoothedVelocity) * 0.12;
  };

  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    lenis.scrollTo(el, {
      offset: -24,
      duration: isReduced ? 0.25 : 1.25,
    });
  };

  const scrollToTop = () => {
    if (isReduced) {
      lenis.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
    } else {
      lenis.scrollTo(0, { duration: 1.15 });
    }
  };

  const setReducedMotion = (reduced) => {
    isReduced = reduced;
    lenis.options.smoothWheel = !reduced;
    lenis.options.duration = reduced ? 0.35 : 1.15;
  };

  const setPaused = (paused) => {
    if (paused) {
      lenis.stop();
    } else {
      lenis.start();
      lenis.resize();
    }
  };

  const refresh = () => {
    lenis.resize();
    ScrollTrigger.refresh(true);
  };

  let resizeObserver = null;
  let refreshDebounceTimer = 0;

  if (typeof ResizeObserver !== 'undefined') {
    const scheduleResizeSync = () => {
      lenis.resize();
      if (refreshDebounceTimer) {
        window.clearTimeout(refreshDebounceTimer);
      }
      refreshDebounceTimer = window.setTimeout(() => {
        refreshDebounceTimer = 0;
        lenis.resize();
        ScrollTrigger.refresh();
      }, 120);
    };

    resizeObserver = new ResizeObserver(scheduleResizeSync);
    if (document.body) {
      resizeObserver.observe(document.body);
    }
    const mainEl = document.getElementById('main-content');
    if (mainEl) {
      resizeObserver.observe(mainEl);
    }
  }

  const destroy = () => {
    if (refreshDebounceTimer) {
      window.clearTimeout(refreshDebounceTimer);
    }
    resizeObserver?.disconnect();
    gsap.ticker.remove(tick);
    lenis.destroy();
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  };

  return {
    lenis,
    state,
    scrollToSection,
    scrollToTop,
    setReducedMotion,
    setPaused,
    refresh,
    destroy,
  };
}
