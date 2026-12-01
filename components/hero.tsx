import { getImageProps } from 'next/image';
import type { IconType } from 'react-icons';
import { FaLinkedin } from 'react-icons/fa6';
import {
  LuArrowRight,
  LuGlobe,
  LuMail,
  LuMapPin,
  LuPhone,
} from 'react-icons/lu';
import {
  SiBluesky,
  SiDevdotto,
  SiFacebook,
  SiGithub,
  SiGitlab,
  SiInstagram,
  SiKaggle,
  SiLeetcode,
  SiMastodon,
  SiMedium,
  SiNpm,
  SiReddit,
  SiStackoverflow,
  SiThreads,
  SiTwitch,
  SiX,
  SiYoutube,
} from 'react-icons/si';

import { TextWithLinks } from '@/components/external-link';
import type { Profile } from '@/lib/github';
import type { Contact } from '@/lib/readme';
import { linkMentions, type SocialLink } from '@/lib/social';

/** Icons by `SocialLink` id; other links get a globe. */
const ICONS: Record<string, IconType> = {
  bluesky: SiBluesky,
  devto: SiDevdotto,
  facebook: SiFacebook,
  github: SiGithub,
  gitlab: SiGitlab,
  hometown: SiMastodon,
  instagram: SiInstagram,
  kaggle: SiKaggle,
  leetcode: SiLeetcode,
  linkedin: FaLinkedin,
  mastodon: SiMastodon,
  medium: SiMedium,
  npm: SiNpm,
  reddit: SiReddit,
  stackoverflow: SiStackoverflow,
  threads: SiThreads,
  twitch: SiTwitch,
  x: SiX,
  youtube: SiYoutube,
};

const iconLinkClassName =
  'grid size-10 place-items-center rounded-full border border-zinc-200 text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-100';

export function Hero({
  profile,
  links,
  phone,
}: {
  profile: Profile;
  links: SocialLink[];
  phone: Contact | null;
}) {
  const contactLinks = [
    ...(profile.email
      ? [{ label: 'Email', url: `mailto:${profile.email}`, Icon: LuMail }]
      : []),
    ...(phone ? [{ label: 'Phone', url: phone.url, Icon: LuPhone }] : []),
  ];

  // Optimized srcset without shipping the <Image> client component.
  const avatarAlt = `${profile.name}'s avatar`;
  const { props: avatar } = getImageProps({
    src: profile.avatarUrl,
    alt: avatarAlt,
    width: 112,
    height: 112,
    loading: 'eager',
    fetchPriority: 'high',
  });

  return (
    <section
      aria-labelledby="intro-heading"
      className="pt-16 pb-12 sm:pt-24 sm:pb-20"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
        {/* eslint-disable-next-line @next/next/no-img-element -- See getImageProps() above. */}
        <img
          {...avatar}
          alt={avatarAlt}
          className="size-24 shrink-0 rounded-full bg-zinc-100 ring-1 ring-zinc-200 sm:size-28 dark:bg-zinc-900 dark:ring-zinc-800"
        />
        <div>
          <h1
            id="intro-heading"
            className="text-4xl font-bold tracking-tight text-balance sm:text-5xl"
          >
            {profile.name}
          </h1>
          {profile.bio && (
            <p className="mt-3 text-lg text-pretty text-zinc-600 dark:text-zinc-400">
              <TextWithLinks text={linkMentions(profile.bio)} />
            </p>
          )}
          {(profile.location || profile.isHireable) && (
            <ul className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-zinc-500 dark:text-zinc-400">
              {profile.location && (
                <li className="inline-flex items-center gap-1.5">
                  <LuMapPin aria-hidden className="size-4" />
                  {profile.location}
                </li>
              )}
              {profile.isHireable && (
                <li className="inline-flex items-center gap-2 font-medium text-emerald-700 dark:text-emerald-400">
                  <span aria-hidden className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:hidden" />
                    <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                  </span>
                  Available for hire
                </li>
              )}
            </ul>
          )}
        </div>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
        {profile.email && (
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Get in touch
            <LuArrowRight aria-hidden className="size-4" />
          </a>
        )}
        <ul className="flex flex-wrap gap-2">
          {links.map(({ id, label, url }) => {
            const Icon = ICONS[id] ?? LuGlobe;
            return (
              <li key={url}>
                <a
                  href={url}
                  aria-label={label}
                  title={label}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className={iconLinkClassName}
                >
                  <Icon aria-hidden className="size-[18px]" />
                </a>
              </li>
            );
          })}
          {contactLinks.map(({ label, url, Icon }) => (
            <li key={label}>
              <a
                href={url}
                aria-label={label}
                title={label}
                className={iconLinkClassName}
              >
                <Icon aria-hidden className="size-[18px]" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
