import * as z from 'zod';

const verificationResponse = z.object({
  success: z.boolean(),
  action: z.string().optional(),
});

export async function verifyContactChallenge(
  token: string,
  secret: string,
  request: (url: string, options: RequestInit) => Promise<Response> = fetch,
) {
  if (!token || token.length > 2048) return false;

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
  return result.success && result.action === 'contact';
}
