import { DemoBrowserChrome } from './demo-browser-chrome';
import { useDemo } from './demo-provider';

export function WasmDemoLauncher() {
  const { phase, percent, status, launch, reset } = useDemo();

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

        <DemoBrowserChrome>
          {phase === 'ready' ? (
            <iframe
              title="FastSchema dashboard"
              src="/dash/schemas/edit?schema=blog"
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
          )}
        </DemoBrowserChrome>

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
            <button type="button" className="fs-btn-secondary" onClick={reset}>
              Reset database
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
