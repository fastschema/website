import { Link } from 'react-router';
import { FastschemaLogo } from './fastschema-logo';

const GITHUB_URL = 'https://github.com/fastschema/fastschema';

type Col = { title: string; links: { label: string; href: string; external?: boolean }[] };

const COLUMNS: Col[] = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '/#features' },
      { label: 'Plugins', href: '/docs/plugins' },
      { label: 'Changelog', href: '/docs/release-notes' },
      { label: 'Roadmap', href: GITHUB_URL, external: true },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', href: '/docs' },
      { label: 'API reference', href: '/docs/backend' },
      { label: 'Getting started', href: '/docs/getting-started' },
      { label: 'Self-hosting', href: '/docs/backend' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'GitHub', href: GITHUB_URL, external: true },
      { label: 'Discord', href: GITHUB_URL, external: true },
      { label: 'Twitter / X', href: GITHUB_URL, external: true },
      { label: 'Contributing', href: `${GITHUB_URL}/blob/master/CONTRIBUTING.md`, external: true },
    ],
  },
];

function FooterLink({ label, href, external }: Col['links'][number]) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className="fs-footlink">
        {label}
      </a>
    );
  }
  return (
    <Link to={href} className="fs-footlink">
      {label}
    </Link>
  );
}

export function HomeFooter() {
  return (
    <footer style={{ borderTop: '1px solid var(--border-soft)', padding: '56px 28px 40px' }}>
      <div className="fs-container fs-footer-grid">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <FastschemaLogo width={28} height={21} />
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: 16,
                color: 'var(--fg)',
              }}
            >
              FastSchema
            </span>
          </div>
          <p
            style={{
              fontSize: 13.5,
              lineHeight: 1.6,
              color: 'var(--dim)',
              margin: 0,
              maxWidth: 260,
            }}
          >
            All-in-One Backend as a Service with Headless CMS power. Built with Go.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <div key={column.title}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: 'var(--text)',
                marginBottom: 14,
              }}
            >
              {column.title}
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                fontSize: 13.5,
              }}
            >
              {column.links.map((link) => (
                <FooterLink key={link.label} {...link} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div
        className="fs-container"
        style={{
          margin: '40px auto 0',
          paddingTop: 24,
          borderTop: '1px solid var(--border-soft)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          fontSize: 13,
          color: 'var(--dim)',
        }}
      >
        <span>2026 FastSchema - MIT License</span>
        <span style={{ fontFamily: 'var(--font-mono)' }}>
          Go 1.18+ - self-hosted - open source
        </span>
      </div>
    </footer>
  );
}
