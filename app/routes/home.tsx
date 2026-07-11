import type { Route } from './+types/home';
import { HomeNav } from '@/components/home/home-nav';
import { HomeHero } from '@/components/home/home-hero';
import { DemoProvider } from '@/components/home/demo-provider';
import { WasmDemoLauncher } from '@/components/home/wasm-demo-launcher';
import { ApiPlayground } from '@/components/home/api-playground';
import { HomeFeatures } from '@/components/home/home-features';
import { HomeHowItWorks } from '@/components/home/home-how-it-works';
import { HomeCodeShowcase } from '@/components/home/home-code-showcase';
import { HomeCta } from '@/components/home/home-cta';
import { HomeFooter } from '@/components/home/home-footer';
import '@/components/home/home.css';

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'FastSchema - Backend as a Service, defined in a schema' },
    {
      name: 'description',
      content:
        'Open-source Backend as a Service and Headless CMS. Model your content and FastSchema generates the database, REST APIs, OpenAPI docs and an admin dashboard instantly.',
    },
  ];
}

export default function Home() {
  return (
    <div className="fs-home">
      <HomeNav />
      <main>
        <HomeHero />
        <DemoProvider>
          <WasmDemoLauncher />
          <ApiPlayground />
        </DemoProvider>
        <HomeFeatures />
        <HomeHowItWorks />
        <HomeCodeShowcase />
        <HomeCta />
      </main>
      <HomeFooter />
    </div>
  );
}
