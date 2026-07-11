import { useState } from 'react';
import { Link } from 'react-router';

const DOCKER_CMD = 'docker run -p 8000:8000 ghcr.io/fastschema/fastschema';

export function HomeCta() {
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
    <section style={{ padding: '0 28px 100px' }}>
      <div
        className="fs-container fs-pad-card"
        style={{
          position: 'relative',
          border: '1px solid var(--border)',
          borderRadius: 24,
          background: 'var(--panel)',
          padding: '72px 40px',
          textAlign: 'center',
          overflow: 'hidden',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 60% 80% at 50% 120%, color-mix(in oklab, var(--acc), transparent 82%), transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <div style={{ position: 'relative' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 'clamp(30px, 4.4vw, 52px)',
              letterSpacing: '-0.035em',
              margin: '0 0 18px',
            }}
          >
            Ship your backend today.
          </h2>
          <p
            style={{
              fontSize: 17,
              color: 'var(--muted)',
              maxWidth: 480,
              margin: '0 auto 32px',
            }}
          >
            Open source and free to self-host. Be running in the time it takes to read
            this.
          </p>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              flexWrap: 'wrap',
            }}
          >
            <Link
              to="/docs"
              className="fs-btn-primary"
              style={{ padding: '14px 26px', borderRadius: 11, textDecoration: 'none' }}
            >
              Read the docs
            </Link>
            <button
              type="button"
              onClick={copyDocker}
              className="fs-code-chip"
              style={{ padding: '14px 18px', borderRadius: 11 }}
            >
              <span style={{ color: 'var(--acc-text)' }}>$</span>
              <span>{DOCKER_CMD}</span>
              <span
                style={{
                  color: 'var(--dim)',
                  borderLeft: '1px solid var(--w14)',
                  paddingLeft: 10,
                }}
              >
                {copied ? 'Copied' : 'Copy'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
