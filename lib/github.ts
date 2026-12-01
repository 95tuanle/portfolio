import 'server-only';

import { Octokit } from '@octokit/core';
import { paginateGraphQL } from '@octokit/plugin-paginate-graphql';
import { cacheLife, cacheTag } from 'next/cache';

export type SocialAccount = {
  provider: string;
  url: string;
  displayName: string;
};

export type Profile = {
  login: string;
  name: string;
  bio: string | null;
  location: string | null;
  email: string | null;
  avatarUrl: string;
  url: string;
  websiteUrl: string | null;
  twitterUsername: string | null;
  isHireable: boolean;
  socialAccounts: SocialAccount[];
  updatedAt: string;
};

export type Language = {
  name: string;
  color: string | null;
};

export type Repository = {
  id: string;
  name: string;
  url: string;
  description: string | null;
  homepageUrl: string | null;
  topics: string[];
  languages: Language[];
  stars: number;
  forks: number;
  isFork: boolean;
  isArchived: boolean;
  isPinned: boolean;
  pushedAt: string;
};

type ProfileQuery = {
  viewer: Omit<Profile, 'name' | 'email' | 'socialAccounts'> & {
    name: string | null;
    email: string;
    socialAccounts: { nodes: SocialAccount[] };
  };
};

type RepositoriesQuery = {
  viewer: {
    repositories: {
      nodes: (Pick<
        Repository,
        | 'id'
        | 'name'
        | 'url'
        | 'description'
        | 'homepageUrl'
        | 'isFork'
        | 'isArchived'
        | 'pushedAt'
      > & {
        stargazerCount: number;
        forkCount: number;
        repositoryTopics: { nodes: { topic: { name: string } }[] };
        languages: { nodes: Language[] } | null;
      })[];
    };
  };
};

type PinnedRepositoriesQuery = {
  viewer: { pinnedItems: { nodes: { id: string }[] } };
};

const GitHub = Octokit.plugin(paginateGraphQL);

let client: InstanceType<typeof GitHub> | undefined;

function getClient() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error('Missing GITHUB_TOKEN environment variable.');
  }
  return (client ??= new GitHub({ auth: token }));
}

/** Profile of the user that owns `GITHUB_TOKEN`. */
export async function getProfile(): Promise<Profile> {
  'use cache';
  cacheLife({ revalidate: 3600 });
  cacheTag('github');

  const { viewer } = await getClient().graphql<ProfileQuery>(`
    query Profile {
      viewer {
        login
        name
        bio
        location
        email
        avatarUrl
        url
        websiteUrl
        twitterUsername
        isHireable
        socialAccounts(first: 10) {
          nodes {
            provider
            url
            displayName
          }
        }
        updatedAt
      }
    }
  `);

  return {
    ...viewer,
    name: viewer.name || viewer.login,
    email: viewer.email || null,
    socialAccounts: viewer.socialAccounts.nodes,
  };
}

/** Public repositories owned by the user: pinned first, then by last push. */
export async function getRepositories(): Promise<Repository[]> {
  'use cache';
  cacheLife({ revalidate: 3600 });
  cacheTag('github');

  const client = getClient();
  const [{ viewer }, pinned] = await Promise.all([
    client.graphql.paginate<RepositoriesQuery>(`
      query Repositories($cursor: String) {
        viewer {
          repositories(
            first: 100
            after: $cursor
            privacy: PUBLIC
            ownerAffiliations: [OWNER]
            orderBy: { field: PUSHED_AT, direction: DESC }
          ) {
            nodes {
              id
              name
              url
              description
              homepageUrl
              stargazerCount
              forkCount
              isFork
              isArchived
              pushedAt
              repositoryTopics(first: 20) {
                nodes {
                  topic {
                    name
                  }
                }
              }
              languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
                nodes {
                  name
                  color
                }
              }
            }
            pageInfo {
              hasNextPage
              endCursor
            }
          }
        }
      }
    `),
    client.graphql<PinnedRepositoriesQuery>(`
      query PinnedRepositories {
        viewer {
          pinnedItems(first: 6, types: [REPOSITORY]) {
            nodes {
              ... on Repository {
                id
              }
            }
          }
        }
      }
    `),
  ]);

  const pinnedIds = pinned.viewer.pinnedItems.nodes.map(({ id }) => id);
  const pinRank = (id: string) => {
    const index = pinnedIds.indexOf(id);
    return index === -1 ? pinnedIds.length : index;
  };

  return viewer.repositories.nodes
    .map(
      ({
        stargazerCount,
        forkCount,
        repositoryTopics,
        languages,
        ...repository
      }) => ({
        ...repository,
        homepageUrl: repository.homepageUrl || null,
        topics: repositoryTopics.nodes.map(({ topic }) => topic.name),
        languages: languages?.nodes ?? [],
        stars: stargazerCount,
        forks: forkCount,
        isPinned: pinnedIds.includes(repository.id),
      }),
    )
    .toSorted((a, b) => pinRank(a.id) - pinRank(b.id));
}

/** Markdown of the user's profile README (the `<login>/<login>` repository). */
export async function getProfileReadme(login: string): Promise<string | null> {
  'use cache';
  cacheLife({ revalidate: 3600 });
  cacheTag('github');

  try {
    const { data } = await getClient().request(
      'GET /repos/{owner}/{repo}/readme',
      { owner: login, repo: login },
    );
    return Buffer.from(data.content, 'base64').toString('utf8');
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

function isNotFound(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    error.status === 404
  );
}
