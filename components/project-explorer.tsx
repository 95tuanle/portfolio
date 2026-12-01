'use client';

import { type ReactNode, useState } from 'react';
import {
  LuArrowUpRight,
  LuGitFork,
  LuPin,
  LuSearch,
  LuStar,
} from 'react-icons/lu';

import { TagList } from '@/components/tag-list';
import type { Repository } from '@/lib/github';

const PAGE_SIZE = 12;
const LANGUAGE_FILTERS = 8;

// Formatted by hand: the first Intl formatter on a page loads ICU data, which
// costs more main-thread time than the rest of this module.
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** "Mar 2026" in UTC, so server and client render the same text. */
function formatMonth(iso: string) {
  const date = new Date(iso);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** Searchable, filterable project grid that reveals results page by page. */
export function ProjectExplorer({
  repositories,
}: {
  repositories: Repository[];
}) {
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const languages = getTopLanguages(repositories);
  const results = filterRepositories(repositories, query, language);
  const hiddenCount = results.length - visibleCount;

  function updateFilters(next: { query?: string; language?: string | null }) {
    if (next.query !== undefined) setQuery(next.query);
    if (next.language !== undefined) setLanguage(next.language);
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        <label className="relative block max-w-sm">
          <span className="sr-only">Search projects</span>
          <LuSearch
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-400"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => updateFilters({ query: event.target.value })}
            placeholder="Search projects"
            className="w-full rounded-full border border-zinc-200 bg-transparent py-2 pr-4 pl-10 text-sm placeholder:text-zinc-400 dark:border-zinc-800"
          />
        </label>
        {languages.length > 1 && (
          <div
            role="group"
            aria-label="Filter by language"
            className="flex flex-wrap gap-2"
          >
            <FilterButton
              pressed={language === null}
              onClick={() => updateFilters({ language: null })}
            >
              All
            </FilterButton>
            {languages.map((name) => (
              <FilterButton
                key={name}
                pressed={language === name}
                onClick={() =>
                  updateFilters({ language: language === name ? null : name })
                }
              >
                {name}
              </FilterButton>
            ))}
          </div>
        )}
      </div>

      <p aria-live="polite" className="mt-6 text-sm text-zinc-500">
        {results.length === repositories.length
          ? `${repositories.length} projects`
          : `${results.length} of ${repositories.length} projects`}
      </p>

      {results.length > 0 ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {results.slice(0, visibleCount).map((repository) => (
            <ProjectCard key={repository.id} repository={repository} />
          ))}
        </ul>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-zinc-300 p-10 text-center dark:border-zinc-700">
          <p className="text-zinc-600 dark:text-zinc-400">
            No projects match your search.
          </p>
          <button
            type="button"
            onClick={() => updateFilters({ query: '', language: null })}
            className="mt-3 text-sm font-medium underline underline-offset-4"
          >
            Clear filters
          </button>
        </div>
      )}

      {hiddenCount > 0 && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setVisibleCount(visibleCount + PAGE_SIZE)}
            className="rounded-full border border-zinc-200 px-5 py-2 text-sm font-medium transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Show more{' '}
            <span className="text-zinc-500 tabular-nums">({hiddenCount})</span>
          </button>
        </div>
      )}
    </>
  );
}

function ProjectCard({ repository }: { repository: Repository }) {
  const {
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
  } = repository;

  return (
    <li className="relative flex flex-col rounded-xl border border-zinc-200 p-5 transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/60">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold break-all">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-hidden focus-visible:after:outline-2 focus-visible:after:outline-zinc-500"
          >
            {name}
          </a>
        </h3>
        <div className="flex shrink-0 gap-1.5">
          {isPinned && (
            <Badge>
              <LuPin aria-hidden className="size-3" />
              Pinned
            </Badge>
          )}
          {isFork && <Badge>Fork</Badge>}
          {isArchived && <Badge>Archived</Badge>}
        </div>
      </div>
      {description && (
        <p className="mt-2 line-clamp-3 text-sm text-pretty text-zinc-600 dark:text-zinc-400">
          {description}
        </p>
      )}
      <TagList label="Topics" tags={topics} className="mt-3" />
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 text-xs text-zinc-500 dark:text-zinc-400">
        {languages.slice(0, 3).map(({ name, color }) => (
          <span key={name} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="size-2.5 rounded-full bg-zinc-400"
              style={color ? { backgroundColor: color } : undefined}
            />
            {name}
          </span>
        ))}
        {stars > 0 && (
          <span className="inline-flex items-center gap-1">
            <LuStar aria-label="Stars" className="size-3.5" />
            {stars}
          </span>
        )}
        {forks > 0 && (
          <span className="inline-flex items-center gap-1">
            <LuGitFork aria-label="Forks" className="size-3.5" />
            {forks}
          </span>
        )}
        <time dateTime={pushedAt}>Updated {formatMonth(pushedAt)}</time>
        {homepageUrl && (
          <a
            href={homepageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 ml-auto inline-flex items-center gap-0.5 font-medium text-zinc-700 underline-offset-4 hover:underline dark:text-zinc-300"
          >
            Website
            <LuArrowUpRight aria-hidden className="size-3.5" />
            <span className="sr-only"> for {name}</span>
          </a>
        )}
      </div>
    </li>
  );
}

function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-2 py-0.5 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
      {children}
    </span>
  );
}

function FilterButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className="rounded-full border border-zinc-200 px-3 py-1 text-sm text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-900 aria-pressed:border-zinc-900 aria-pressed:bg-zinc-900 aria-pressed:text-white dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100 dark:aria-pressed:border-zinc-100 dark:aria-pressed:bg-zinc-100 dark:aria-pressed:text-zinc-900"
    >
      {children}
    </button>
  );
}

/** Most common languages across repositories. */
function getTopLanguages(repositories: Repository[]) {
  const counts = new Map<string, number>();
  for (const { languages } of repositories) {
    for (const { name } of languages) {
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  return [...counts]
    .sort(([a, x], [b, y]) => y - x || (a < b ? -1 : a > b ? 1 : 0))
    .slice(0, LANGUAGE_FILTERS)
    .map(([name]) => name);
}

function filterRepositories(
  repositories: Repository[],
  query: string,
  language: string | null,
) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return repositories.filter((repository) => {
    if (
      language &&
      !repository.languages.some(({ name }) => name === language)
    ) {
      return false;
    }
    const text = [
      repository.name,
      repository.description ?? '',
      ...repository.topics,
      ...repository.languages.map(({ name }) => name),
    ]
      .join(' ')
      .toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}
