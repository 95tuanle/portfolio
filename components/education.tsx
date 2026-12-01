import { LinkOrText } from '@/components/external-link';
import { Section } from '@/components/section';
import { Timeline, TimelineHeading, TimelineItem } from '@/components/timeline';
import type { Education as EducationEntry } from '@/lib/readme';

export function Education({ education }: { education: EducationEntry[] }) {
  if (education.length === 0) return null;

  return (
    <Section id="education" title="Education">
      <Timeline>
        {education.map(({ institution, degree, location, duration }, index) => (
          <TimelineItem key={index}>
            <TimelineHeading
              title={<LinkOrText link={institution} />}
              duration={duration}
            />
            {degree && (
              <p className="text-zinc-700 dark:text-zinc-300">{degree}</p>
            )}
            {location && (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {location}
              </p>
            )}
          </TimelineItem>
        ))}
      </Timeline>
    </Section>
  );
}
