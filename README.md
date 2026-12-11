# Portfolio

[![CI](https://github.com/95tuanle/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/95tuanle/portfolio/actions/workflows/ci.yml)

A portfolio generated from a GitHub profile: [nguyenanhtuanle.com](https://nguyenanhtuanle.com). No content lives in the code. Edit your GitHub profile, [profile README](#profile-readme) or repositories, and the site updates within an hour.

- **Content**: GitHub profile and social links, README sections, public repositories (pinned first), LeetCode stats and a contact form.
- **Fast**: prerendered with Cache Components, with inlined CSS and system fonts. JavaScript only runs for project search and the contact form.
- **SEO**: metadata, a generated Open Graph image, JSON-LD, a sitemap and robots.txt.
- **AI-readable**: [`/llms.txt`](https://nguyenanhtuanle.com/llms.txt), which `/` also serves when the request accepts `text/markdown`.

Built with Next.js 16, React 19, Tailwind CSS 4, TypeScript and Bun, and deployed on Vercel.

## Setup

```bash
bun install
cp .env.example .env.local
bun dev
```

| Variable                         | Description                                                                                                                                                                  |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GITHUB_TOKEN`                   | Required. A [fine-grained token](https://github.com/settings/personal-access-tokens) with public read access. The site shows the token owner's profile.                      |
| `RESEND_API_KEY`                 | Sends contact form messages. The form appears when your GitHub profile has a public email, and that email's domain must be [verified in Resend](https://resend.com/domains). |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public site key for the contact form's Cloudflare Turnstile widget.                                                                                                          |
| `TURNSTILE_SECRET_KEY`           | Secret key for server-side Turnstile verification.                                                                                                                           |
| `TURNSTILE_HOSTNAMES`            | Comma-separated Siteverify hostnames by environment; set the actual production and preview domains. Do not allow localhost or 127.0.0.1 in production. Use exact host match. |
| `SITE_URL`                       | Canonical URL. Defaults to the Vercel production domain.                                                                                                                     |
| `GOOGLE_SITE_VERIFICATION`       | Google Search Console code.                                                                                                                                                  |
| `BING_SITE_VERIFICATION`         | Bing Webmaster Tools code.                                                                                                                                                   |

Run the checks with `bun run lint && bun run typecheck && bun run format:check && bun test`. CI runs them too.

On Vercel, enable Web Analytics and Speed Insights in the dashboard, and redeploy to show GitHub changes immediately.

Add the widget's site key, secret key, and comma-separated `TURNSTILE_HOSTNAMES` to your deployment environment, then redeploy. The hostname list must match the hostnames returned by Siteverify for that deployment; do not include `localhost` or `127.0.0.1` in production. For local development, set those local hostnames in `.env.local` and allow them in the widget configuration. Without all three settings the contact form cannot send; visitors can use the email link instead. Turnstile requires JavaScript and contacts Cloudflare. The form does not send an automatic reply to unverified email addresses.

## Profile README

The site reads these sections from the `README.md` of your `<username>/<username>` repository and ignores everything else.

```markdown
## About

The first paragraph is the meta description, so keep it near 150 characters.

## Contact Information

[+1 555 0100](tel:+15550100)

## Experience

### Acme

- Company: [Acme Corp](https://acme.example)
- Position: Software Engineer
- Location: Remote
- Duration: Jan 2024 — Present
- Technologies: TypeScript, React
- Responsibilities:
  - Built the platform.

## Education

### State University

- Institution: [State University](https://university.example)
- Degree: B.Sc. Computer Science
- Location: Springfield
- Duration: Sep 2019 — May 2023

## Skills

- Languages: TypeScript, Go
- Cloud: AWS, Docker
```

The role whose duration ends in `Present` sets the page title. Contact Information is only used for the phone number. All other links come from your GitHub profile.
