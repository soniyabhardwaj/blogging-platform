import type { TopicSlug } from '@/types/domain';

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
  likes: number;
  views: number;
  featured?: boolean;
  html: string;
}
