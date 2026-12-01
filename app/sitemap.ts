import type { MetadataRoute } from 'next';

import { getPortfolio } from '@/lib/portfolio';
import { getSiteUrl } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { updatedAt } = await getPortfolio();
  return [{ url: getSiteUrl().href, lastModified: updatedAt }];
}
