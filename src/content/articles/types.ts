import type { TopicSlug } from '../../types/domain.ts';

export interface SeedArticle {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  topic: TopicSlug;
  tags: string[];
  authorId: string;
  /** Unsplash photo id. */
  cover: string;
  coverAlt: string;
  publishedAt: string;
  featured?: boolean;
  html: string;
}
