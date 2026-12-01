import 'server-only';

import { cacheLife, cacheTag } from 'next/cache';
import * as z from 'zod';

const CountSchema = z.object({ difficulty: z.string(), count: z.number() });

const ResponseSchema = z.object({
  data: z.object({
    allQuestionsCount: z.array(CountSchema),
    matchedUser: z
      .object({
        profile: z.object({ ranking: z.number().nullable() }).nullable(),
        submitStats: z.object({ acSubmissionNum: z.array(CountSchema) }),
      })
      .nullable(),
  }),
});

export type DifficultyStats = {
  difficulty: string;
  solved: number;
  total: number | null;
};

export type LeetCodeStats = {
  ranking: number | null;
  /** Includes an "All" entry followed by Easy, Medium and Hard. */
  difficulties: DifficultyStats[];
};

/** Solved problems per difficulty, or `null` if the user does not exist. */
export async function getLeetCodeStats(
  username: string,
): Promise<LeetCodeStats | null> {
  'use cache';
  cacheLife({ revalidate: 3600 });
  cacheTag('leetcode');

  const response = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `
        query UserStats($username: String!) {
          allQuestionsCount {
            difficulty
            count
          }
          matchedUser(username: $username) {
            profile {
              ranking
            }
            submitStats: submitStatsGlobal {
              acSubmissionNum {
                difficulty
                count
              }
            }
          }
        }
      `,
      variables: { username },
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`LeetCode responded with HTTP ${response.status}.`);
  }

  const { data } = ResponseSchema.parse(await response.json());
  if (!data.matchedUser) return null;

  const totals = new Map(
    data.allQuestionsCount.map(({ difficulty, count }) => [difficulty, count]),
  );
  return {
    ranking: data.matchedUser.profile?.ranking ?? null,
    difficulties: data.matchedUser.submitStats.acSubmissionNum.map(
      ({ difficulty, count }) => ({
        difficulty,
        solved: count,
        total: totals.get(difficulty) ?? null,
      }),
    ),
  };
}
