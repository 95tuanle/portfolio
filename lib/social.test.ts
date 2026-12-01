/// <reference types="bun" />

import { describe, expect, test } from 'bun:test';

import {
  getLeetCodeUsername,
  getSocialLinks,
  isSameHost,
  linkMentions,
} from './social';

describe('getSocialLinks', () => {
  test('lists GitHub, social accounts, X and the website in order', () => {
    expect(
      getSocialLinks({
        url: 'https://github.com/jane',
        twitterUsername: 'jane_tw',
        websiteUrl: 'jane.dev',
        socialAccounts: [
          {
            provider: 'GENERIC',
            url: 'https://www.leetcode.com/u/jane/',
            displayName: 'leetcode',
          },
          {
            provider: 'LINKEDIN',
            url: 'https://linkedin.com/in/jane',
            displayName: 'jane',
          },
          {
            provider: 'GENERIC',
            url: 'https://blog.example/',
            displayName: 'blog',
          },
          {
            provider: 'GENERIC',
            url: 'https://jane.medium.com',
            displayName: 'medium',
          },
        ],
      }),
    ).toEqual([
      { id: 'github', label: 'GitHub', url: 'https://github.com/jane' },
      {
        id: 'leetcode',
        label: 'LeetCode',
        url: 'https://www.leetcode.com/u/jane/',
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        url: 'https://linkedin.com/in/jane',
      },
      { id: 'website', label: 'blog.example', url: 'https://blog.example/' },
      { id: 'medium', label: 'Medium', url: 'https://jane.medium.com' },
      { id: 'x', label: 'X', url: 'https://x.com/jane_tw' },
      { id: 'website', label: 'Website', url: 'https://jane.dev' },
    ]);
  });

  test('skips duplicate links', () => {
    expect(
      getSocialLinks({
        url: 'https://github.com/jane',
        twitterUsername: 'jane',
        websiteUrl: 'https://www.github.com/jane/',
        socialAccounts: [
          { provider: 'TWITTER', url: 'https://x.com/Jane', displayName: '' },
        ],
      }).map(({ url }) => url),
    ).toEqual(['https://github.com/jane', 'https://x.com/Jane']);
  });
});

test('isSameHost ignores www. and paths', () => {
  expect(isSameHost('https://www.jane.dev/', new URL('https://jane.dev'))).toBe(
    true,
  );
  expect(isSameHost('https://jane.dev', 'https://blog.jane.dev')).toBe(false);
  expect(isSameHost('not a url', 'not a url')).toBe(false);
});

test('linkMentions links GitHub users but not email addresses', () => {
  expect(linkMentions('Dev @acme-corp, ex-@Initech. me@mail.com')).toEqual([
    { text: 'Dev ', url: null },
    { text: '@acme-corp', url: 'https://github.com/acme-corp' },
    { text: ', ex-', url: null },
    { text: '@Initech', url: 'https://github.com/Initech' },
    { text: '. me@mail.com', url: null },
  ]);
});

describe('getLeetCodeUsername', () => {
  test.each([
    ['https://leetcode.com/u/jane/', 'jane'],
    ['https://leetcode.com/jane', 'jane'],
    ['https://leetcode.com/', null],
    ['not a url', null],
  ])('%s → %p', (url, username) => {
    expect(getLeetCodeUsername(url)).toBe(username);
  });
});
