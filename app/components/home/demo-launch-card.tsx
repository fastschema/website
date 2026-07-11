import type { DemoPhase } from './demo-provider';

// The pre-launch face of the demo frame: the pitch, the launch button, and the
// download-progress bar shown while the WebAssembly backend boots.
export function DemoLaunchCard({
  phase,
  percent,
  status,
  onLaunch,
}: {
  phase: DemoPhase;
  percent: number;
  status: string;
  onLaunch: () => void;
}) {
  return (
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

        <p style={{ marginTop: 22, fontSize: 12.5, color: 'var(--dim)' }}>
          Your data stays in this browser only. Nothing is sent to a server.
        </p>
      </div>
    </div>
  );
}
