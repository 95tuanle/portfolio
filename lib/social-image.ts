import { createHash } from 'node:crypto';

import type { Portfolio } from '@/lib/portfolio';
import { getAvatarUrl, getHeadline, truncate } from '@/lib/site';

/** The size that Open Graph and X recommend for large link previews. */
export const SOCIAL_IMAGE_SIZE = { width: 1200, height: 630 };

/** The text and avatar shown in link previews of the site. */
export function getSocialCard(
  { profile, experience }: Portfolio,
  siteUrl: URL,
) {
  const tagline = getHeadline({ experience }) ?? profile.bio;
  return {
    name: profile.name,
    tagline: tagline && truncate(tagline, 100),
    location: profile.location,
    avatarUrl: getAvatarUrl(profile.avatarUrl, 320),
    site: siteUrl.host.replace(/^www\./, ''),
    github: `github.com/${profile.login}`,
  };
}

/** Open Graph metadata for `/og.png`, versioned so previews update with it. */
export function getSocialImage(portfolio: Portfolio, siteUrl: URL) {
  const card = getSocialCard(portfolio, siteUrl);
  const version = createHash('sha256')
    .update(JSON.stringify(card))
    .digest('base64url')
    .slice(0, 8);

  return {
    url: `/og.png?v=${version}`,
    ...SOCIAL_IMAGE_SIZE,
    alt: card.tagline ? `${card.name} – ${card.tagline}` : card.name,
    type: 'image/png',
  };
}
