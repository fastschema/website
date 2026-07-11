import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { FastschemaLogo } from '@/components/home/fastschema-logo';
import { appName, gitConfig } from './shared';

// The logo's inner glyph reads --logo-ink; outside the homepage token scope we
// map it to the nav's own text color so it adapts to both themes.
const logoInk = { '--logo-ink': 'currentColor' } as React.CSSProperties;

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontWeight: 600,
            ...logoInk,
          }}
        >
          <FastschemaLogo width={26} height={19} />
          {appName}
        </span>
      ),
    },
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
