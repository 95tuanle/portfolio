import { parseDuration } from '@/lib/dates';
import type { Profile } from '@/lib/github';
import type { Portfolio } from '@/lib/portfolio';
import type { Experience, RichText } from '@/lib/readme';

/** Search engines show about this many characters of a description. */
const DESCRIPTION_LENGTH = 160;

const listFormat = new Intl.ListFormat('en', { type: 'conjunction' });

/** Canonical origin used for metadata, robots.txt and the sitemap. */
export function getSiteUrl() {
  const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL, PORT } = process.env;
  if (SITE_URL) return new URL(SITE_URL);
  if (VERCEL_PROJECT_PRODUCTION_URL) {
    return new URL(`https://${VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  return new URL(`http://localhost:${PORT ?? 3000}`);
}

/** GitHub avatar resized to `size`×`size` pixels. */
export function getAvatarUrl(avatarUrl: string, size: number) {
  const url = new URL(avatarUrl);
  url.searchParams.set('s', String(size));
  return url.toString();
}

/** Roles whose duration ends in "Present". */
export function getCurrentRoles(experience: Experience[]) {
  return experience.filter(
    ({ duration }) => duration !== null && parseDuration(duration).ongoing,
  );
}

/** "Position at Company" */
function formatRole({ position, company }: Experience) {
  return position ? `${position} at ${company.text}` : company.text;
}

/** The current role, such as "Software Engineer at Acme". */
export function getHeadline({ experience }: Pick<Portfolio, 'experience'>) {
  const [role] = getCurrentRoles(experience);
  return role ? formatRole(role) : null;
}

/** "Name – Current Position", for the `<title>` and link previews. */
export function getSiteTitle({
  profile,
  experience,
}: Pick<Portfolio, 'profile' | 'experience'>) {
  const [role] = getCurrentRoles(experience);
  return `${profile.name} – ${role?.position ?? 'Portfolio'}`;
}

/** An introduction written from the current and past roles, or else the bio. */
export function getSummary({
  profile,
  experience,
}: Pick<Portfolio, 'profile' | 'experience'>) {
  const summary =
    summarizeExperience(profile, experience) ?? summarizeProfile(profile);
  return summary.replace(/\s+/g, ' ').trim();
}

/**
 * A description for search results: the first paragraph of the README's
 * "About" section, or else the summary.
 */
export function getSiteDescription(
  portfolio: Pick<Portfolio, 'profile' | 'about' | 'experience'>,
) {
  const [paragraph] = portfolio.about;
  return truncate(
    paragraph ? toPlainText(paragraph) : getSummary(portfolio),
    DESCRIPTION_LENGTH,
  );
}

function toPlainText(text: RichText) {
  return text.map((segment) => segment.text).join('');
}

/** Shortens `text` to at most `length` characters, at a word boundary. */
export function truncate(text: string, length: number) {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= length) return normalized;
  const end = normalized.lastIndexOf(' ', length - 1);
  const cut = normalized.slice(0, end > 0 ? end : length - 1);
  return `${cut.replace(/[\s,;:.–—-]+$/, '')}…`;
}

/** "Engineer at Acme, based in Paris. Previously at Initech and Hooli." */
function summarizeExperience({ location }: Profile, experience: Experience[]) {
  const current = getCurrentRoles(experience);
  if (current.length === 0) return null;

  const currentCompanies = new Set(current.map(({ company }) => company.text));
  const previousCompanies = new Set(
    experience
      .map(({ company }) => company.text)
      .filter((company) => !currentCompanies.has(company)),
  );
  const roles = listFormat.format(current.map(formatRole));

  return [
    location ? `${roles}, based in ${location}.` : `${roles}.`,
    previousCompanies.size > 0 &&
      `Previously at ${listFormat.format(previousCompanies)}.`,
  ]
    .filter(Boolean)
    .join(' ');
}

function summarizeProfile({ name, bio, location }: Profile) {
  const sentences = [
    bio && bio.trim().replace(/(?<![.!?])$/, '.'),
    location && `Based in ${location}.`,
  ].filter(Boolean);
  return sentences.length > 0 ? sentences.join(' ') : `Portfolio of ${name}.`;
}
