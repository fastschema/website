import { useEffect, useState } from 'react';
import { DemoBrowserChrome } from './demo-browser-chrome';
import { useDemo } from './demo-provider';

const IFRAME_SRC = '/dash/schemas/edit?schema=blog';

export function WasmDemoLauncher() {
  const { phase, percent, status, launch, reset } = useDemo();
  const [fullscreen, setFullscreen] = useState(false);

  // Fullscreen only applies to the live dash; leave it when the demo is reset.
  useEffect(() => {
    if (phase !== 'ready' && fullscreen) setFullscreen(false);
  }, [phase, fullscreen]);

  // Lock the page behind the fixed fullscreen layer so touch scrolling drives
  // the dash, not the homepage underneath.
  useEffect(() => {
    if (!fullscreen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [fullscreen]);

  const readyActions = (
    <>
      <span className="fs-demo-note" style={{ fontSize: 12, color: 'var(--dim)' }}>
        Runs locally. Data stays in your browser.
      </span>
      <span style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          className="fs-btn-secondary fs-demo-mobile-only"
          onClick={() => setFullscreen((value) => !value)}
          style={{ padding: '4px 12px', fontSize: 12 }}
        >
          {fullscreen ? 'Close' : 'Fullscreen'}
        </button>
        <button
          type="button"
          className="fs-btn-secondary"
          onClick={reset}
          style={{ padding: '4px 12px', fontSize: 12 }}
        >
          Reset database
        </button>
      </span>
    </>
  );

  // A single iframe instance restyled by the fullscreen class, so toggling the
  // layer never remounts (and never reboots) the dash.
  const liveDash = (
    <div className={fullscreen ? 'fs-demo-fullscreen' : undefined}>
      <DemoBrowserChrome actions={readyActions}>
        <iframe
          title="FastSchema dashboard"
          src={IFRAME_SRC}
          className="fs-demo-frame"
          style={{
            width: '100%',
            height: 'min(660px, calc(100dvh - 96px))',
            border: 0,
            background: '#fff',
          }}
        />
      </DemoBrowserChrome>
    </div>
  );

  return (
    <section id="demo" className="fs-demo-section" style={{ padding: '48px 28px 24px' }}>
      <div className="fs-container">
        <div style={{ maxWidth: 620, margin: '0 auto 22px', textAlign: 'center' }}>
          <div className="fs-eyebrow" style={{ marginBottom: 12 }}>
            Live demo - the real dashboard
          </div>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--muted)', margin: 0 }}>
            The actual FastSchema dashboard, running in your browser as WebAssembly.
            No server, no signup.
          </p>
        </div>

        {phase === 'ready' ? (
          liveDash
        ) : (
          <DemoBrowserChrome>
            <div
              style={{
                minHeight: 420,
                display: 'grid',
                placeItems: 'center',
                padding: 24,
              }}
            >
              <div style={{ width: 'min(560px, 100%)', textAlign: 'center' }}>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: 'clamp(20px, 5vw, 24px)',
                    letterSpacing: '-0.02em',
                    margin: '0 0 10px',
                    color: 'var(--fg)',
                  }}
                >
                  Design your data. Get an API.
                </h3>
                <p
                  style={{
                    fontSize: 15,
                    lineHeight: 1.55,
                    color: 'var(--muted)',
                    margin: '0 auto 24px',
                    maxWidth: 460,
                  }}
                >
                  Add a schema, create content, hit the generated API. The whole
                  backend boots inside this tab - nothing downloads until you launch.
                </p>
                <button
                  type="button"
                  className="fs-btn-primary"
                  onClick={launch}
                  disabled={phase === 'loading'}
                  style={{ opacity: phase === 'loading' ? 0.6 : 1 }}
                >
                  {phase === 'loading' ? 'Launching...' : 'Launch the demo'}
                </button>

                {(phase === 'loading' || phase === 'error') && (
                  <div style={{ marginTop: 22 }}>
                    <div
                      style={{
                        height: 6,
                        borderRadius: 999,
                        background: 'var(--field)',
                        overflow: 'hidden',
                      }}
                    >
                      <span
                        style={{
                          display: 'block',
                          height: '100%',
                          width: `${percent}%`,
                          background: 'var(--acc)',
                          transition: 'width 0.2s ease',
                        }}
                      />
                    </div>
                    <p
                      style={{
                        marginTop: 12,
                        fontSize: 13,
                        fontFamily: 'var(--font-mono)',
                        color: phase === 'error' ? 'var(--m-del)' : 'var(--muted)',
                      }}
                    >
                      {status}
                    </p>
                  </div>
                )}

                <p
                  style={{
                    marginTop: 22,
                    fontSize: 12.5,
                    color: 'var(--dim)',
                  }}
                >
                  Your data stays in this browser only. Nothing is sent to a server.
                </p>
              </div>
            </div>
          </DemoBrowserChrome>
        )}
      </div>
    </section>
  );
}
