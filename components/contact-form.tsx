'use client';

import Script from 'next/script';
import { useActionState, useEffect, useRef, useState } from 'react';
import { LuCircleCheck, LuLoaderCircle, LuSend } from 'react-icons/lu';

import { type ContactFormState, sendContactMessage } from '@/lib/actions';

const initialState: ContactFormState = { status: 'idle' };

const inputClassName =
  'mt-2 block w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-base placeholder:text-zinc-400 aria-invalid:border-rose-500 dark:border-zinc-700 dark:bg-zinc-900 dark:placeholder:text-zinc-500 dark:aria-invalid:border-rose-400';

export function ContactForm({ email }: { email: string }) {
  const [verified, setVerified] = useState(false);
  const [challengeError, setChallengeError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [state, formAction, isPending] = useActionState(
    async (previousState: ContactFormState, formData: FormData) => {
      const result = await sendContactMessage(previousState, formData);
      if (result.status === 'error') {
        setVerified(false);
        setChallengeError(false);
        setAttempt((current) => current + 1);
      }
      return result;
    },
    initialState,
  );

  if (state.status === 'success') {
    return (
      <div
        role="status"
        tabIndex={-1}
        // Move focus here, as the focused submit button no longer exists.
        ref={(node) => node?.focus()}
        className="flex gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900 outline-hidden dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100"
      >
        <LuCircleCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
        <div>
          <p className="font-medium">Message sent</p>
          <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-200">
            {state.message}
          </p>
        </div>
      </div>
    );
  }

  const { fieldErrors, values } = state;

  return (
    <form
      action={formAction}
      className="grid gap-5 rounded-2xl border border-zinc-200 p-6 sm:p-8 dark:border-zinc-800"
    >
      <div>
        <label htmlFor="contact-email" className="text-sm font-medium">
          Your email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          defaultValue={values?.email}
          aria-invalid={fieldErrors?.email ? true : undefined}
          aria-describedby={
            fieldErrors?.email ? 'contact-email-error' : undefined
          }
          className={inputClassName}
        />
        <FieldErrors id="contact-email-error" errors={fieldErrors?.email} />
      </div>
      <div>
        <label htmlFor="contact-message" className="text-sm font-medium">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          placeholder="Hi! I'd like to talk about…"
          required
          minLength={10}
          maxLength={5000}
          defaultValue={values?.message}
          aria-invalid={fieldErrors?.message ? true : undefined}
          aria-describedby={
            fieldErrors?.message ? 'contact-message-error' : undefined
          }
          className={`${inputClassName} resize-y`}
        />
        <FieldErrors id="contact-message-error" errors={fieldErrors?.message} />
      </div>
      {/* Honeypot: hidden from people, but bots fill it in. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
      />
      {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? (
        <Turnstile
          key={attempt}
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          onVerified={() => {
            setVerified(true);
            setChallengeError(false);
          }}
          onExpired={() => setVerified(false)}
          onError={() => {
            setVerified(false);
            setChallengeError(true);
          }}
        />
      ) : (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          Verification is unavailable. Please use the email link below.
        </p>
      )}
      {challengeError && (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          Verification could not be loaded. Please reload or use the email link
          below.
        </p>
      )}
      {state.status === 'error' && (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          {state.message}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="submit"
          disabled={isPending || !verified}
          className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {isPending ? (
            <LuLoaderCircle
              aria-hidden
              className="size-4 animate-spin motion-reduce:animate-none"
            />
          ) : (
            <LuSend aria-hidden className="size-4" />
          )}
          {isPending ? 'Sending…' : 'Send message'}
        </button>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          or email{' '}
          <a
            href={`mailto:${email}`}
            className="font-medium break-all text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100"
          >
            {email}
          </a>
        </p>
      </div>
    </form>
  );
}

type TurnstileApi = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      callback: () => void;
      'expired-callback': () => void;
      'error-callback': () => void;
    },
  ) => string;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

function Turnstile({
  siteKey,
  onVerified,
  onExpired,
  onError,
}: {
  siteKey: string;
  onVerified: () => void;
  onExpired: () => void;
  onError: () => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const callbacks = useRef({ onVerified, onExpired, onError });
  const [isNear, setIsNear] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);

  useEffect(() => {
    callbacks.current = { onVerified, onExpired, onError };
  }, [onVerified, onExpired, onError]);

  // Load the third-party script only for visitors who scroll near the form.
  useEffect(() => {
    if (!container.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some(({ isIntersecting }) => isIntersecting)) {
          setIsNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px' },
    );
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!scriptReady || !container.current || !window.turnstile) return;
    widget.current = window.turnstile.render(container.current, {
      sitekey: siteKey,
      action: 'contact',
      callback: () => callbacks.current.onVerified(),
      'expired-callback': () => callbacks.current.onExpired(),
      'error-callback': () => callbacks.current.onError(),
    });
    return () => {
      if (widget.current) {
        window.turnstile?.remove(widget.current);
        widget.current = null;
      }
    };
  }, [scriptReady, siteKey]);

  return (
    <>
      <div ref={container} />
      {isNear && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          onReady={() => setScriptReady(true)}
          onError={() => callbacks.current.onError()}
        />
      )}
    </>
  );
}

function FieldErrors({ id, errors }: { id: string; errors?: string[] }) {
  if (!errors?.length) return null;

  return (
    <div id={id} className="mt-2 text-sm text-rose-600 dark:text-rose-400">
      {errors.map((error) => (
        <p key={error}>{error}</p>
      ))}
    </div>
  );
}
