import type { Graph, Organization } from 'schema-dts';

import type { Repository } from '@/lib/github';
import type { Portfolio } from '@/lib/portfolio';
import type { Link } from '@/lib/readme';
import {
  getAvatarUrl,
  getCurrentRoles,
  getSiteDescription,
  getSiteTitle,
} from '@/lib/site';

/** How many repository languages to list when the README has no skills. */
const LANGUAGE_COUNT = 10;

/**
 * Schema.org data about the page and its owner, for search engines and other
 * crawlers: https://developers.google.com/search/docs/appearance/structured-data/profile-page
 */
export function getStructuredData(portfolio: Portfolio, siteUrl: URL): Graph {
  const { profile, links, phone, experience, education, updatedAt } = portfolio;
  const url = siteUrl.href;
  const website = { '@id': `${url}#website` };
  const person = { '@id': `${url}#person` };
  const currentRoles = getCurrentRoles(experience);
  const currentCompanies = currentRoles.map(({ company }) => company);
  const pastCompanies = experience
    .filter((role) => !currentRoles.includes(role))
    .map(({ company }) => company);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        ...website,
        url,
        name: profile.name,
        inLanguage: 'en',
        publisher: person,
      },
      {
        '@type': 'ProfilePage',
        '@id': url,
        url,
        name: getSiteTitle(portfolio),
        description: getSiteDescription(portfolio),
        inLanguage: 'en',
        isPartOf: website,
        mainEntity: person,
        dateModified: updatedAt,
      },
      {
        '@type': 'Person',
        ...person,
        name: profile.name,
        alternateName: profile.login,
        description: profile.bio ?? undefined,
        url,
        image: getAvatarUrl(profile.avatarUrl, 512),
        email: profile.email ?? undefined,
        telephone: phone?.url.replace(/^tel:/, ''),
        homeLocation: profile.location
          ? { '@type': 'Place', name: profile.location }
          : undefined,
        jobTitle: nonEmpty(
          unique(currentRoles.flatMap(({ position }) => position ?? [])),
        ),
        worksFor: nonEmpty(toOrganizations(currentCompanies)),
        alumniOf: nonEmpty([
          ...toOrganizations(
            education.map(({ institution }) => institution),
            'EducationalOrganization',
          ),
          ...toOrganizations(
            pastCompanies.filter(
              (company) =>
                !currentCompanies.some(({ text }) => text === company.text),
            ),
          ),
        ]),
        knowsAbout: nonEmpty(getTopics(portfolio)),
        sameAs: nonEmpty(links.map(({ url }) => url)),
      },
    ],
  };
}

/** Skills and technologies from the README, or else the most used languages. */
function getTopics({ skills, experience, repositories }: Portfolio) {
  const topics = unique([
    ...skills.flatMap(({ skills }) => skills),
    ...experience.flatMap(({ technologies }) => technologies),
  ]);
  return topics.length > 0 ? topics : getTopLanguages(repositories);
}

function getTopLanguages(repositories: Repository[]) {
  const counts = new Map<string, number>();
  for (const { languages } of repositories.filter(({ isFork }) => !isFork)) {
    for (const { name } of languages) {
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  return [...counts]
    .toSorted(([, a], [, b]) => b - a)
    .slice(0, LANGUAGE_COUNT)
    .map(([name]) => name);
}

function toOrganizations(
  links: Link[],
  type: 'Organization' | 'EducationalOrganization' = 'Organization',
): Organization[] {
  return uniqueBy(links, ({ text }) => text).map(({ text, url }) => ({
    '@type': type,
    name: text,
    sameAs: url ?? undefined,
  }));
}

function unique(values: string[]) {
  return uniqueBy(values, (value) => value);
}

/** Keeps the first item for each case-insensitive key. */
function uniqueBy<T>(items: T[], getKey: (item: T) => string) {
  const keys = new Set<string>();
  return items.filter((item) => {
    const key = getKey(item).toLowerCase();
    if (keys.has(key)) return false;
    keys.add(key);
    return true;
  });
}

function nonEmpty<T>(items: T[]) {
  return items.length > 0 ? items : undefined;
}
