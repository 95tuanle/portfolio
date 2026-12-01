/// <reference types="bun" />

import { describe, expect, test } from 'bun:test';

import { parseProfileReadme } from './readme';

const README = `# Jane Doe

Hi there!

## About

I build **fast** web apps at [Acme](https://acme.example).
Second line of the same paragraph.

[![Badge](https://img.example/badge.svg)](https://example.com)

- 🔭 Working on [Widgets](https://widgets.example)

## Contact Information

[+1 555 0100](tel:+15550100) | [jane@example.com](mailto:jane@example.com)

## Experience

### Acme

- Company: [Acme Corp](https://acme.example)
- Position: Software Engineer
- Location: Remote
- Duration: Jan 2024 — Present
- Technologies: TypeScript, [React](https://react.dev), , Node.js
- Responsibilities:
    - Built the **platform** with [Next.js](https://nextjs.org).
    - Shipped: many features.

### Globex

- Position: Intern
- Duration: 2023

## Education

### State University

- Institution: [State University](https://university.example)
- Degree: B.Sc. Computer Science
- Location: Springfield
- Duration: 2019 — 2023

## Skills

- Languages: TypeScript, Go
- Docker, Kubernetes
- Empty:

## GitHub Stats

![Stats](https://stats.example/card.svg)
[More stats](https://stats.example)
`;

describe('parseProfileReadme', () => {
  test('parses all supported sections', () => {
    expect(parseProfileReadme(README)).toEqual({
      about: [
        [
          { text: 'I build fast web apps at ', url: null },
          { text: 'Acme', url: 'https://acme.example' },
          { text: '. Second line of the same paragraph.', url: null },
        ],
        [
          { text: '🔭 Working on ', url: null },
          { text: 'Widgets', url: 'https://widgets.example' },
        ],
      ],
      contacts: [
        { label: '+1 555 0100', url: 'tel:+15550100' },
        { label: 'jane@example.com', url: 'mailto:jane@example.com' },
      ],
      experience: [
        {
          company: { text: 'Acme Corp', url: 'https://acme.example' },
          position: 'Software Engineer',
          location: 'Remote',
          duration: 'Jan 2024 — Present',
          technologies: ['TypeScript', 'React', 'Node.js'],
          responsibilities: [
            [
              { text: 'Built the platform with ', url: null },
              { text: 'Next.js', url: 'https://nextjs.org' },
              { text: '.', url: null },
            ],
            [{ text: 'Shipped: many features.', url: null }],
          ],
        },
        {
          company: { text: 'Globex', url: null },
          position: 'Intern',
          location: null,
          duration: '2023',
          technologies: [],
          responsibilities: [],
        },
      ],
      education: [
        {
          institution: {
            text: 'State University',
            url: 'https://university.example',
          },
          degree: 'B.Sc. Computer Science',
          location: 'Springfield',
          duration: '2019 — 2023',
        },
      ],
      skills: [
        { category: 'Languages', skills: ['TypeScript', 'Go'] },
        { category: null, skills: ['Docker', 'Kubernetes'] },
      ],
    });
  });

  test('handles CRLF line endings', () => {
    expect(parseProfileReadme(README.replaceAll('\n', '\r\n'))).toEqual(
      parseProfileReadme(README),
    );
  });

  test('returns empty lists when sections are missing', () => {
    expect(
      parseProfileReadme('# Jane Doe\n\n## Hobbies\n\n- Name: Jane'),
    ).toEqual({
      about: [],
      contacts: [],
      experience: [],
      education: [],
      skills: [],
    });
  });

  test('ignores headings inside code blocks', () => {
    const markdown = '## Experience\n\n```md\n## Education\n### Fake\n```\n';
    expect(parseProfileReadme(markdown).education).toEqual([]);
  });
});
