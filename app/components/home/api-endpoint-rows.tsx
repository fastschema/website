import type { ApiRequest, HttpMethod } from './api-request-runner';

const methodColor: Record<string, string> = {
  GET: 'var(--m-get)',
  POST: 'var(--m-post)',
  PUT: 'var(--sc-num)',
  DELETE: 'var(--m-del)',
};

// A blog body that exercises several field types, so a POST from the runner
// creates a real, visible record.
export function sampleBodyFor(name: string): string {
  if (name === 'blog') {
    return JSON.stringify(
      {
        title: 'Posted from the API playground',
        slug: `playground-${Date.now()}`,
        excerpt: 'Created straight from the homepage.',
        content: 'This record was created with the runnable API.',
        status: 'published',
        published: true,
        views: 1,
      },
      null,
      2,
    );
  }
  return '{\n  \n}';
}

// The five REST endpoints FastSchema generates for every content schema. DELETE
// is shown to prove the surface but is not click-to-load (kept out of the quick
// examples); GET/POST/PUT load into the runner.
function endpointsFor(name: string): {
  method: HttpMethod;
  path: string;
  loadable: boolean;
}[] {
  const base = `/api/content/${name}`;
  return [
    { method: 'GET', path: base, loadable: true },
    { method: 'GET', path: `${base}/1`, loadable: true },
    { method: 'POST', path: base, loadable: true },
    { method: 'PUT', path: `${base}/1`, loadable: true },
    { method: 'DELETE', path: `${base}/1`, loadable: false },
  ];
}

export function EndpointRows({
  name,
  onPick,
}: {
  name: string;
  onPick: (req: ApiRequest) => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {endpointsFor(name).map((ep) => {
        const load = () =>
          onPick({
            method: ep.method,
            path: ep.path,
            body: ep.method === 'POST' || ep.method === 'PUT' ? sampleBodyFor(name) : '',
          });
        return (
          <button
            key={ep.method + ep.path}
            type="button"
            onClick={ep.loadable ? load : undefined}
            disabled={!ep.loadable}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '5px 8px',
              borderRadius: 7,
              border: '1px solid transparent',
              background: 'transparent',
              textAlign: 'left',
              cursor: ep.loadable ? 'pointer' : 'default',
              fontFamily: 'var(--font-mono)',
              fontSize: 12.5,
              color: 'var(--code-fg)',
              opacity: ep.loadable ? 1 : 0.55,
            }}
            onMouseEnter={(e) => {
              if (ep.loadable) e.currentTarget.style.background = 'var(--fill-2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <span
              style={{
                width: 52,
                fontWeight: 700,
                fontSize: 11,
                color: methodColor[ep.method],
              }}
            >
              {ep.method}
            </span>
            <span>{ep.path}</span>
          </button>
        );
      })}
    </div>
  );
}
