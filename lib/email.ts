import 'server-only';

import { Resend } from 'resend';

type Email = {
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
};

let resend: Resend | undefined;

function getResend() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('Missing RESEND_API_KEY environment variable.');
  }
  return (resend ??= new Resend(apiKey));
}

export async function sendEmail(email: Email) {
  const { data, error } = await getResend().emails.send(email);
  if (error) {
    throw new Error(`Resend error (${error.name}): ${error.message}`, {
      cause: error,
    });
  }
  return data;
}
