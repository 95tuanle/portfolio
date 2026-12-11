'use server';

import * as z from 'zod';

import { sendEmail } from '@/lib/email';
import { getProfile } from '@/lib/github';
import {
  parseTurnstileHostnames,
  verifyContactChallenge,
} from '@/lib/turnstile';

export type ContactFormState = {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: { email?: string[]; message?: string[] };
  values?: { email: string; message: string };
};

const ContactFormSchema = z.object({
  email: z.email({ error: 'Please enter a valid email address.' }),
  message: z
    .string()
    .trim()
    .min(10, { error: 'Message must be at least 10 characters.' })
    .max(5000, { error: 'Message must be at most 5000 characters.' }),
});

const SUCCESS_MESSAGE = "Thanks for reaching out! I'll get back to you soon.";

export async function sendContactMessage(
  _previousState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const values = {
    email: getString(formData, 'email'),
    message: getString(formData, 'message'),
  };

  // The honeypot field is hidden from people, so only bots fill it in.
  if (getString(formData, 'website')) {
    return { status: 'success', message: SUCCESS_MESSAGE };
  }

  const parsed = ContactFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Please check the highlighted fields.',
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      values,
    };
  }

  const { email, message } = parsed.data;
  try {
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (!secret) {
      throw new Error('Missing TURNSTILE_SECRET_KEY environment variable.');
    }
    const expectedHostnames = parseTurnstileHostnames(
      process.env.TURNSTILE_HOSTNAMES,
      process.env.NODE_ENV === 'production',
    );
    if (expectedHostnames.size === 0) {
      throw new Error('Missing TURNSTILE_HOSTNAMES environment variable.');
    }
    if (
      !(await verifyContactChallenge(
        getString(formData, 'cf-turnstile-response'),
        secret,
        expectedHostnames,
      ))
    ) {
      return {
        status: 'error',
        message: 'Verification failed. Please try again.',
        values,
      };
    }

    const owner = await getProfile();
    if (!owner.email) {
      throw new Error('The GitHub profile has no public email address.');
    }
    const from = `${owner.name} <${owner.email}>`;

    await sendEmail({
      from,
      to: owner.email,
      replyTo: email,
      subject: 'Portfolio Contact Form',
      text: message,
    });

    return { status: 'success', message: SUCCESS_MESSAGE };
  } catch (error) {
    console.error('Failed to send the contact message:', error);
    return {
      status: 'error',
      message: 'Failed to send your message. Please try again later.',
      values,
    };
  }
}

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}
