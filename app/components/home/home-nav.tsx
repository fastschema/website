import { Link } from 'react-router';
import { FastschemaLogo } from './fastschema-logo';
import { ThemeToggle } from './theme-toggle';

const GITHUB_URL = 'https://github.com/fastschema/fastschema';

function GithubMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.23 1.87.87 2.33.67.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.83-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.52.56.83 1.28.83 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
    </svg>
  );
}

export function HomeNav() {
  return (
    <nav
      className="fs-nav"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 64,
        borderBottom: '1px solid var(--border-soft)',
        background: 'var(--nav-bg)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
        <Link
          to="/"
          style={{ display: 'flex', alignItems: 'center', gap: 11, textDecoration: 'none' }}
        >
          <FastschemaLogo />
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 17,
              letterSpacing: '-0.02em',
              color: 'var(--fg)',
            }}
          >
            FastSchema
          </span>
        </Link>
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: 14 }}
          className="fs-nav-links"
        >
          <a href="#features" className="fs-navlink" style={{ textDecoration: 'none' }}>
            Features
          </a>
          <Link to="/docs" className="fs-navlink" style={{ textDecoration: 'none' }}>
            Docs
          </Link>
          <Link
            to="/docs/plugins"
            className="fs-navlink"
            style={{ textDecoration: 'none' }}
          >
            Plugins
          </Link>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ThemeToggle />
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="fs-navlink fs-nav-ghstars"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            fontSize: 13,
            padding: '7px 12px',
            border: '1px solid var(--border)',
            borderRadius: 8,
            textDecoration: 'none',
          }}
        >
          <GithubMark />
          <span>3.4k</span>
        </a>
        <Link
          to="/docs"
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: '#08090b',
            background: 'var(--acc)',
            padding: '9px 16px',
            borderRadius: 8,
            textDecoration: 'none',
            boxShadow: '0 0 22px color-mix(in oklab, var(--acc), transparent 70%)',
          }}
        >
          Get started
        </Link>
      </div>
    </nav>
  );
}
