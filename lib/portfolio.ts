import 'server-only';

import { cacheLife } from 'next/cache';

import {
  getProfile,
  getProfileReadme,
  getRepositories,
  type Profile,
  type Repository,
} from '@/lib/github';
import { getLeetCodeStats, type LeetCodeStats } from '@/lib/leetcode';
import { type Contact, parseProfileReadme, type Resume } from '@/lib/readme';
import { getSiteUrl } from '@/lib/site';
import {
  getLeetCodeUsername,
  getSocialLinks,
  isSameHost,
  type SocialLink,
} from '@/lib/social';

export type Portfolio = Omit<Resume, 'contacts'> & {
  profile: Profile;
  links: SocialLink[];
  phone: Contact | null;
  repositories: Repository[];
  leetCode: { url: string; stats: LeetCodeStats } | null;
  /** When the profile or a repository last changed (ISO 8601). */
  updatedAt: string;
};

/** Everything the site shows, from GitHub (profile, README, repositories) and LeetCode. */
export async function getPortfolio(): Promise<Portfolio> {
  'use cache';
  cacheLife({ revalidate: 3600 });

  const profile = await getProfile();
  // The profile's website is usually this site, which needs no link.
  const links = getSocialLinks(profile).filter(
    ({ url }) => !isSameHost(url, getSiteUrl()),
  );
  const leetCodeUrl = links.find(({ id }) => id === 'leetcode')?.url ?? null;
  const leetCodeUsername = leetCodeUrl && getLeetCodeUsername(leetCodeUrl);

  const [repositories, readme, leetCodeStats] = await Promise.all([
    getRepositories(),
    getProfileReadme(profile.login),
    leetCodeUsername
      ? getLeetCodeStats(leetCodeUsername).catch((error: unknown) => {
          console.error('Failed to fetch LeetCode stats:', error);
          return null;
        })
      : null,
  ]);
  const { contacts, ...resume } = parseProfileReadme(readme ?? '');

  return {
    ...resume,
    profile,
    links,
    phone: contacts.find(({ url }) => url.startsWith('tel:')) ?? null,
    repositories,
    leetCode:
      leetCodeUrl && leetCodeStats
        ? { url: leetCodeUrl, stats: leetCodeStats }
        : null,
    updatedAt: [profile.updatedAt, ...repositories.map((r) => r.pushedAt)]
      .map((date) => new Date(date))
      .reduce((latest, date) => (date > latest ? date : latest))
      .toISOString(),
  };
}
