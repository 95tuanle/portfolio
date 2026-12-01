import { LinkOrText, TextWithLinks } from '@/components/external-link';
import { Section } from '@/components/section';
import { TagList } from '@/components/tag-list';
import { Timeline, TimelineHeading, TimelineItem } from '@/components/timeline';
import type { Experience as ExperienceEntry } from '@/lib/readme';

export function Experience({ experience }: { experience: ExperienceEntry[] }) {
  if (experience.length === 0) return null;

  return (
    <Section id="experience" title="Experience">
      <Timeline>
        {experience.map(
          (
            {
              company,
              position,
              location,
              duration,
              technologies,
              responsibilities,
            },
            index,
          ) => (
            <TimelineItem key={index}>
              <TimelineHeading
                title={position ?? <LinkOrText link={company} />}
                duration={duration}
              />
              <p className="text-zinc-700 dark:text-zinc-300">
                {position && <LinkOrText link={company} />}
                {position && location && (
                  <span className="text-zinc-400 dark:text-zinc-600">
                    {' · '}
                  </span>
                )}
                {location && (
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {location}
                  </span>
                )}
              </p>
              {responsibilities.length > 0 && (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-pretty text-zinc-600 marker:text-zinc-400 dark:text-zinc-400 dark:marker:text-zinc-600">
                  {responsibilities.map((responsibility, index) => (
                    <li key={index}>
                      <TextWithLinks text={responsibility} />
                    </li>
                  ))}
                </ul>
              )}
              <TagList
                label="Technologies"
                tags={technologies}
                className="mt-4"
              />
            </TimelineItem>
          ),
        )}
      </Timeline>
    </Section>
  );
}
