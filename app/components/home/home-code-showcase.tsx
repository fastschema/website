import { useState } from 'react';
import { CODE_TABS } from './home-code-snippets';

const CHECKS = [
  'Typed client SDKs with autocomplete',
  'Use as a standalone backend or a Go library',
  'Self-hosted, MIT-licensed, no vendor lock-in',
];

// Line-level tinting only: comment and shell-prompt lines get a muted or accent
// color, everything else stays monochrome. This avoids a fragile token parser and
// any build-time highlighter dependency while still giving the panel some life.
function colorForLine(line: string): string {
  const trimmed = line.trimStart();
  if (
    trimmed.startsWith('//') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('>')
  ) {
    return 'var(--sc-com)';
  }
  return 'var(--code-fg)';
}

export function HomeCodeShowcase() {
  const [tab, setTab] = useState(0);
  const [file, setFile] = useState(0);
  const activeTab = CODE_TABS[tab];
  const activeFile = activeTab.files[Math.min(file, activeTab.files.length - 1)];

  const selectTab = (index: number) => {
    setTab(index);
    setFile(0);
  };

  return (
    <section style={{ padding: '0 28px 100px' }}>
      <div className="fs-container fs-split-grid">
        <div>
          <div className="fs-eyebrow" style={{ marginBottom: 14 }}>
            Developer-first
          </div>
          <h2 className="fs-h2" style={{ marginBottom: 18 }}>
            Talk to your data however you like
          </h2>
          <p
            style={{
              fontSize: 16,
              lineHeight: 1.65,
              color: 'var(--muted)',
              margin: '0 0 26px',
            }}
          >
            The same schema is reachable over plain HTTP, the official SDK, or embedded
            directly in your Go program as a web framework. Pick whatever fits your
            stack.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {CHECKS.map((check) => (
              <div
                key={check}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}
              >
                <span style={{ color: 'var(--acc-text)', marginTop: 2 }}>+</span>
                <span style={{ fontSize: 14, color: 'var(--text)' }}>{check}</span>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            border: '1px solid var(--w10)',
            borderRadius: 14,
            background: 'var(--surface)',
            overflow: 'hidden',
            boxShadow: '0 30px 80px -30px rgba(0,0,0,.7)',
            // Fixed height so switching tabs (whose content differs in length)
            // never resizes the card and makes the page jump.
            height: 520,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              borderBottom: '1px solid var(--w07)',
            }}
          >
            {CODE_TABS.map((codeTab, index) => (
              <button
                key={codeTab.label}
                type="button"
                onClick={() => selectTab(index)}
                style={{
                  padding: '13px 18px',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: `2px solid ${index === tab ? 'var(--acc)' : 'transparent'}`,
                  color: index === tab ? 'var(--fg)' : 'var(--muted)',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {codeTab.label}
              </button>
            ))}
          </div>

          {activeTab.files.length > 1 && (
            <div
              style={{
                display: 'flex',
                gap: 6,
                padding: '10px 14px 0',
                flexWrap: 'wrap',
              }}
            >
              {activeTab.files.map((codeFile, index) => (
                <button
                  key={codeFile.name}
                  type="button"
                  onClick={() => setFile(index)}
                  style={{
                    padding: '4px 11px',
                    borderRadius: 999,
                    border: '1px solid var(--w08)',
                    background:
                      index === Math.min(file, activeTab.files.length - 1)
                        ? 'var(--fill-2)'
                        : 'transparent',
                    color:
                      index === Math.min(file, activeTab.files.length - 1)
                        ? 'var(--fg)'
                        : 'var(--dim)',
                    fontSize: 12,
                    fontFamily: 'var(--font-mono)',
                    cursor: 'pointer',
                  }}
                >
                  {codeFile.name}
                </button>
              ))}
            </div>
          )}

          <div style={{ padding: 22, overflow: 'auto', flex: 1, minHeight: 0 }}>
            <pre
              style={{
                margin: 0,
                fontFamily: 'var(--font-mono)',
                fontSize: 13,
                lineHeight: 1.7,
              }}
            >
              {activeFile.code.split('\n').map((line, index) => (
                <div
                  key={index}
                  style={{ color: colorForLine(line), whiteSpace: 'pre' }}
                >
                  {line || ' '}
                </div>
              ))}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
