/// <reference types="bun" />

import { describe, expect, test } from 'bun:test';

import { parseDuration } from './dates';

describe('parseDuration', () => {
  test('parses months and years around any dash', () => {
    expect(parseDuration('Jul 2024 — Present')).toEqual({
      parts: [
        { text: 'Jul 2024', dateTime: '2024-07' },
        { text: ' — ', dateTime: null },
        { text: 'Present', dateTime: null },
      ],
      ongoing: true,
    });
    expect(parseDuration('September 2015 - 2019').parts).toEqual([
      { text: 'September 2015', dateTime: '2015-09' },
      { text: ' - ', dateTime: null },
      { text: '2019', dateTime: '2019' },
    ]);
  });

  test.each([
    ['2023', [{ text: '2023', dateTime: '2023' }]],
    ['Summer 2020', [{ text: 'Summer 2020', dateTime: null }]],
    ['2019–2020–2021', [{ text: '2019–2020–2021', dateTime: null }]],
  ])('keeps %p readable', (duration, parts) => {
    expect(parseDuration(duration)).toEqual({ parts, ongoing: false });
  });
});
