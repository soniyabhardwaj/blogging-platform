import { careerArticles } from './articles/career.ts';
import { cultureArticles } from './articles/culture.ts';
import { designArticles } from './articles/design.ts';
import { productivityArticles } from './articles/productivity.ts';
import { startupArticles } from './articles/startups.ts';
import { technologyArticles } from './articles/technology.ts';
import type { SeedArticle } from './articles/types.ts';

export { SEED_COMMENTS } from './comments.ts';
export { SEED_WRITERS } from './writers.ts';
export { TOPICS, getTopic, isTopicSlug } from './topics.ts';
export type { SeedArticle };

export const SEED_ARTICLES: SeedArticle[] = [
  ...technologyArticles,
  ...designArticles,
  ...startupArticles,
  ...careerArticles,
  ...productivityArticles,
  ...cultureArticles,
];

/** Seeded follows between the founding writers. */
export const SEED_FOLLOWS: Array<[follower: string, following: string]> = [
  ['u-lena', 'u-adaeze'],
  ['u-lena', 'u-theo'],
  ['u-lena', 'u-ines'],
  ['u-nora', 'u-lena'],
  ['u-nora', 'u-ines'],
  ['u-theo', 'u-lena'],
  ['u-adaeze', 'u-lena'],
  ['u-priya', 'u-julian'],
  ['u-julian', 'u-priya'],
  ['u-marcus', 'u-priya'],
];

/**
 * Seeded likes between the sample writers (who liked whose story). Real
 * numbers only: counts on the site are always computed from actual rows.
 */
export const SEED_LIKES: Array<[userId: string, articleId: string]> = [
  ['u-lena', 'a-typeface-screen'], ['u-lena', 'a-boring-database'], ['u-lena', 'a-slow-internet'],
  ['u-theo', 'a-offline-first'], ['u-theo', 'a-slow-internet'], ['u-theo', 'a-first-ten-customers'],
  ['u-priya', 'a-default-alive'], ['u-priya', 'a-interview-work'], ['u-priya', 'a-slow-internet'],
  ['u-marcus', 'a-first-ten-customers'], ['u-marcus', 'a-portfolio-argument'], ['u-marcus', 'a-deep-work-cabin'],
  ['u-ines', 'a-quiet-gallery'], ['u-ines', 'a-typeface-screen'], ['u-ines', 'a-public-library'],
  ['u-samuel', 'a-slow-internet'], ['u-samuel', 'a-month-no-notifications'], ['u-samuel', 'a-empty-states'],
  ['u-adaeze', 'a-empty-states'], ['u-adaeze', 'a-colour-systems'], ['u-adaeze', 'a-deep-work-cabin'],
  ['u-julian', 'a-first-ten-customers'], ['u-julian', 'a-quiet-promotion'], ['u-julian', 'a-memo-roadmap'],
  ['u-nora', 'a-slow-internet'], ['u-nora', 'a-typeface-screen'], ['u-nora', 'a-interview-work'], ['u-nora', 'a-bundle-decision'],
];
