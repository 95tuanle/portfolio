import type { MetadataRoute } from 'next';

import { getPortfolio } from '@/lib/portfolio';
import { getAvatarUrl, getSiteDescription, getSiteTitle } from '@/lib/site';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const portfolio = await getPortfolio();
  const { profile } = portfolio;

  return {
    id: '/',
    name: getSiteTitle(portfolio),
    short_name: profile.login,
    description: getSiteDescription(portfolio),
    lang: 'en',
    start_url: '/',
    display: 'standalone',
    background_color: '#09090b',
    theme_color: '#09090b',
    icons: [192, 512].map((size) => ({
      src: getAvatarUrl(profile.avatarUrl, size),
      sizes: `${size}x${size}`,
    })),
  };
}
