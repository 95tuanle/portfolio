import * as z from 'zod';

// Cloudflare omits the hostname when a challenge fails, such as an expired token.
const verificationResponse = z.discriminatedUnion('success', [
  z.object({
    success: z.literal(true),
    action: z.string().optional(),
    hostname: z.string(),
  }),
  z.object({ success: z.literal(false) }),
]);

export function parseTurnstileHostnames(
  value: string | undefined,
  production = false,
) {
  const hostnames = (value ?? '')
    .split(',')
    .map((hostname) => hostname.trim().toLowerCase())
    .filter(Boolean);

  if (
    production &&
    hostnames.some(
      (hostname) => hostname === 'localhost' || hostname === '127.0.0.1',
    )
  ) {
    throw new Error(
      'TURNSTILE_HOSTNAMES must not include local hostnames in production.',
    );
  }

  return new Set(hostnames);
}

export async function verifyContactChallenge(
  token: string,
  secret: string,
  expectedHostnames: ReadonlySet<string>,
  request: (url: string, options: RequestInit) => Promise<Response> = fetch,
) {
  if (!token || token.length > 2048 || expectedHostnames.size === 0) {
    return false;
  }

  const response = await request(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    },
  );
  if (!response.ok) {
    throw new Error(`Turnstile verification failed: HTTP ${response.status}`);
  }
  const result = verificationResponse.parse(await response.json());
  return (
    result.success &&
    result.action === 'contact' &&
    expectedHostnames.has(result.hostname.toLowerCase())
  );
}
