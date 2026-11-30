import type { Comment } from '../types/domain.ts';

type SeedComment = Omit<Comment, 'editedAt' | 'deleted'>;

export const SEED_COMMENTS: SeedComment[] = [
  // In Praise of the Slow Internet
  {
    id: 'c-1',
    articleId: 'a-slow-internet',
    authorId: 'u-nora',
    parentId: null,
    body: 'The line about a feed behaving like weather is going to stay with me for a while. I started keeping a links page last year and it has changed how I read more than any app did.',
    createdAt: '2026-11-27T09:12:00.000Z',
  },
  {
    id: 'c-2',
    articleId: 'a-slow-internet',
    authorId: 'u-ines',
    parentId: 'c-1',
    body: 'Thank you, Nora. I would love to see that page if you ever share it. Links pages are the most underrated form of writing on the web.',
    createdAt: '2026-11-27T10:03:00.000Z',
  },
  {
    id: 'c-3',
    articleId: 'a-slow-internet',
    authorId: 'u-samuel',
    parentId: null,
    body: 'This matches something we see in attention research: people report higher satisfaction from reading sessions that have a natural end. Infinite scroll removes the stopping cue.',
    createdAt: '2026-11-27T13:40:00.000Z',
  },
  // The First Ten Customers
  {
    id: 'c-4',
    articleId: 'a-first-ten-customers',
    authorId: 'u-julian',
    parentId: null,
    body: 'Doing the bookkeeping by hand for the first customer is the most founder thing I have read this year. That Friday question becoming your headline metric is exactly how good dashboards are born.',
    createdAt: '2026-11-21T12:20:00.000Z',
  },
  {
    id: 'c-5',
    articleId: 'a-first-ten-customers',
    authorId: 'u-priya',
    parentId: 'c-4',
    body: 'It was slow and slightly embarrassing, but I would do it again tomorrow. You cannot automate something you have never done yourself.',
    createdAt: '2026-11-21T14:05:00.000Z',
  },
  {
    id: 'c-6',
    articleId: 'a-first-ten-customers',
    authorId: 'u-marcus',
    parentId: null,
    body: '“Free users give you politeness; paying users give you the truth.” Printing this one out.',
    createdAt: '2026-11-22T08:31:00.000Z',
  },
  // The Boring Database
  {
    id: 'c-7',
    articleId: 'a-boring-database',
    authorId: 'u-lena',
    parentId: null,
    body: 'The restore-a-backup question is the one teams skip most often. We found out ours took nine hours the first time we tried, which was, fortunately, a drill.',
    createdAt: '2026-11-24T11:02:00.000Z',
  },
  {
    id: 'c-8',
    articleId: 'a-boring-database',
    authorId: 'u-theo',
    parentId: 'c-7',
    body: 'Nine hours in a drill is a gift. Nine hours in an incident is a career-defining weekend. Glad you found it early.',
    createdAt: '2026-11-24T12:47:00.000Z',
  },
  // Choosing a typeface
  {
    id: 'c-9',
    articleId: 'a-typeface-screen',
    authorId: 'u-lena',
    parentId: null,
    body: 'Testing the confusables side by side saved us from a very pretty typeface that made our coupon codes unreadable. Il1 is the real test.',
    createdAt: '2026-11-06T15:22:00.000Z',
  },
  {
    id: 'c-10',
    articleId: 'a-typeface-screen',
    authorId: 'u-nora',
    parentId: null,
    body: 'As a non-designer, this is the clearest explanation of optical sizing I have read. Thank you.',
    createdAt: '2026-11-07T09:10:00.000Z',
  },
  // Interview
  {
    id: 'c-11',
    articleId: 'a-interview-work',
    authorId: 'u-nora',
    parentId: null,
    body: 'The four-beat structure is great. I interview product managers and the best candidates do exactly this without being told.',
    createdAt: '2026-11-26T11:30:00.000Z',
  },
  {
    id: 'c-12',
    articleId: 'a-interview-work',
    authorId: 'u-marcus',
    parentId: 'c-11',
    body: 'That has been my experience too. The structure just makes visible what strong candidates do naturally.',
    createdAt: '2026-11-26T12:15:00.000Z',
  },
  // Deep work
  {
    id: 'c-13',
    articleId: 'a-deep-work-cabin',
    authorId: 'u-adaeze',
    parentId: null,
    body: 'The one-sentence “done” definition works for drawing type, too. “Finish the lowercase a through g in regular” beats “work on the font” every time.',
    createdAt: '2026-11-15T10:44:00.000Z',
  },
  // Empty states
  {
    id: 'c-14',
    articleId: 'a-empty-states',
    authorId: 'u-adaeze',
    parentId: null,
    body: 'Echoing the query in a no-results state is such a small thing, and so rarely done.',
    createdAt: '2026-11-19T16:20:00.000Z',
  },
  // Library
  {
    id: 'c-15',
    articleId: 'a-public-library',
    authorId: 'u-julian',
    parentId: null,
    body: 'Our local branch lends out kitchen equipment now. I borrowed a pasta maker last month and returned it with a slightly better relationship with my neighbours.',
    createdAt: '2026-11-10T19:05:00.000Z',
  },
];
