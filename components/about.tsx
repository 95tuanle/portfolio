import { TextWithLinks } from '@/components/external-link';
import { Section } from '@/components/section';
import type { RichText } from '@/lib/readme';

export function About({ paragraphs }: { paragraphs: RichText[] }) {
  if (paragraphs.length === 0) return null;

  return (
    <Section id="about" title="About">
      <div className="max-w-prose space-y-4 text-lg text-pretty text-zinc-700 dark:text-zinc-300">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>
            <TextWithLinks text={paragraph} />
          </p>
        ))}
      </div>
    </Section>
  );
}
