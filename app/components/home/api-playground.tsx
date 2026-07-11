import { useState } from 'react';
import { useDemo } from './demo-provider';
import { ApiEndpointList } from './api-endpoint-list';
import { ApiRequestRunner, type ApiRequest } from './api-request-runner';

const DEFAULT_REQUEST: ApiRequest = {
  method: 'GET',
  path: '/api/content/blog',
  body: '',
};

function LaunchTeaser({
  phase,
  onLaunch,
}: {
  phase: string;
  onLaunch: () => void;
}) {
  return (
    <div
      style={{
        display: 'grid',
        placeItems: 'center',
        minHeight: 260,
        textAlign: 'center',
        padding: 20,
      }}
    >
      <div style={{ maxWidth: 360 }}>
        <p style={{ fontSize: 15, color: 'var(--muted)', margin: '0 0 20px', lineHeight: 1.55 }}>
          These endpoints are live once the demo boots. Launch it to run real
          requests against data you create - all in your browser.
        </p>
        <button
          type="button"
          className="fs-btn-primary"
          onClick={onLaunch}
          disabled={phase === 'loading'}
          style={{ opacity: phase === 'loading' ? 0.6 : 1 }}
        >
          {phase === 'loading' ? 'Launching...' : 'Launch the live demo to try it'}
        </button>
      </div>
    </div>
  );
}

export function ApiPlayground() {
  const { phase, launch } = useDemo();
  const [request, setRequest] = useState<ApiRequest>(DEFAULT_REQUEST);
  const live = phase === 'ready';

  const patch = (next: Partial<ApiRequest>) =>
    setRequest((current) => ({ ...current, ...next }));

  return (
    <section style={{ padding: '20px 28px 90px' }}>
      <div className="fs-container">
        <div style={{ maxWidth: 620, margin: '0 auto 28px', textAlign: 'center' }}>
          <div className="fs-eyebrow" style={{ marginBottom: 14 }}>
            Runnable API
          </div>
          <h2 className="fs-h2" style={{ marginBottom: 14 }}>
            The API is generated. Try it live.
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--muted)', margin: 0 }}>
            Every schema you model gets full REST endpoints instantly. Run them
            here against the same in-browser backend - the records you create in
            the dashboard show up in the responses.
          </p>
        </div>

        <div
          className="fs-card fs-api-grid"
          style={{ padding: 0, overflow: 'hidden' }}
        >
          <div
            style={{ padding: 22, maxHeight: 520, overflow: 'auto' }}
            className="fs-api-endpoints"
          >
            <ApiEndpointList live={live} onPick={setRequest} />
          </div>
          <div style={{ padding: 22 }}>
            {live ? (
              <ApiRequestRunner request={request} onChange={patch} />
            ) : (
              <LaunchTeaser phase={phase} onLaunch={launch} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
