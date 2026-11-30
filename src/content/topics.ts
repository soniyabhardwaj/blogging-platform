import type { Topic, TopicSlug } from '../types/domain.ts';

export const TOPICS: Topic[] = [
  {
    slug: 'technology',
    name: 'Technology',
    description: 'Software, systems and the engineering decisions that outlast the hype cycle.',
  },
  {
    slug: 'design',
    name: 'Design',
    description: 'Interfaces, typography and the craft of making things people understand.',
  },
  {
    slug: 'startups',
    name: 'Startups',
    description: 'Founding, funding and the unglamorous work of building a company.',
  },
  {
    slug: 'career',
    name: 'Career',
    description: 'Interviews, growth and doing good work over a long working life.',
  },
  {
    slug: 'productivity',
    name: 'Productivity',
    description: 'Attention, habits and systems for work that actually matters.',
  },
  {
    slug: 'culture',
    name: 'Culture',
    description: 'Essays on the internet, art, books and the way we live now.',
  },
];

export const TOPIC_SLUGS = TOPICS.map((t) => t.slug) as [TopicSlug, ...TopicSlug[]];

export function getTopic(slug: string | undefined | null): Topic | undefined {
  return TOPICS.find((t) => t.slug === slug);
}

export function isTopicSlug(value: string | null | undefined): value is TopicSlug {
  return !!value && TOPICS.some((t) => t.slug === value);
}
