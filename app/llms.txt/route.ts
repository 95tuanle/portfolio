import { toMarkdown } from '@/lib/markdown';
import { getPortfolio } from '@/lib/portfolio';
import { getSiteUrl } from '@/lib/site';

/**
 * The page as Markdown for language models (https://llmstxt.org). Also served
 * at `/` for requests that accept `text/markdown` (see `next.config.ts`).
 */
export async function GET() {
  const siteUrl = getSiteUrl();
  return new Response(toMarkdown(await getPortfolio(), siteUrl), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Link: `<${siteUrl.href}>; rel="canonical"`,
    },
  });
}
