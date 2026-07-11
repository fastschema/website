import { useState } from 'react';

const DOCKER_CMD = 'docker run -p 8000:8000 ghcr.io/fastschema/fastschema';
const GITHUB_URL = 'https://github.com/fastschema/fastschema';

function GithubMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.23 1.87.87 2.33.67.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.83-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.52.56.83 1.28.83 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
    </svg>
  );
}

export function HomeHero() {
  const [copied, setCopied] = useState(false);

  const copyDocker = () => {
    navigator.clipboard?.writeText(DOCKER_CMD).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      },
      () => setCopied(false),
    );
  };

  return (
    <section
      className="fs-hero"
      style={{ position: 'relative', padding: '96px 28px 40px', textAlign: 'center' }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: -180,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 760,
          height: 520,
          background:
            'radial-gradient(ellipse at center, color-mix(in oklab, var(--acc), transparent 80%), transparent 70%)',
          pointerEvents: 'none',
          filter: 'blur(8px)',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(color-mix(in oklab, var(--fg), transparent 95%) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--fg), transparent 95%) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage:
            'radial-gradient(ellipse 80% 55% at 50% 0%, #000 30%, transparent 75%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 55% at 50% 0%, #000 30%, transparent 75%)',
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative', maxWidth: 880, margin: '0 auto' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 9,
            padding: '6px 13px 6px 8px',
            border: '1px solid var(--border)',
            borderRadius: 999,
            background: 'var(--fill-1)',
            fontSize: 13,
            color: 'var(--text)',
            marginBottom: 28,
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '2px 9px',
              borderRadius: 999,
              background: 'color-mix(in oklab, var(--acc), transparent 84%)',
              color: 'var(--acc-text)',
              fontWeight: 600,
              fontSize: 12,
            }}
          >
            MIT
          </span>
          Open-source Backend as a Service and Go web framework
        </div>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: 'clamp(40px, 6vw, 72px)',
            lineHeight: 1.02,
            letterSpacing: '-0.035em',
            margin: '0 0 22px',
          }}
        >
          Your entire backend,
          <br />
          defined in a <span style={{ color: 'var(--acc-text)' }}>schema</span>.
        </h1>
        <p
          style={{
            fontSize: 19,
            lineHeight: 1.55,
            color: 'var(--muted)',
            maxWidth: 600,
            margin: '0 auto 36px',
          }}
        >
          Model your data as schemas and FastSchema generates the database, REST
          APIs, OpenAPI docs and an admin dashboard instantly. Run it standalone
          or embed it in your Go app.
        </p>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            flexWrap: 'wrap',
            marginBottom: 30,
          }}
        >
          <a href="#demo" className="fs-btn-primary" style={{ textDecoration: 'none' }}>
            Launch in seconds
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="fs-btn-secondary"
            style={{ textDecoration: 'none' }}
          >
            <GithubMark />
            Star on GitHub
          </a>
        </div>
        <button type="button" onClick={copyDocker} className="fs-code-chip">
          <span style={{ color: 'var(--acc-text)' }}>$</span>
          <span className="fs-chip-cmd">{DOCKER_CMD}</span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              color: 'var(--dim)',
              borderLeft: '1px solid var(--w12)',
              paddingLeft: 12,
            }}
          >
            {copied ? 'Copied' : 'Copy'}
          </span>
        </button>
      </div>
    </section>
  );
}
