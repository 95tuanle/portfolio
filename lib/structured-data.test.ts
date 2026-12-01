/// <reference types="bun" />

import { expect, test } from 'bun:test';

import { portfolio } from './fixtures';
import { getStructuredData } from './structured-data';

const siteUrl = new URL('https://jane.example');

test('describes the page and the person it is about', () => {
  const { '@graph': graph } = getStructuredData(portfolio, siteUrl);

  expect(graph).toMatchObject([
    { '@type': 'WebSite', '@id': 'https://jane.example/#website' },
    {
      '@type': 'ProfilePage',
      mainEntity: { '@id': 'https://jane.example/#person' },
      dateModified: '2026-11-20T10:00:00Z',
    },
    {
      '@type': 'Person',
      '@id': 'https://jane.example/#person',
      name: 'Jane Doe',
      alternateName: 'janedoe',
      telephone: '+15550100',
      jobTitle: ['Senior Engineer'],
      worksFor: [
        {
          '@type': 'Organization',
          name: 'Acme',
          sameAs: 'https://acme.example',
        },
      ],
      alumniOf: [
        { '@type': 'EducationalOrganization', name: 'Example University' },
        { '@type': 'Organization', name: 'Initech' },
      ],
      knowsAbout: ['TypeScript', 'Go', 'Python', 'Java'],
      sameAs: [
        'https://github.com/janedoe',
        'https://www.linkedin.com/in/janedoe/',
      ],
    },
  ]);
});

test('falls back to the languages of non-fork repositories', () => {
  const { '@graph': graph } = JSON.parse(
    JSON.stringify(
      getStructuredData({ ...portfolio, skills: [], experience: [] }, siteUrl),
    ),
  );
  expect(graph[2].knowsAbout).toEqual(['TypeScript', 'CSS']);
  expect(graph[2]).not.toHaveProperty('jobTitle');
  expect(graph[2]).not.toHaveProperty('worksFor');
});
