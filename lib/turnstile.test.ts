/// <reference types="bun" />

import { expect, mock, test } from 'bun:test';

import { parseTurnstileHostnames, verifyContactChallenge } from './turnstile';

test('requires a valid token before contacting Cloudflare', async () => {
  const fetchMock = mock(async () => Response.json({ success: true }));
  const hostnames = new Set(['nguyenanhtuanle.com']);

  expect(await verifyContactChallenge('', 'secret', hostnames, fetchMock)).toBe(
    false,
  );
  expect(
    await verifyContactChallenge(
      'a'.repeat(2049),
      'secret',
      hostnames,
      fetchMock,
    ),
  ).toBe(false);
  expect(
    await verifyContactChallenge('token', 'secret', new Set(), fetchMock),
  ).toBe(false);
  expect(fetchMock).not.toHaveBeenCalled();
});

test('accepts only successful contact challenges', async () => {
  const fetchMock = mock<
    (url: string, options: RequestInit) => Promise<Response>
  >(async () =>
    Response.json({
      success: true,
      action: 'contact',
      hostname: 'nguyenanhtuanle.com',
    }),
  );
  const hostnames = new Set(['nguyenanhtuanle.com']);

  expect(
    await verifyContactChallenge('token', 'secret', hostnames, fetchMock),
  ).toBe(true);
  const [url, options] = fetchMock.mock.calls[0]!;
  expect(url).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify');
  expect(options?.method).toBe('POST');
  expect(options?.body?.toString()).toBe('secret=secret&response=token');

  fetchMock.mockResolvedValueOnce(
    Response.json({
      success: true,
      action: 'other',
      hostname: 'nguyenanhtuanle.com',
    }),
  );
  expect(
    await verifyContactChallenge('token', 'secret', hostnames, fetchMock),
  ).toBe(false);
  fetchMock.mockResolvedValueOnce(
    Response.json({
      success: true,
      action: 'contact',
      hostname: 'untrusted.example',
    }),
  );
  expect(
    await verifyContactChallenge('token', 'secret', hostnames, fetchMock),
  ).toBe(false);
  fetchMock.mockResolvedValueOnce(
    Response.json({
      success: false,
      action: 'contact',
      hostname: 'nguyenanhtuanle.com',
    }),
  );
  expect(
    await verifyContactChallenge('token', 'secret', hostnames, fetchMock),
  ).toBe(false);
});

test('rejects failed challenges that have no hostname', async () => {
  const fetchMock = mock(async () =>
    Response.json({
      success: false,
      'error-codes': ['timeout-or-duplicate'],
    }),
  );

  expect(
    await verifyContactChallenge(
      'token',
      'secret',
      new Set(['nguyenanhtuanle.com']),
      fetchMock,
    ),
  ).toBe(false);
});

test('parses hostname allowlists and rejects local production hostnames', () => {
  expect(parseTurnstileHostnames(' example.com,LOCALHOST ')).toEqual(
    new Set(['example.com', 'localhost']),
  );
  expect(() => parseTurnstileHostnames('example.com,127.0.0.1', true)).toThrow(
    'must not include local hostnames in production',
  );
});

test('surfaces provider and malformed response failures', async () => {
  const fetchMock = mock(async () => new Response('', { status: 503 }));
  const hostnames = new Set(['nguyenanhtuanle.com']);

  await expect(
    verifyContactChallenge('token', 'secret', hostnames, fetchMock),
  ).rejects.toThrow('HTTP 503');
  fetchMock.mockResolvedValueOnce(Response.json({ success: 'true' }));
  await expect(
    verifyContactChallenge('token', 'secret', hostnames, fetchMock),
  ).rejects.toThrow();
  fetchMock.mockResolvedValueOnce(
    Response.json({ success: true, action: 'contact' }),
  );
  await expect(
    verifyContactChallenge('token', 'secret', hostnames, fetchMock),
  ).rejects.toThrow();
  fetchMock.mockRejectedValueOnce(new Error('Network unavailable'));
  await expect(
    verifyContactChallenge('token', 'secret', hostnames, fetchMock),
  ).rejects.toThrow('Network unavailable');
});
