import type { ReactNode } from 'react';

export function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="border-t border-zinc-200 py-12 sm:py-16 dark:border-zinc-800"
    >
      <h2
        id={`${id}-heading`}
        className="text-2xl font-semibold tracking-tight text-balance"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-2 text-pretty text-zinc-600 dark:text-zinc-400">
          {description}
        </p>
      )}
      <div className="mt-8">{children}</div>
    </section>
  );
}
