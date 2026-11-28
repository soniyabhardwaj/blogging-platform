import { careerArticles } from './articles/career';
import { cultureArticles } from './articles/culture';
import { designArticles } from './articles/design';
import { productivityArticles } from './articles/productivity';
import { startupArticles } from './articles/startups';
import { technologyArticles } from './articles/technology';
import type { SeedArticle } from './articles/types';

export { SEED_COMMENTS } from './comments';
export { SEED_WRITERS, DEMO_ACCOUNT } from './writers';
export { TOPICS, getTopic, isTopicSlug } from './topics';
export type { SeedArticle };

export const SEED_ARTICLES: SeedArticle[] = [
  ...technologyArticles,
  ...designArticles,
  ...startupArticles,
  ...careerArticles,
  ...productivityArticles,
  ...cultureArticles,
];

/** Seeded follows: who follows whom when the demo starts. */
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

/** Articles the demo account has already saved, so the Saved page is not empty on first visit. */
export const SEED_BOOKMARKS: Array<[userId: string, articleId: string, savedAt: string]> = [
  ['u-lena', 'a-typeface-screen', '2026-11-07T08:00:00.000Z'],
  ['u-lena', 'a-slow-internet', '2026-11-27T12:00:00.000Z'],
];

export const SEED_LIKES: Array<[userId: string, articleId: string]> = [
  ['u-lena', 'a-typeface-screen'],
  ['u-lena', 'a-boring-database'],
];
