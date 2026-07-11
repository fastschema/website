import { useEffect, useState } from 'react';
import { DemoBrowserChrome } from './demo-browser-chrome';
import { DemoLaunchCard } from './demo-launch-card';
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

  // Fullscreen is a phone-only affordance; the in-line demo already has room on
  // wider screens. Leave it automatically once the viewport grows past the
  // phone breakpoint (for example on rotating to landscape) so a visitor is
  // never stranded in the fixed layer if the floating exit is missed.
  useEffect(() => {
    if (!fullscreen) return;
    const mq = window.matchMedia('(min-width: 601px)');
    const onChange = () => {
      if (mq.matches) setFullscreen(false);
    };
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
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
          onClick={() => setFullscreen(true)}
          style={{ padding: '4px 12px', fontSize: 12 }}
        >
          Fullscreen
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
  // layer never remounts (and never reboots) the dash. The exit control lives
  // outside the title bar as a fixed, breakpoint-independent button, so it stays
  // reachable at every size and orientation.
  const liveDash = (
    <div className={fullscreen ? 'fs-demo-fullscreen' : undefined}>
      <DemoBrowserChrome actions={fullscreen ? undefined : readyActions}>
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
      {fullscreen && (
        <button
          type="button"
          className="fs-demo-exit"
          onClick={() => setFullscreen(false)}
          aria-label="Exit fullscreen"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
          Close
        </button>
      )}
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
            <DemoLaunchCard
              phase={phase}
              percent={percent}
              status={status}
              onLaunch={launch}
            />
          </DemoBrowserChrome>
        )}
      </div>
    </section>
  );
}
