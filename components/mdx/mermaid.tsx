import { useEffect, useId, useState } from 'react';

// Client-only mermaid renderer. The site prerenders with ssr:false, so mermaid
// (which needs the DOM) is imported lazily inside an effect and only runs in the
// browser; the diagram fills in after hydration.
export function Mermaid({ chart }: { chart: string }) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [svg, setSvg] = useState('');

  useEffect(() => {
    let active = true;

    async function render() {
      const mermaid = (await import('mermaid')).default;
      const dark =
        typeof document !== 'undefined' &&
        document.documentElement.classList.contains('dark');

      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'loose',
        theme: dark ? 'dark' : 'default',
      });

      try {
        const result = await mermaid.render(`mermaid-${rawId}`, chart);
        if (active) setSvg(result.svg);
      } catch (err) {
        console.error('Mermaid render failed', err);
      }
    }

    void render();
    return () => {
      active = false;
    };
  }, [chart, rawId]);

  if (!svg) {
    return (
      <pre className="my-4 overflow-x-auto text-sm text-fd-muted-foreground">
        {chart}
      </pre>
    );
  }

  return (
    <div
      className="my-4 flex justify-center"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
