import type { Route } from './+types/docs';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from 'fumadocs-ui/layouts/docs/page';
import { source } from '@/lib/source';
import browserCollections from 'collections/browser';
import { baseOptions } from '@/lib/layout.shared';
import { useFumadocsLoader } from 'fumadocs-core/source/client';
import { useMDXComponents } from '@/components/mdx';
import {
  DocsPageActions,
  DocsPageActionsProvider,
} from '@/components/docs/docs-page-actions';

export async function loader({ params }: Route.LoaderArgs) {
  const slugs = params['*'].split('/').filter((v) => v.length > 0);
  const page = source.getPage(slugs);
  if (!page) throw new Response('Not found', { status: 404 });

  return {
    path: page.path,
    // Raw-markdown twin emitted by scripts/emit-docs-markdown.mjs at build time.
    mdUrl: page.url === '/docs' ? '/docs/index.md' : `${page.url}.md`,
    editUrl: `https://github.com/fastschema/website/edit/master/content/docs/${page.path}`,
    pageTree: await source.serializePageTree(source.getPageTree()),
  };
}

const clientLoader = browserCollections.docs.createClientLoader({
  component({ toc, frontmatter, default: Mdx }) {
    return (
      <DocsPage toc={toc} role="main">
        <title>{frontmatter.title}</title>
        <meta name="description" content={frontmatter.description} />
        <DocsTitle>{frontmatter.title}</DocsTitle>
        <DocsPageActions />
        <DocsDescription>{frontmatter.description}</DocsDescription>
        <DocsBody>
          <Mdx components={useMDXComponents()} />
        </DocsBody>
      </DocsPage>
    );
  },
});

export default function Page({ loaderData }: Route.ComponentProps) {
  const { path, pageTree } = useFumadocsLoader(loaderData);
  const { mdUrl, editUrl } = loaderData;

  return (
    <DocsLayout {...baseOptions()} tree={pageTree}>
      <DocsPageActionsProvider value={{ mdUrl, editUrl }}>
        {clientLoader.useContent(path)}
      </DocsPageActionsProvider>
    </DocsLayout>
  );
}
