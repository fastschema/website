import type { Route } from './+types/home';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { Link } from 'react-router';
import { baseOptions } from '@/lib/layout.shared';

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'FastSchema' },
    {
      name: 'description',
      content: 'All-in-One Backend as a Service with Headless CMS Power',
    },
  ];
}

export default function Home() {
  return (
    <HomeLayout {...baseOptions()}>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
        <h1 className="max-w-2xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Your entire backend, from a single schema.
        </h1>
        <p className="max-w-xl text-fd-muted-foreground">
          All-in-One Backend as a Service with Headless CMS power. One binary,
          a complete backend.
        </p>
        <Link
          className="rounded-[10px] bg-fd-primary px-5 py-3 text-sm font-semibold text-fd-primary-foreground shadow-[0_0_28px_color-mix(in_oklab,var(--color-fd-primary),transparent_68%)]"
          to="/docs"
        >
          Read the docs
        </Link>
      </div>
    </HomeLayout>
  );
}
