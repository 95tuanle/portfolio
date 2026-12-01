import { Section } from '@/components/section';
import { TagList } from '@/components/tag-list';
import type { SkillGroup } from '@/lib/readme';

export function Skills({ skills }: { skills: SkillGroup[] }) {
  if (skills.length === 0) return null;

  return (
    <Section id="skills" title="Skills">
      <div className="space-y-6">
        {skills.map(({ category, skills }, index) => (
          <div
            key={index}
            className="grid gap-3 sm:grid-cols-[10rem_1fr] sm:gap-6"
          >
            {category && (
              <h3 className="text-sm font-medium text-zinc-500 sm:pt-1 dark:text-zinc-400">
                {category}
              </h3>
            )}
            <TagList
              label={category ?? 'Skills'}
              tags={skills}
              size="md"
              className={category ? '' : 'sm:col-span-2'}
            />
          </div>
        ))}
      </div>
    </Section>
  );
}
