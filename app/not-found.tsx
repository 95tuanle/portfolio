import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page not found',
  // Drop the home page's canonical and robots tags; Next.js adds `noindex`.
  alternates: null,
  robots: null,
};

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="font-mono text-sm text-zinc-500 dark:text-zinc-400">
          404
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          This page doesn’t exist or has moved.
        </p>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- This boundary ships with every page; <Link> would add its JS to all of them. */}
        <a
          href="/"
          className="mt-6 inline-block rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Back to home
        </a>
      </div>
    </main>
  );
}
