import type { Article, TopicSlug } from '@/types/domain';

/** Everything the editor edits. Mirrors ArticleDraftInput minus the id. */
export interface DraftState {
  title: string;
  subtitle: string;
  content: string;
  coverUrl: string | null;
  coverAlt: string;
  topic: TopicSlug;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
}

export const EMPTY_DRAFT: DraftState = {
  title: '',
  subtitle: '',
  content: '',
  coverUrl: null,
  coverAlt: '',
  topic: 'technology',
  tags: [],
  seoTitle: '',
  seoDescription: '',
};

export function draftFromArticle(a: Article): DraftState {
  return {
    title: a.title,
    subtitle: a.subtitle,
    content: a.content,
    coverUrl: a.coverUrl,
    coverAlt: a.coverAlt,
    topic: a.topic,
    tags: a.tags,
    seoTitle: a.seoTitle,
    seoDescription: a.seoDescription,
  };
}
