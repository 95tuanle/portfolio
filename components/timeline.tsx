import type { ReactNode } from 'react';

import { parseDuration } from '@/lib/dates';

export function Timeline({ children }: { children: ReactNode }) {
  return (
    <ol className="relative ml-1.5 border-l border-zinc-200 dark:border-zinc-800">
      {children}
    </ol>
  );
}

export function TimelineItem({ children }: { children: ReactNode }) {
  return (
    <li className="pb-10 pl-7 last:pb-0">
      <span
        aria-hidden
        className="absolute -left-1.5 mt-1.5 size-3 rounded-full border-2 border-white bg-zinc-400 dark:border-zinc-950 dark:bg-zinc-500"
      />
      {children}
    </li>
  );
}

/** Title on the left, dates on the right (stacked on narrow screens). */
export function TimelineHeading({
  title,
  duration,
}: {
  title: ReactNode;
  duration: string | null;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
        {title}
      </h3>
      {duration && (
        <p className="text-sm text-zinc-500 tabular-nums dark:text-zinc-400">
          {parseDuration(duration).parts.map(({ text, dateTime }, index) =>
            dateTime ? (
              <time key={index} dateTime={dateTime}>
                {text}
              </time>
            ) : (
              text
            ),
          )}
        </p>
      )}
    </div>
  );
}
