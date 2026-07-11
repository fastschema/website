import { index, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  index('routes/home.tsx'),
  route('docs/*', 'routes/docs.tsx'),
  // Kept off the /api namespace on purpose: the in-browser demo owns /api/*
  // (the dash calls window.location.origin/api), and its root-scope service
  // worker would intercept /api/search and break docs search once launched.
  route('search-index', 'routes/search.ts'),
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
