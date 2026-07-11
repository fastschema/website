// Per-page actions rendered under the docs title: edit the source on GitHub
// (fork + PR flow for readers), copy the page as raw markdown, and a direct
// link to the markdown twin that AI agents can fetch. The URLs are computed in
// the route loader and handed down through context because the MDX content
// component is defined once at module level.
import { createContext, useContext, useState } from 'react';

export type DocsPageActionUrls = { mdUrl: string; editUrl: string };

const ActionsContext = createContext<DocsPageActionUrls | null>(null);

export const DocsPageActionsProvider = ActionsContext.Provider;

const chipStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '4px 10px',
  borderRadius: 7,
  border: '1px solid color-mix(in oklab, currentColor, transparent 82%)',
  background: 'transparent',
  color: 'var(--color-fd-muted-foreground)',
  fontSize: 12.5,
  lineHeight: 1.4,
  textDecoration: 'none',
  cursor: 'pointer',
};

export function DocsPageActions() {
  const urls = useContext(ActionsContext);
  const [copied, setCopied] = useState<'idle' | 'copied' | 'failed'>('idle');
  if (!urls) return null;

  const copyMarkdown = async () => {
    try {
      const res = await fetch(urls.mdUrl);
      if (!res.ok) throw new Error(String(res.status));
      await navigator.clipboard.writeText(await res.text());
      setCopied('copied');
    } catch {
      setCopied('failed');
    }
    setTimeout(() => setCopied('idle'), 1600);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 8,
        margin: '4px 0 8px',
      }}
    >
      <button type="button" style={chipStyle} onClick={copyMarkdown}>
        {copied === 'idle' && 'Copy Markdown'}
        {copied === 'copied' && 'Copied'}
        {copied === 'failed' && 'Copy failed'}
      </button>
      <a href={urls.mdUrl} target="_blank" rel="noreferrer" style={chipStyle}>
        View as Markdown
      </a>
      <a href={urls.editUrl} target="_blank" rel="noreferrer" style={chipStyle}>
        Edit on GitHub
      </a>
    </div>
  );
}
