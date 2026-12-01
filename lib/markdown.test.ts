/// <reference types="bun" />

import { expect, test } from 'bun:test';

import { portfolio } from './fixtures';
import { toMarkdown } from './markdown';

const siteUrl = new URL('https://jane.example');

test('starts with the name, a summary and key facts', () => {
  expect(toMarkdown(portfolio, siteUrl)).toStartWith(`# Jane Doe

> Senior Engineer at Acme, based in Paris, France. Previously at Initech.

Engineer [@acme-corp](https://github.com/acme-corp).

- Portfolio: [jane.example](https://jane.example/)
- Location: Paris, France
- Available for hire: Yes
- Email: [jane@example.com](mailto:jane@example.com)
- Phone: [+1 555 0100](tel:+15550100)
- Contact form: [jane.example#contact](https://jane.example/#contact)
- GitHub: [github.com/janedoe](https://github.com/janedoe)
- LinkedIn: [linkedin.com/in/janedoe](https://www.linkedin.com/in/janedoe/)
- Last updated: 2026-11-20

## Experience

### Senior Engineer at [Acme](https://acme.example)

Jan 2024 — Present · Paris, France

- Built [the \\[new\\] platform](https://acme.example/%28new%29).

Technologies: TypeScript, Go
`);
});

test('lists projects, skills, education and LeetCode stats', () => {
  expect(toMarkdown(portfolio, siteUrl)).toEndWith(`
## Projects

- [portfolio](https://github.com/janedoe/portfolio): My website. Languages: TypeScript, CSS. Topics: nextjs, react. Pinned. Stars: 3. Last updated: 2026-11-20. Website: [jane.example](https://jane.example)
- [old-fork](https://github.com/janedoe/old-fork): Languages: Java. Fork. Archived. Last updated: 2021-01-01.

## Skills

- Languages: TypeScript, Go, Python

## Education

### BSc Computer Science, [Example University](https://uni.example)

2016 – 2019 · Lyon, France

## LeetCode

- Problems solved: 300 of 3,500
- Easy: 150 of 900
- Medium: 120 of 1,800
- Hard: 30 of 800
- Global ranking: 12,345
`);
});

test('leaves out empty sections', () => {
  const markdown = toMarkdown(
    { ...portfolio, repositories: [], skills: [], leetCode: null },
    siteUrl,
  );
  expect(markdown).not.toContain('## Projects');
  expect(markdown).not.toContain('## Skills');
  expect(markdown).not.toContain('## LeetCode');
  expect(markdown).toEndWith('2016 – 2019 · Lyon, France\n');
});
