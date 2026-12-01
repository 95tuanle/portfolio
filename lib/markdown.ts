import type { Repository } from '@/lib/github';
import type { LeetCodeStats } from '@/lib/leetcode';
import type { Portfolio } from '@/lib/portfolio';
import type {
  Education,
  Experience,
  Link,
  RichText,
  SkillGroup,
} from '@/lib/readme';
import { getSummary } from '@/lib/site';
import { linkMentions } from '@/lib/social';

type Block = string | false | null | undefined;

const numberFormat = new Intl.NumberFormat('en-US');

/**
 * The portfolio as Markdown for language models and other tools, in the
 * llms.txt format (https://llmstxt.org): a title, a summary in a blockquote,
 * key facts and a section for each part of the page.
 */
export function toMarkdown(portfolio: Portfolio, siteUrl: URL) {
  const {
    profile,
    links,
    phone,
    about,
    experience,
    repositories,
    skills,
    education,
    leetCode,
    updatedAt,
  } = portfolio;

  const facts = [
    field('Portfolio', urlLink(siteUrl.href)),
    field('Location', profile.location),
    profile.isHireable && field('Available for hire', 'Yes'),
    profile.email &&
      field('Email', link(profile.email, `mailto:${profile.email}`)),
    phone && field('Phone', link(phone.label, phone.url)),
    profile.email &&
      field('Contact form', urlLink(new URL('#contact', siteUrl).href)),
    ...links.map(({ label, url }) => field(label, urlLink(url))),
    field('Last updated', updatedAt.slice(0, 10)),
  ];

  const markdown = blocks([
    `# ${profile.name}`,
    `> ${getSummary(portfolio)}`,
    profile.bio && richText(linkMentions(profile.bio.replace(/\s+/g, ' '))),
    lines(facts),
    section('About', about.map(richText)),
    section('Experience', experience.map(formatExperience)),
    section('Projects', [lines(repositories.map(formatRepository))]),
    section('Skills', [lines(skills.map(formatSkills))]),
    section('Education', education.map(formatEducation)),
    leetCode && section('LeetCode', [formatLeetCode(leetCode.stats)]),
  ]);
  return `${markdown}\n`;
}

function formatExperience({
  company,
  position,
  location,
  duration,
  technologies,
  responsibilities,
}: Experience) {
  return blocks([
    `### ${position ? `${position} at ${linkOrText(company)}` : linkOrText(company)}`,
    join([duration, location], ' · '),
    lines(responsibilities.map((text) => `- ${richText(text)}`)),
    technologies.length > 0 && `Technologies: ${technologies.join(', ')}`,
  ]);
}

function formatRepository({
  name,
  url,
  description,
  homepageUrl,
  topics,
  languages,
  stars,
  forks,
  isFork,
  isArchived,
  isPinned,
  pushedAt,
}: Repository) {
  const details = [
    description && sentence(description),
    languages.length > 0 &&
      `Languages: ${languages.map(({ name }) => name).join(', ')}.`,
    topics.length > 0 && `Topics: ${topics.join(', ')}.`,
    isPinned && 'Pinned.',
    isFork && 'Fork.',
    isArchived && 'Archived.',
    stars > 0 && `Stars: ${numberFormat.format(stars)}.`,
    forks > 0 && `Forks: ${numberFormat.format(forks)}.`,
    `Last updated: ${pushedAt.slice(0, 10)}.`,
    homepageUrl && `Website: ${urlLink(homepageUrl)}`,
  ];
  return `- ${link(name, url)}: ${join(details, ' ')}`;
}

function formatSkills({ category, skills }: SkillGroup) {
  return `- ${category ? `${category}: ` : ''}${skills.join(', ')}`;
}

function formatEducation({
  institution,
  degree,
  location,
  duration,
}: Education) {
  return blocks([
    `### ${degree ? `${degree}, ${linkOrText(institution)}` : linkOrText(institution)}`,
    join([duration, location], ' · '),
  ]);
}

function formatLeetCode({ ranking, difficulties }: LeetCodeStats) {
  return lines([
    ...difficulties.map(({ difficulty, solved, total }) =>
      field(
        difficulty === 'All' ? 'Problems solved' : difficulty,
        join(
          [
            numberFormat.format(solved),
            total !== null && numberFormat.format(total),
          ],
          ' of ',
        ),
      ),
    ),
    ranking !== null && field('Global ranking', numberFormat.format(ranking)),
  ]);
}

function section(title: string, content: Block[]) {
  const body = blocks(content);
  return body && `## ${title}\n\n${body}`;
}

function field(name: string, value: string | null) {
  return value && `- ${name}: ${value}`;
}

function richText(text: RichText) {
  return text.map(linkOrText).join('');
}

function linkOrText({ text, url }: Link) {
  return url ? link(text, url) : text;
}

/** A link that shows the URL without its protocol, such as `github.com/user`. */
function urlLink(url: string) {
  const parsed = URL.parse(url);
  const text = parsed
    ? `${parsed.host.replace(/^www\./, '')}${parsed.pathname.replace(/\/$/, '')}${parsed.search}${parsed.hash}`
    : url;
  return link(text, url);
}

function link(text: string, url: string) {
  const label = text.replace(/[\\[\]]/g, '\\$&');
  const destination = url.replace(
    /[()\s<>]/g,
    (character) =>
      `%${character.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')}`,
  );
  return `[${label}](${destination})`;
}

function sentence(text: string) {
  const trimmed = text.trim();
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function join(parts: Block[], separator: string) {
  return parts.filter(Boolean).join(separator);
}

function lines(parts: Block[]) {
  return join(parts, '\n');
}

function blocks(parts: Block[]) {
  return join(parts, '\n\n');
}
