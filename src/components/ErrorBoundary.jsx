import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error('Portfolio runtime error:', error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          style={{
            minHeight: '100vh',
            display: 'grid',
            placeItems: 'center',
            padding: '2rem',
            background: 'var(--bg-cream)',
            color: 'var(--ink)',
            fontFamily: 'var(--font-sans)',
            textAlign: 'center',
          }}
        >
          <div style={{ maxWidth: '440px' }}>
            <h1 style={{ margin: '0 0 0.75rem', fontSize: '1.8rem' }}>
              Something went wrong
            </h1>
            <p style={{ margin: '0 0 1.5rem', color: 'var(--ink-muted)', lineHeight: 1.6 }}>
              The interactive studio encountered an unexpected error. Reload to restore the experience.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                padding: '0.75rem 1.4rem',
                borderRadius: '999px',
                border: '1px solid var(--ink)',
                background: 'var(--ink)',
                color: 'var(--bg-cream)',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Reload Page
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
