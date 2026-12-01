import { cacheLife } from 'next/cache';
import { ImageResponse } from 'next/og';

import { getPortfolio } from '@/lib/portfolio';
import { getSiteUrl } from '@/lib/site';
import { getSocialCard, SOCIAL_IMAGE_SIZE } from '@/lib/social-image';

// Formats that the image renderer supports.
const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/gif']);

/** Image for link previews on social media and in chat apps. */
export async function GET() {
  const card = getSocialCard(await getPortfolio(), getSiteUrl());
  const avatar = await getDataUrl(card.avatarUrl);

  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: '72px 80px',
        backgroundColor: '#09090b',
        color: '#fafafa',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {avatar && (
          // eslint-disable-next-line @next/next/no-img-element -- rendered to PNG
          <img
            src={avatar}
            alt=""
            width={160}
            height={160}
            style={{ borderRadius: 9999, border: '2px solid #27272a' }}
          />
        )}
        <div
          style={{
            marginTop: 40,
            fontSize: 72,
            letterSpacing: -2,
            lineHeight: 1.1,
          }}
        >
          {card.name}
        </div>
        {card.tagline && (
          <div
            style={{
              marginTop: 20,
              fontSize: 36,
              lineHeight: 1.3,
              color: '#a1a1aa',
            }}
          >
            {card.tagline}
          </div>
        )}
        {card.location && (
          <div style={{ marginTop: 12, fontSize: 28, color: '#71717a' }}>
            {card.location}
          </div>
        )}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          paddingTop: 32,
          borderTop: '1px solid #27272a',
          fontSize: 28,
          color: '#a1a1aa',
        }}
      >
        <div>{card.site}</div>
        <div>{card.github}</div>
      </div>
    </div>,
    SOCIAL_IMAGE_SIZE,
  );
}

/** Downloads an image as a `data:` URL, or `null` if it cannot be rendered. */
async function getDataUrl(url: string) {
  'use cache';
  cacheLife({ revalidate: 3600 });

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    const type = response.headers.get('content-type')?.split(';')[0];
    if (!response.ok || !type || !IMAGE_TYPES.has(type)) return null;
    const data = Buffer.from(await response.arrayBuffer()).toString('base64');
    return `data:${type};base64,${data}`;
  } catch (error) {
    console.error('Failed to fetch the avatar for the social image:', error);
    return null;
  }
}
