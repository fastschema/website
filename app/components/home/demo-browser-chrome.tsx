// A faux browser-window frame that wraps the live-demo slot: a title bar with
// three traffic-light dots and a mock address, over the launch card or the dash
// iframe.

function dot(color: string): React.CSSProperties {
  return { width: 11, height: 11, borderRadius: 999, background: color };
}

export function DemoBrowserChrome({ children }: { children: React.ReactNode }) {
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
