import { LuArrowUpRight } from 'react-icons/lu';

import { ExternalLink } from '@/components/external-link';
import { Section } from '@/components/section';
import type { LeetCodeStats } from '@/lib/leetcode';

const BAR_COLORS: Record<string, string> = {
  Easy: 'bg-emerald-500',
  Medium: 'bg-amber-500',
  Hard: 'bg-rose-500',
};

const numberFormat = new Intl.NumberFormat('en-US');

export function LeetCode({
  stats,
  profileUrl,
}: {
  stats: LeetCodeStats;
  profileUrl: string;
}) {
  const overall = stats.difficulties.find(
    ({ difficulty }) => difficulty === 'All',
  );
  const levels = stats.difficulties.filter(
    ({ difficulty }) => difficulty !== 'All',
  );

  return (
    <Section
      id="leetcode"
      title="LeetCode"
      description="Problems solved while practicing algorithms and data structures."
    >
      <div className="grid gap-8 rounded-2xl border border-zinc-200 p-6 sm:grid-cols-[auto_1fr] sm:gap-12 sm:p-8 dark:border-zinc-800">
        <div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Problems solved
          </p>
          <p className="mt-1 text-5xl font-bold tracking-tight tabular-nums">
            {numberFormat.format(overall?.solved ?? 0)}
          </p>
          {overall?.total != null && (
            <p className="mt-1 text-sm text-zinc-500 tabular-nums dark:text-zinc-400">
              of {numberFormat.format(overall.total)}
            </p>
          )}
          {stats.ranking != null && (
            <p className="mt-4 text-sm text-zinc-600 tabular-nums dark:text-zinc-400">
              Global rank{' '}
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                #{numberFormat.format(stats.ranking)}
              </span>
            </p>
          )}
        </div>
        <dl className="flex flex-col justify-center gap-5">
          {levels.map(({ difficulty, solved, total }) => (
            <div
              key={difficulty}
              className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-sm"
            >
              <dt className="font-medium">{difficulty}</dt>
              <dd className="text-zinc-500 tabular-nums dark:text-zinc-400">
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {numberFormat.format(solved)}
                </span>
                {total != null && ` / ${numberFormat.format(total)}`}
              </dd>
              {total ? (
                <dd
                  aria-hidden
                  className="col-span-2 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
                >
                  <div
                    className={`h-full rounded-full ${BAR_COLORS[difficulty] ?? 'bg-zinc-500'}`}
                    style={{
                      width: `${Math.min(100, (solved / total) * 100)}%`,
                    }}
                  />
                </dd>
              ) : null}
            </div>
          ))}
        </dl>
      </div>
      <ExternalLink
        href={profileUrl}
        className="mt-6 inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
      >
        View LeetCode profile
        <LuArrowUpRight aria-hidden className="size-4" />
      </ExternalLink>
    </Section>
  );
}
