import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata, Viewport } from 'next';

import { getPortfolio } from '@/lib/portfolio';
import {
  getAvatarUrl,
  getSiteDescription,
  getSiteTitle,
  getSiteUrl,
} from '@/lib/site';
import { getSocialImage } from '@/lib/social-image';

import './globals.css';

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPortfolio();
  const { profile } = portfolio;
  const siteUrl = getSiteUrl();
  const title = getSiteTitle(portfolio);
  const description = getSiteDescription(portfolio);
  const image = getSocialImage(portfolio, siteUrl);
  const { GOOGLE_SITE_VERIFICATION, BING_SITE_VERIFICATION } = process.env;

  return {
    metadataBase: siteUrl,
    title: { default: title, template: `%s – ${profile.name}` },
    description,
    applicationName: profile.name,
    authors: [{ name: profile.name, url: profile.url }],
    creator: profile.name,
    alternates: {
      canonical: '/',
      types: { 'text/markdown': '/llms.txt' },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    icons: {
      icon: { url: getAvatarUrl(profile.avatarUrl, 32), sizes: '32x32' },
      apple: { url: getAvatarUrl(profile.avatarUrl, 180), sizes: '180x180' },
    },
    openGraph: {
      type: 'profile',
      url: '/',
      siteName: profile.name,
      locale: 'en_US',
      title,
      description,
      username: profile.login,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: profile.twitterUsername
        ? `@${profile.twitterUsername}`
        : undefined,
      images: [image],
    },
    verification: {
      google: GOOGLE_SITE_VERIFICATION,
      other: BING_SITE_VERIFICATION
        ? { 'msvalidate.01': BING_SITE_VERIFICATION }
        : undefined,
    },
  };
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  // Vercel serves the analytics scripts, so they would fail anywhere else.
  const isVercel = process.env.VERCEL === '1';

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className="scroll-smooth antialiased motion-reduce:scroll-auto"
    >
      <body className="bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        {children}
        {isVercel && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
