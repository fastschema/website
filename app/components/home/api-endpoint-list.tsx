import { useCallback, useEffect, useState } from 'react';
import { demoApiFetch } from '@/lib/wasm-demo-loader';
import type { ApiRequest } from './api-request-runner';
import { EndpointRows } from './api-endpoint-rows';

type Schema = { name: string; is_system_schema?: boolean };

export function ApiEndpointList({
  live,
  onPick,
}: {
  live: boolean;
  onPick: (req: ApiRequest) => void;
}) {
  const [schemas, setSchemas] = useState<Schema[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await demoApiFetch('/api/schema');
      const json = await res.json();
      const list: Schema[] = (json && json.data) || [];
      // Blog first (the seeded showcase schema), then the rest by name.
      list.sort((a, b) => {
        if (a.name === 'blog') return -1;
        if (b.name === 'blog') return 1;
        return a.name.localeCompare(b.name);
      });
      setSchemas(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (live) refresh();
  }, [live, refresh]);

  // Refresh when the visitor returns from the dash iframe (for example after
  // adding a schema), so newly generated endpoints appear.
  useEffect(() => {
    if (!live) return;
    const onFocus = () => refresh();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [live, refresh]);

  const shown: Schema[] = live ? schemas : [{ name: 'blog' }, { name: 'tag' }];

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'var(--dim)',
          }}
        >
          Generated endpoints{live ? ` (${schemas.length} schemas)` : ''}
        </span>
        {live && (
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="fs-navlink"
            style={{ fontSize: 12, background: 'none', border: 'none' }}
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        )}
      </div>

      {error && (
        <p style={{ fontSize: 12.5, color: 'var(--m-del)', margin: '0 0 12px' }}>
          {error}
        </p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {shown.map((schema) => (
          <div key={schema.name}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 6,
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 600,
                  fontSize: 14,
                  color: schema.name === 'blog' ? 'var(--acc-text)' : 'var(--fg)',
                }}
              >
                {schema.name}
              </span>
              {schema.is_system_schema && (
                <span style={{ fontSize: 10.5, color: 'var(--dim)' }}>system</span>
              )}
            </div>
            <EndpointRows name={schema.name} onPick={onPick} />
          </div>
        ))}
      </div>
    </div>
  );
}
