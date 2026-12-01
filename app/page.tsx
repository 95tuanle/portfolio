import { cacheLife } from 'next/cache';

import { About } from '@/components/about';
import { ContactForm } from '@/components/contact-form';
import { Education } from '@/components/education';
import { Experience } from '@/components/experience';
import { Footer } from '@/components/footer';
import { Hero } from '@/components/hero';
import { JsonLd } from '@/components/json-ld';
import { LeetCode } from '@/components/leetcode';
import { Projects } from '@/components/projects';
import { Section } from '@/components/section';
import { Skills } from '@/components/skills';
import { getPortfolio } from '@/lib/portfolio';
import { getSiteUrl } from '@/lib/site';
import { getStructuredData } from '@/lib/structured-data';

export default async function Page() {
  'use cache';
  cacheLife({ revalidate: 3600 });

  const portfolio = await getPortfolio();
  const {
    profile,
    links,
    phone,
    about,
    experience,
    repositories,
    skills,
    education,
    leetCode,
  } = portfolio;

  return (
    <>
      <JsonLd data={getStructuredData(portfolio, getSiteUrl())} />
      <main className="mx-auto max-w-4xl px-6">
        <Hero profile={profile} links={links} phone={phone} />
        <About paragraphs={about} />
        <Experience experience={experience} />
        <Projects repositories={repositories} />
        <Skills skills={skills} />
        <Education education={education} />
        {leetCode && (
          <LeetCode stats={leetCode.stats} profileUrl={leetCode.url} />
        )}
        {profile.email && (
          <Section
            id="contact"
            title="Contact"
            description="Have a question or an opportunity in mind? Send me a message."
          >
            <ContactForm email={profile.email} />
          </Section>
        )}
      </main>
      <Footer
        name={profile.name}
        email={profile.email}
        phone={phone}
        year={new Date().getFullYear()}
      />
    </>
  );
}
