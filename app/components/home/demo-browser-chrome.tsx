// A faux browser-window frame that wraps the live-demo slot: a title bar with
// three traffic-light dots and a mock address, over the launch card or the dash
// iframe. On phones the title bar stacks its actions below the address so they
// never crowd the mock URL.

import { useEffect, useState } from 'react';

function dot(color: string): React.CSSProperties {
  return { width: 11, height: 11, borderRadius: 999, background: color };
}

// The demo runs on whatever origin the visitor is viewing, so show their real
// host. window.location is client-only; render a stable fallback during
// prerender/hydration, then swap to the actual host after mount.
function useDemoAddress() {
  const [host, setHost] = useState('fastschema.com');
  useEffect(() => {
    if (window.location.host) setHost(window.location.host);
  }, []);
  return `${host}/dash`;
}

export function DemoBrowserChrome({
  children,
  actions,
  className,
}: {
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  const address = useDemoAddress();
  return (
    <div
      className={`fs-demo-chrome${className ? ` ${className}` : ''}`}
      style={{
        border: '1px solid var(--w10)',
        borderRadius: 14,
        background: 'var(--surface)',
        overflow: 'hidden',
        boxShadow: '0 30px 80px -30px rgba(0,0,0,.7)',
      }}
    >
      <div className="fs-chrome-bar">
        <div className="fs-chrome-bar-row">
          <span style={{ display: 'flex', gap: 6 }} aria-hidden="true">
            <i style={dot('#f87171')} />
            <i style={dot('#fbbf24')} />
            <i style={dot('#34d399')} />
          </span>
          <span className="fs-chrome-address">{address}</span>
        </div>
        {actions && <div className="fs-chrome-actions">{actions}</div>}
      </div>
      {children}
    </div>
  );
}
