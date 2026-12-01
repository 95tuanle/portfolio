import type { Portfolio } from '@/lib/portfolio';

/** Sample data for tests. */
export const portfolio: Portfolio = {
  profile: {
    login: 'janedoe',
    name: 'Jane Doe',
    bio: 'Engineer @acme-corp.',
    location: 'Paris, France',
    email: 'jane@example.com',
    avatarUrl: 'https://avatars.githubusercontent.com/u/1?v=4',
    url: 'https://github.com/janedoe',
    websiteUrl: 'https://jane.example',
    twitterUsername: null,
    isHireable: true,
    socialAccounts: [],
    updatedAt: '2026-11-01T00:00:00Z',
  },
  links: [
    { id: 'github', label: 'GitHub', url: 'https://github.com/janedoe' },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/janedoe/',
    },
  ],
  phone: { label: '+1 555 0100', url: 'tel:+15550100' },
  about: [],
  experience: [
    {
      company: { text: 'Acme', url: 'https://acme.example' },
      position: 'Senior Engineer',
      location: 'Paris, France',
      duration: 'Jan 2024 — Present',
      technologies: ['TypeScript', 'Go'],
      responsibilities: [
        [
          { text: 'Built ', url: null },
          { text: 'the [new] platform', url: 'https://acme.example/(new)' },
          { text: '.', url: null },
        ],
      ],
    },
    {
      company: { text: 'Initech', url: null },
      position: 'Engineer',
      location: null,
      duration: 'Mar 2020 - Dec 2023',
      technologies: ['TypeScript', 'Java'],
      responsibilities: [],
    },
  ],
  education: [
    {
      institution: { text: 'Example University', url: 'https://uni.example' },
      degree: 'BSc Computer Science',
      location: 'Lyon, France',
      duration: '2016 – 2019',
    },
  ],
  skills: [{ category: 'Languages', skills: ['TypeScript', 'Go', 'Python'] }],
  repositories: [
    {
      id: 'R_1',
      name: 'portfolio',
      url: 'https://github.com/janedoe/portfolio',
      description: 'My website',
      homepageUrl: 'https://jane.example',
      topics: ['nextjs', 'react'],
      languages: [
        { name: 'TypeScript', color: '#3178c6' },
        { name: 'CSS', color: '#663399' },
      ],
      stars: 3,
      forks: 0,
      isFork: false,
      isArchived: false,
      isPinned: true,
      pushedAt: '2026-11-20T10:00:00Z',
    },
    {
      id: 'R_2',
      name: 'old-fork',
      url: 'https://github.com/janedoe/old-fork',
      description: null,
      homepageUrl: null,
      topics: [],
      languages: [{ name: 'Java', color: '#b07219' }],
      stars: 0,
      forks: 0,
      isFork: true,
      isArchived: true,
      isPinned: false,
      pushedAt: '2021-01-01T00:00:00Z',
    },
  ],
  leetCode: {
    url: 'https://leetcode.com/u/janedoe',
    stats: {
      ranking: 12_345,
      difficulties: [
        { difficulty: 'All', solved: 300, total: 3500 },
        { difficulty: 'Easy', solved: 150, total: 900 },
        { difficulty: 'Medium', solved: 120, total: 1800 },
        { difficulty: 'Hard', solved: 30, total: 800 },
      ],
    },
  },
  updatedAt: '2026-11-20T10:00:00Z',
};
