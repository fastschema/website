const ICON_PROPS = {
  width: 26,
  height: 26,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'var(--acc)',
  strokeWidth: 1.6,
  style: { marginBottom: 18 },
  'aria-hidden': true,
} as const;

const FEATURES = [
  {
    title: 'Schema-first modeling',
    body: 'Define content models in the dashboard - tables and migrations are generated for you, no SQL.',
    icon: (
      <svg {...ICON_PROPS}>
        <rect x="4" y="3" width="16" height="5" rx="1.5" />
        <rect x="4" y="10" width="16" height="5" rx="1.5" />
        <rect x="4" y="17" width="16" height="4" rx="1.5" />
      </svg>
    ),
  },
  {
    title: 'Auto REST and OpenAPI',
    body: 'Every schema gets full CRUD endpoints plus an always-current OpenAPI specification.',
    icon: (
      <svg {...ICON_PROPS}>
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="6" r="3" />
        <circle cx="18" cy="18" r="3" />
        <path d="M8.6 10.6 15.4 7.4M8.6 13.4 15.4 16.6" />
      </svg>
    ),
  },
  {
    title: 'Real-time updates',
    body: 'Changes propagate instantly to every subscribed client - build live apps without polling.',
    icon: (
      <svg {...ICON_PROPS}>
        <circle cx="12" cy="12" r="3" />
        <path d="M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8M8.1 8.1a5.5 5.5 0 0 0 0 7.8M15.9 8.1a5.5 5.5 0 0 1 0 7.8" />
      </svg>
    ),
  },
  {
    title: 'Plugin system',
    body: 'Extend the core with JavaScript plugins or Go - add endpoints, hooks and custom logic.',
    icon: (
      <svg {...ICON_PROPS}>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M9 4v4H4M15 20v-4h5" />
      </svg>
    ),
  },
  {
    title: 'RBAC and auth',
    body: 'Role-based access control, OAuth2 providers and fine-grained permissions out of the box.',
    icon: (
      <svg {...ICON_PROPS}>
        <circle cx="12" cy="8" r="3.2" />
        <path d="M5 20c0-3.3 3.1-6 7-6s7 2.7 7 6" />
      </svg>
    ),
  },
  {
    title: 'File and media',
    body: 'Built-in uploads and storage with local or S3-compatible disks, served straight from the backend.',
    icon: (
      <svg {...ICON_PROPS}>
        <rect x="4" y="6" width="16" height="13" rx="2" />
        <path d="M4 9.5h16M9 14l2.2 2.2L15 12.5" />
      </svg>
    ),
  },
];

export function HomeFeatures() {
  return (
    <section id="features" style={{ padding: '90px 28px' }}>
      <div className="fs-container">
        <div style={{ maxWidth: 600, margin: '0 auto 48px', textAlign: 'center' }}>
          <div className="fs-eyebrow" style={{ marginBottom: 14 }}>
            Everything included
          </div>
          <h2 className="fs-h2" style={{ marginBottom: 14 }}>
            One binary. A complete backend.
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--muted)', margin: 0 }}>
            FastSchema bundles the pieces you would normally wire together yourself -
            built on Go for speed and shipped as a single deployable.
          </p>
        </div>
        <div className="fs-feature-grid">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="fs-card">
              {feature.icon}
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 600,
                  fontSize: 18,
                  margin: '0 0 9px',
                }}
              >
                {feature.title}
              </h3>
              <p
                style={{
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: 'var(--muted)',
                  margin: 0,
                }}
              >
                {feature.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
