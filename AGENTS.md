<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project notes

- Check with `bun run lint && bun run typecheck && bun run format:check && bun test`. `bun run build` needs a real `GITHUB_TOKEN`.
- Never hardcode personal data. Everything comes from `getPortfolio()` in `lib/portfolio.ts`.
- Modules that import `server-only` can't run under `bun test`, so keep logic in pure modules next to their `*.test.ts`.
- `tsc` is TypeScript 7 (`@typescript/native`). `typescript` is aliased to TypeScript 6 for typescript-eslint.
- `app/not-found.tsx` ships with every page, so keep client components and `next/link` out of it.
- Use `getImageProps()` with a plain `<img>` instead of `<Image>`, and avoid `Intl` in client components (ICU startup is slow).
