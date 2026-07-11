const STEPS = [
  {
    n: '1',
    title: 'Run it',
    body: 'One Docker command spins up the server, database and dashboard.',
    code: (
      <>
        <span style={{ color: 'var(--acc-text)' }}>$</span> docker run ghcr.io/fastschema/fastschema
      </>
    ),
  },
  {
    n: '2',
    title: 'Model it',
    body: 'Define schemas visually in the dashboard - no migrations to write.',
    code: (
      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span
          style={{ width: 8, height: 8, borderRadius: 3, background: 'var(--acc)' }}
        />
        product - 4 fields
      </span>
    ),
  },
  {
    n: '3',
    title: 'Consume it',
    body: 'Hit the generated REST API from any client, in any language.',
    code: (
      <>
        <span style={{ color: 'var(--m-get)' }}>GET</span> /api/product
      </>
    ),
  },
];

export function HomeHowItWorks() {
  return (
    <section style={{ padding: '20px 28px 90px' }}>
      <div
        className="fs-container fs-pad-card"
        style={{
          border: '1px solid var(--border)',
          borderRadius: 20,
          background: 'var(--panel)',
          padding: '56px 48px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div className="fs-eyebrow" style={{ marginBottom: 14 }}>
            How it works
          </div>
          <h2 className="fs-h2">From zero to API in three steps</h2>
        </div>
        <div className="fs-steps-grid">
          {STEPS.map((step) => (
            <div key={step.n}>
              <div
                style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: 15,
                    color: 'var(--acc-text)',
                    width: 30,
                    height: 30,
                    border: '1px solid color-mix(in oklab, var(--acc), transparent 60%)',
                    borderRadius: 8,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {step.n}
                </span>
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 600,
                    fontSize: 18,
                    margin: 0,
                  }}
                >
                  {step.title}
                </h3>
              </div>
              <p
                style={{
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: 'var(--muted)',
                  margin: '0 0 14px',
                }}
              >
                {step.body}
              </p>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  color: 'var(--code-fg)',
                  background: 'var(--inset)',
                  border: '1px solid var(--w08)',
                  borderRadius: 9,
                  padding: '11px 13px',
                }}
              >
                {step.code}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
