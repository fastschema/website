import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from 'react-router';
import { RootProvider } from 'fumadocs-ui/provider/react-router';
import type { Route } from './+types/root';
import './lib/fonts';
import './global.css';
import NotFound from './routes/not-found';
import { DeferredSearchDialog } from './components/deferred-search-dialog';
// Inter's latin subset paints the largest-contentful element (the hero
// headline), so preload it (Vite hashes the URL to match the @font-face src) to
// land the web font with the first render. That kept the homepage's sole
// layout-shift culprit at zero. The mono face is deliberately left at normal
// priority: it only dresses below-the-fold code, and preloading it stole
// bandwidth from the LCP font on slow connections.
import interLatin from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';

export const links: Route.LinksFunction = () => [
  {
    rel: 'preload',
    as: 'font',
    type: 'font/woff2',
    href: interLatin,
    crossOrigin: 'anonymous',
  },
  { rel: 'icon', type: 'image/svg+xml', href: '/fastschema-logo-small.svg' },
  { rel: 'icon', type: 'image/png', href: '/fastschema-logo-small.png' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="flex flex-col min-h-screen">
        <RootProvider
          theme={{ defaultTheme: 'dark' }}
          search={{
            options: { type: 'static', api: '/search-index' },
            SearchDialog: DeferredSearchDialog,
          }}
        >
          {children}
        </RootProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = 'Oops!';
  let details = 'An unexpected error occurred.';
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) return <NotFound />;
    message = 'Error';
    details = error.statusText;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 w-full max-w-[1400px] mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
