import type { ComponentProps } from 'react';

import type { Link, RichText } from '@/lib/readme';

/** Underlined, so links stay distinguishable inside running text. */
const inlineLinkClassName =
  'font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 transition-colors hover:decoration-current dark:text-zinc-100 dark:decoration-zinc-600';

export function ExternalLink(
  props: Omit<ComponentProps<'a'>, 'target' | 'rel'>,
) {
  return <a target="_blank" rel="noopener noreferrer" {...props} />;
}

/** Renders a link when the URL is known, otherwise plain text. */
export function LinkOrText({
  link,
  className = 'underline-offset-4 hover:underline',
}: {
  link: Link;
  className?: string;
}) {
  return link.url ? (
    <ExternalLink href={link.url} className={className}>
      {link.text}
    </ExternalLink>
  ) : (
    link.text
  );
}

/** Text with underlined inline links. */
export function TextWithLinks({ text }: { text: RichText }) {
  return text.map((segment, index) => (
    <LinkOrText key={index} link={segment} className={inlineLinkClassName} />
  ));
}
