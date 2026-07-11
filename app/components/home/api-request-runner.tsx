import { useState } from 'react';
import { demoApiFetch } from '@/lib/wasm-demo-loader';
import { ApiResponseViewer, type ApiResponseState } from './api-response-viewer';

const METHODS = ['GET', 'POST', 'PUT', 'DELETE'] as const;
export type HttpMethod = (typeof METHODS)[number];

export type ApiRequest = { method: HttpMethod; path: string; body: string };

const methodColor: Record<HttpMethod, string> = {
  GET: 'var(--m-get)',
  POST: 'var(--m-post)',
  PUT: 'var(--sc-num)',
  DELETE: 'var(--m-del)',
};

export function ApiRequestRunner({
  request,
  onChange,
}: {
  request: ApiRequest;
  onChange: (patch: Partial<ApiRequest>) => void;
}) {
  const [response, setResponse] = useState<ApiResponseState>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const hasBody = request.method === 'POST' || request.method === 'PUT';

  const run = async () => {
    setLoading(true);
    setError('');
    const started = performance.now();
    try {
      const init: RequestInit = { method: request.method };
      if (hasBody && request.body.trim()) {
        init.headers = { 'content-type': 'application/json' };
        init.body = request.body;
      }
      const res = await demoApiFetch(request.path, init);
      const text = await res.text();
      let pretty = text;
      try {
        pretty = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // Non-JSON body (for example a 503 while booting): show it verbatim.
      }
      setResponse({
        status: res.status,
        ok: res.ok,
        body: pretty,
        durationMs: Math.round(performance.now() - started),
      });
    } catch (e) {
      setResponse(null);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        <select
          value={request.method}
          onChange={(e) => onChange({ method: e.target.value as HttpMethod })}
          aria-label="HTTP method"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 13,
            fontWeight: 600,
            color: methodColor[request.method],
            background: 'var(--field)',
            border: '1px solid var(--w10)',
            borderRadius: 8,
            padding: '9px 10px',
            cursor: 'pointer',
          }}
        >
          {METHODS.map((m) => (
            <option key={m} value={m} style={{ color: 'var(--fg)' }}>
              {m}
            </option>
          ))}
        </select>
        <input
          value={request.path}
          onChange={(e) => onChange({ path: e.target.value })}
          spellCheck={false}
          aria-label="Request path"
          style={{
            flex: 1,
            minWidth: 200,
            fontFamily: 'var(--font-mono)',
            fontSize: 13,
            color: 'var(--fg)',
            background: 'var(--field)',
            border: '1px solid var(--w10)',
            borderRadius: 8,
            padding: '9px 12px',
          }}
        />
        <button
          type="button"
          className="fs-btn-primary"
          onClick={run}
          disabled={loading}
          style={{ padding: '9px 20px', opacity: loading ? 0.6 : 1 }}
        >
          {loading ? 'Running...' : 'Run'}
        </button>
      </div>

      {hasBody && (
        <textarea
          value={request.body}
          onChange={(e) => onChange({ body: e.target.value })}
          spellCheck={false}
          aria-label="Request body (JSON)"
          rows={7}
          style={{
            width: '100%',
            marginBottom: 12,
            fontFamily: 'var(--font-mono)',
            fontSize: 12.5,
            lineHeight: 1.6,
            color: 'var(--code-fg)',
            background: 'var(--codebg)',
            border: '1px solid var(--w08)',
            borderRadius: 10,
            padding: 14,
            resize: 'vertical',
          }}
        />
      )}

      <ApiResponseViewer response={response} error={error} />
    </div>
  );
}
