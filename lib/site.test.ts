/// <reference types="bun" />

import { describe, expect, test } from 'bun:test';

import { portfolio } from './fixtures';
import { getSiteDescription, getSiteTitle, truncate } from './site';

const { profile } = portfolio;

describe('getSiteTitle', () => {
  test('shows the current position', () => {
    expect(getSiteTitle(portfolio)).toBe('Jane Doe – Senior Engineer');
    expect(getSiteTitle({ profile, experience: [] })).toBe(
      'Jane Doe – Portfolio',
    );
  });
});

describe('getSiteDescription', () => {
  test('prefers the first "About" paragraph', () => {
    const about = [
      [{ text: `I build ${'fast '.repeat(40)}sites.`, url: null }],
    ];
    const description = getSiteDescription({ ...portfolio, about });
    expect(description).toStartWith('I build fast fast');
    expect(description).toEndWith('fast…');
    expect(description.length).toBeLessThanOrEqual(160);
  });

  test('summarizes current and past roles', () => {
    expect(getSiteDescription(portfolio)).toBe(
      'Senior Engineer at Acme, based in Paris, France. Previously at Initech.',
    );
  });

  test('falls back to the bio, location and name', () => {
    expect(getSiteDescription({ profile, about: [], experience: [] })).toBe(
      'Engineer @acme-corp. Based in Paris, France.',
    );
    expect(
      getSiteDescription({
        profile: { ...profile, bio: null, location: null },
        about: [],
        experience: [],
      }),
    ).toBe('Portfolio of Jane Doe.');
  });
});

test.each([
  ['short text', 20, 'short text'],
  ['one two three', 8, 'one two…'],
  ['one two three', 7, 'one…'],
  ['one, two', 6, 'one…'],
  ['abcdefghij', 5, 'abcd…'],
])('truncate(%p, %p) → %p', (text, length, expected) => {
  expect(truncate(text, length)).toBe(expected);
});
