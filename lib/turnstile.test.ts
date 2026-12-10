/// <reference types="bun" />

import { expect, mock, test } from 'bun:test';

import { verifyContactChallenge } from './turnstile';

test('requires a valid token before contacting Cloudflare', async () => {
  const fetchMock = mock(async () => Response.json({ success: true }));

  expect(await verifyContactChallenge('', 'secret', fetchMock)).toBe(false);
  expect(
    await verifyContactChallenge('a'.repeat(2049), 'secret', fetchMock),
  ).toBe(false);
  expect(fetchMock).not.toHaveBeenCalled();
});

test('accepts only successful contact challenges', async () => {
  const fetchMock = mock<
    (url: string, options: RequestInit) => Promise<Response>
  >(async () => Response.json({ success: true, action: 'contact' }));

  expect(await verifyContactChallenge('token', 'secret', fetchMock)).toBe(true);
  const [url, options] = fetchMock.mock.calls[0]!;
  expect(url).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify');
  expect(options?.method).toBe('POST');
  expect(options?.body?.toString()).toBe('secret=secret&response=token');

  fetchMock.mockResolvedValueOnce(
    Response.json({ success: true, action: 'other' }),
  );
  expect(await verifyContactChallenge('token', 'secret', fetchMock)).toBe(
    false,
  );
  fetchMock.mockResolvedValueOnce(Response.json({ success: false }));
  expect(await verifyContactChallenge('token', 'secret', fetchMock)).toBe(
    false,
  );
});

test('surfaces provider and malformed response failures', async () => {
  const fetchMock = mock(async () => new Response('', { status: 503 }));

  await expect(
    verifyContactChallenge('token', 'secret', fetchMock),
  ).rejects.toThrow('HTTP 503');
  fetchMock.mockResolvedValueOnce(Response.json({ success: 'true' }));
  await expect(
    verifyContactChallenge('token', 'secret', fetchMock),
  ).rejects.toThrow();
  fetchMock.mockRejectedValueOnce(new Error('Network unavailable'));
  await expect(
    verifyContactChallenge('token', 'secret', fetchMock),
  ).rejects.toThrow('Network unavailable');
});
