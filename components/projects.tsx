import { ProjectExplorer } from '@/components/project-explorer';
import { Section } from '@/components/section';
import type { Repository } from '@/lib/github';

export function Projects({ repositories }: { repositories: Repository[] }) {
  if (repositories.length === 0) return null;

  return (
    <Section
      id="projects"
      title="Projects"
      description="Open-source work on GitHub, pinned projects first."
    >
      <ProjectExplorer repositories={repositories} />
    </Section>
  );
}
