import { useEffect, useRef, useState } from 'react';
import {
  isDemoSupported,
  launchDemo,
  resetDemo,
  subscribeDemoProgress,
} from '@/lib/wasm-demo-loader';

type Phase = 'idle' | 'loading' | 'ready' | 'error';

function BrowserChrome({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        border: '1px solid var(--w10)',
        borderRadius: 14,
        background: 'var(--surface)',
        overflow: 'hidden',
        boxShadow: '0 30px 80px -30px rgba(0,0,0,.7)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '11px 16px',
          borderBottom: '1px solid var(--w07)',
        }}
      >
        <span style={{ display: 'flex', gap: 6 }} aria-hidden="true">
          <i style={dot('#f87171')} />
          <i style={dot('#fbbf24')} />
          <i style={dot('#34d399')} />
        </span>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 12.5,
            color: 'var(--dim)',
            marginLeft: 4,
          }}
        >
          localhost:8000/dash
        </span>
      </div>
      {children}
    </div>
  );
}

function dot(color: string): React.CSSProperties {
  return { width: 11, height: 11, borderRadius: 999, background: color };
}

export function WasmDemoLauncher() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [percent, setPercent] = useState(0);
  const [status, setStatus] = useState('');
  const downloadDone = useRef(false);

  useEffect(() => {
    const unsubscribe = subscribeDemoProgress(
      ({ ratio, loaded, total }) => {
        if (total > 0) {
          setPercent(Math.round(ratio * 90));
          setStatus(`Downloading runtime ${Math.round(ratio * 100)}%`);
          if (ratio >= 1 && !downloadDone.current) {
            downloadDone.current = true;
            setStatus('Starting FastSchema');
          }
        } else {
          setStatus(`Downloading runtime ${(loaded / 1048576).toFixed(1)} MB`);
        }
      },
      (message) => {
        setPhase('error');
        setStatus(`Failed to load runtime: ${message}`);
      },
    );
    return unsubscribe;
  }, []);

  const onLaunch = async () => {
    if (!isDemoSupported()) {
      setPhase('error');
      setStatus('Service Workers are not available in this browser.');
      return;
    }
    setPhase('loading');
    setStatus('Booting FastSchema');
    downloadDone.current = false;
    try {
      await launchDemo();
      setPercent(100);
      setPhase('ready');
      setStatus('Running locally. Data persists across reloads.');
    } catch (error) {
      setPhase('error');
      setStatus(
        `Failed to start: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  };

  return (
    <section id="demo" style={{ padding: '48px 28px 24px' }}>
      <div className="fs-container">
        <div style={{ maxWidth: 600, marginBottom: 28 }}>
          <div className="fs-eyebrow" style={{ marginBottom: 14 }}>
            Live demo - the real dashboard
          </div>
          <h2 className="fs-h2" style={{ marginBottom: 14 }}>
            Design your data. Get an API.
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--muted)', margin: 0 }}>
            This is the actual FastSchema dashboard, running entirely in your browser
            as WebAssembly. Add a schema, create content, hit the generated API - no
            server, no signup.
          </p>
        </div>

        <BrowserChrome>
          {phase === 'ready' ? (
            <iframe
              title="FastSchema dashboard"
              src="/dash/"
              style={{ width: '100%', height: 660, border: 0, background: '#fff' }}
            />
          ) : (
            <div
              style={{
                minHeight: 420,
                display: 'grid',
                placeItems: 'center',
                padding: 24,
              }}
            >
              <div style={{ width: 'min(560px, 92vw)', textAlign: 'center' }}>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: 24,
                    letterSpacing: '-0.02em',
                    margin: '0 0 10px',
                    color: 'var(--fg)',
                  }}
                >
                  FastSchema, running in your browser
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
                  The whole backend - dashboard, REST API, ent + atlas and SQLite -
                  boots inside this tab. Nothing is downloaded until you launch.
                </p>
                <button
                  type="button"
                  className="fs-btn-primary"
                  onClick={onLaunch}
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
          )}
        </BrowserChrome>

        {phase === 'ready' && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              marginTop: 16,
            }}
          >
            <span style={{ fontSize: 13, color: 'var(--dim)' }}>
              {status} Your data stays in this browser only.
            </span>
            <button type="button" className="fs-btn-secondary" onClick={resetDemo}>
              Reset database
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
