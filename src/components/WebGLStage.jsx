import React, { useEffect, useRef, useState } from 'react';
import { WebGLManager } from '../webgl/WebGLManager.js';

class WebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function WebGLCanvasHost({
  reducedMotion,
  isDark,
  notFoundMode,
  headerElementsRef,
  webglRef,
  onAutoLite,
  onContextLost,
  onContextRestored,
  onSceneError,
  onReady,
}) {
  const hostRef = useRef(null);
  const initialReducedRef = useRef(reducedMotion);
  const initialDarkRef = useRef(isDark);
  const initialNotFoundRef = useRef(notFoundMode);
  const callbacksRef = useRef({
    onAutoLite,
    onContextLost,
    onContextRestored,
    onSceneError,
    onReady,
  });
  callbacksRef.current = {
    onAutoLite,
    onContextLost,
    onContextRestored,
    onSceneError,
    onReady,
  };

  const [renderCrash, setRenderCrash] = useState(null);

  if (renderCrash) {
    throw renderCrash;
  }

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let manager = null;
    try {
      manager = new WebGLManager(host, {
        reducedMotion: initialReducedRef.current,
        isDark: initialDarkRef.current,
        notFoundMode: initialNotFoundRef.current,
        onAutoLite: () => callbacksRef.current.onAutoLite?.(),
        onContextLost: () => callbacksRef.current.onContextLost?.(),
        onContextRestored: () => callbacksRef.current.onContextRestored?.(),
        onReady: () => callbacksRef.current.onReady?.(),
        onError: (err) => {
          callbacksRef.current.onSceneError?.(err);
          setRenderCrash(err instanceof Error ? err : new Error('WebGL render error'));
        },
      });
      manager.registerHeaderElements(headerElementsRef.current);
      webglRef.current = manager;
    } catch (err) {
      callbacksRef.current.onSceneError?.(err);
      setRenderCrash(err instanceof Error ? err : new Error('WebGL initialization failed'));
    }

    return () => {
      if (manager) {
        manager.dispose();
      }
      if (webglRef.current === manager) {
        webglRef.current = null;
      }
    };
  }, [headerElementsRef, webglRef]);

  return <div ref={hostRef} className="webgl-stage" aria-hidden="true" />;
}

/**
 * Dedicated WebGL stage with React Error Boundary + context-loss recovery banner.
 * Keeps all foreground portfolio sections accessible if WebGL fails or GPU context drops.
 */
export default function WebGLStage({
  reducedMotion,
  isDark,
  notFoundMode = false,
  headerElementsRef,
  webglRef,
  onAutoLite,
  onReady,
}) {
  const [retryKey, setRetryKey] = useState(0);
  const [status, setStatus] = useState('active'); // 'active' | 'context-lost' | 'error'

  useEffect(() => {
    webglRef.current?.setNotFoundMode(notFoundMode);
  }, [notFoundMode, webglRef]);

  const handleRetry = () => {
    setStatus('active');
    setRetryKey((k) => k + 1);
  };

  const fallbackUI = (
    <div className="webgl-fallback-pill" role="status" aria-live="polite">
      <span className="eyebrow-dot" style={{ background: 'var(--ochre)' }} />
      <span>
        {status === 'context-lost'
          ? '3D GPU context paused'
          : '3D canvas unavailable on this device'}
      </span>
      <button type="button" className="hud-pill-btn" onClick={handleRetry}>
        Retry / Reload 3D Scene
      </button>
    </div>
  );

  return (
    <>
      <WebGLErrorBoundary resetKey={retryKey} fallback={fallbackUI}>
        <WebGLCanvasHost
          key={retryKey}
          reducedMotion={reducedMotion}
          isDark={isDark}
          notFoundMode={notFoundMode}
          headerElementsRef={headerElementsRef}
          webglRef={webglRef}
          onAutoLite={onAutoLite}
          onContextLost={() => setStatus('context-lost')}
          onContextRestored={() => setStatus('active')}
          onReady={() => onReady?.()}
          onSceneError={() => {
            setStatus('error');
            onReady?.();
          }}
        />
      </WebGLErrorBoundary>

      {status === 'context-lost' && fallbackUI}
    </>
  );
}
