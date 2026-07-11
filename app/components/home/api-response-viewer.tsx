// Renders an API response: a status pill plus the pretty-printed JSON body. Kept
// dependency-free; the body is already a string prepared by the request runner.

export type ApiResponseState = {
  status: number;
  ok: boolean;
  body: string;
  durationMs: number;
} | null;

function statusColor(status: number): string {
  if (status >= 500) return 'var(--m-del)';
  if (status >= 400) return 'var(--sc-num)';
  if (status >= 200 && status < 300) return 'var(--m-get)';
  return 'var(--muted)';
}

export function ApiResponseViewer({
  response,
  error,
}: {
  response: ApiResponseState;
  error: string;
}) {
  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 10,
          minHeight: 22,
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
          Response
        </span>
        {response && (
          <>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                fontWeight: 600,
                color: statusColor(response.status),
              }}
            >
              {response.status}
            </span>
            <span style={{ fontSize: 12, color: 'var(--dim)' }}>
              {response.durationMs} ms
            </span>
          </>
        )}
      </div>
      <pre
        style={{
          margin: 0,
          padding: 16,
          minHeight: 120,
          maxHeight: 300,
          overflow: 'auto',
          background: 'var(--codebg)',
          border: '1px solid var(--w08)',
          borderRadius: 10,
          fontFamily: 'var(--font-mono)',
          fontSize: 12.5,
          lineHeight: 1.6,
          color: error ? 'var(--m-del)' : 'var(--code-fg)',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {error || response?.body || 'Run a request to see the response.'}
      </pre>
    </div>
  );
}
