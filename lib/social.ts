import type { Profile } from '@/lib/github';
import type { RichText } from '@/lib/readme';

export type SocialLink = {
  /** Platform identifier, such as `github`, or `website` for other sites. */
  id: string;
  label: string;
  url: string;
};

type Platform = Omit<SocialLink, 'url'>;

// GitHub usernames: alphanumerics and single inner hyphens, up to 39 characters.
const MENTION = /(?<![\w@])(@[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38})/i;

/** GitHub's `SocialAccountProvider` values, except `GENERIC`. */
const PROVIDERS = {
  BLUESKY: { id: 'bluesky', label: 'Bluesky' },
  FACEBOOK: { id: 'facebook', label: 'Facebook' },
  HOMETOWN: { id: 'hometown', label: 'Hometown' },
  INSTAGRAM: { id: 'instagram', label: 'Instagram' },
  LINKEDIN: { id: 'linkedin', label: 'LinkedIn' },
  MASTODON: { id: 'mastodon', label: 'Mastodon' },
  NPM: { id: 'npm', label: 'npm' },
  REDDIT: { id: 'reddit', label: 'Reddit' },
  THREADS: { id: 'threads', label: 'Threads' },
  TWITCH: { id: 'twitch', label: 'Twitch' },
  TWITTER: { id: 'x', label: 'X' },
  YOUTUBE: { id: 'youtube', label: 'YouTube' },
} satisfies Record<string, Platform>;

/** Known platforms by domain, for accounts that GitHub lists as `GENERIC`. */
const DOMAINS: Record<string, Platform> = {
  'bsky.app': PROVIDERS.BLUESKY,
  'dev.to': { id: 'devto', label: 'DEV' },
  'facebook.com': PROVIDERS.FACEBOOK,
  'github.com': { id: 'github', label: 'GitHub' },
  'gitlab.com': { id: 'gitlab', label: 'GitLab' },
  'instagram.com': PROVIDERS.INSTAGRAM,
  'kaggle.com': { id: 'kaggle', label: 'Kaggle' },
  'leetcode.com': { id: 'leetcode', label: 'LeetCode' },
  'linkedin.com': PROVIDERS.LINKEDIN,
  'medium.com': { id: 'medium', label: 'Medium' },
  'npmjs.com': PROVIDERS.NPM,
  'reddit.com': PROVIDERS.REDDIT,
  'stackoverflow.com': { id: 'stackoverflow', label: 'Stack Overflow' },
  'threads.com': PROVIDERS.THREADS,
  'threads.net': PROVIDERS.THREADS,
  'twitch.tv': PROVIDERS.TWITCH,
  'twitter.com': PROVIDERS.TWITTER,
  'x.com': PROVIDERS.TWITTER,
  'youtube.com': PROVIDERS.YOUTUBE,
};

/**
 * The GitHub profile followed by its social accounts (in profile order), the
 * X account and the website, without duplicates.
 */
export function getSocialLinks({
  url,
  socialAccounts,
  twitterUsername,
  websiteUrl,
}: Pick<
  Profile,
  'url' | 'socialAccounts' | 'twitterUsername' | 'websiteUrl'
>): SocialLink[] {
  const providers: Partial<Record<string, Platform>> = PROVIDERS;
  const links: SocialLink[] = [
    { id: 'github', label: 'GitHub', url },
    ...socialAccounts.map(({ provider, url }) => ({
      ...(providers[provider] ?? getPlatform(url)),
      url,
    })),
  ];
  if (twitterUsername && !links.some(({ id }) => id === 'x')) {
    links.push({
      ...PROVIDERS.TWITTER,
      url: `https://x.com/${twitterUsername}`,
    });
  }
  if (websiteUrl) {
    const url = /^https?:\/\//i.test(websiteUrl)
      ? websiteUrl
      : `https://${websiteUrl}`;
    links.push({ id: 'website', label: 'Website', url });
  }

  const seen = new Set<string>();
  return links.filter(({ url }) => {
    const key = normalizeUrl(url);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Whether two URLs have the same hostname, ignoring `www.`. */
export function isSameHost(a: string | URL, b: string | URL) {
  const hostname = getHostname(a);
  return hostname !== null && hostname === getHostname(b);
}

/** Links `@user` and `@organization` mentions to GitHub, as GitHub does. */
export function linkMentions(text: string): RichText {
  return text
    .split(MENTION)
    .map((part, index) => ({
      text: part,
      url: index % 2 === 1 ? `https://github.com/${part.slice(1)}` : null,
    }))
    .filter(({ text }) => text);
}

/** `https://leetcode.com/u/<username>/` → `<username>` */
export function getLeetCodeUsername(profileUrl: string) {
  const segments = URL.parse(profileUrl)?.pathname.split('/').filter(Boolean);
  return segments?.at(-1) ?? null;
}

function getPlatform(url: string): Platform {
  const hostname = getHostname(url);
  const domain = Object.keys(DOMAINS).find(
    (domain) => hostname === domain || hostname?.endsWith(`.${domain}`),
  );
  return (
    (domain && DOMAINS[domain]) || { id: 'website', label: hostname ?? url }
  );
}

function getHostname(url: string | URL) {
  return URL.parse(url)?.hostname.replace(/^www\./, '') ?? null;
}

/** Lowercase hostname (without `www.`), path and query, for comparisons. */
function normalizeUrl(url: string) {
  const parsed = URL.parse(url);
  if (!parsed) return url.toLowerCase();
  const path = parsed.pathname.replace(/\/+$/, '');
  return `${getHostname(parsed)}${path}${parsed.search}`.toLowerCase();
}
