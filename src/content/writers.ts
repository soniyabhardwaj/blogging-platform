import { unsplash } from '../lib/images.ts';
import type { Profile } from '../types/domain.ts';

/**
 * Fictional writers used as seed content. Portraits are Unsplash photos used
 * under the Unsplash License; names and biographies are invented.
 */
export type SeedWriter = Omit<Profile, 'followersCount' | 'followingCount'>;

const avatar = (id: string) => `${unsplash(id)}?w=240&h=240&fit=crop&crop=faces&q=72&auto=format`;

export const SEED_WRITERS: SeedWriter[] = [
  {
    id: 'u-lena',
    username: 'ananyamehta',
    name: 'Ananya Mehta',
    headline: 'Design engineer at Fieldnote',
    bio: 'I build interfaces for people who work offline more than they would like to. Previously design systems at a mapping company. I write about the seam between design and code.',
    avatarUrl: avatar('1438761681033-6461ffad8d80'),
    location: 'Bengaluru',
    links: { website: 'https://example.com/ananya', twitter: 'ananyamehta', github: 'ananyamehta' },
    joinedAt: '2025-02-11T09:00:00.000Z',
  },
  {
    id: 'u-theo',
    username: 'rohaniyer',
    name: 'Rohan Iyer',
    headline: 'Staff engineer, payments infrastructure',
    bio: 'Fourteen years of keeping money moving between databases. I like boring technology, honest postmortems and teams that can explain their own systems.',
    avatarUrl: avatar('1507003211169-0a1dd7228f2d'),
    location: 'Mumbai & Pune',
    links: { github: 'rohaniyer', linkedin: 'rohaniyer' },
    joinedAt: '2024-11-03T09:00:00.000Z',
  },
  {
    id: 'u-priya',
    username: 'kavyareddy',
    name: 'Kavya Reddy',
    headline: 'Founder of Tallyhall',
    bio: 'Building accounting software for independent restaurants. Two-time founder, one acquisition, one honest failure. I write the notes I wish someone had given me.',
    avatarUrl: avatar('1534528741775-53994a69daeb'),
    location: 'Hyderabad',
    links: { website: 'https://example.com/tallyhall', twitter: 'kavyabuilds' },
    joinedAt: '2025-01-20T09:00:00.000Z',
  },
  {
    id: 'u-marcus',
    username: 'arjunmalhotra',
    name: 'Arjun Malhotra',
    headline: 'Career coach for engineers and designers',
    bio: 'Former engineering manager. I now help people tell the truth about their work in interviews, reviews and portfolios, which turns out to be harder than doing the work.',
    avatarUrl: avatar('1472099645785-5658abf4ff4e'),
    location: 'New Delhi',
    links: { linkedin: 'arjunmalhotra', website: 'https://example.com/arjun' },
    joinedAt: '2024-09-14T09:00:00.000Z',
  },
  {
    id: 'u-ines',
    username: 'meeranair',
    name: 'Meera Nair',
    headline: 'Essayist and culture critic',
    bio: 'Writing about the internet as a place people live. Contributing editor at a literary quarterly; slow reader, fast walker.',
    avatarUrl: avatar('1544005313-94ddf0286df2'),
    location: 'Kochi',
    links: { website: 'https://example.com/meera' },
    joinedAt: '2025-03-02T09:00:00.000Z',
  },
  {
    id: 'u-samuel',
    username: 'vikramjoshi',
    name: 'Vikram Joshi',
    headline: 'Researcher, attention and knowledge work',
    bio: 'I study how people plan, focus and recover at work. Mostly I find that the tools matter less than the rituals around them.',
    avatarUrl: avatar('1500648767791-00dcc994a43e'),
    location: 'Chennai',
    links: { twitter: 'vikramwrites', linkedin: 'vikramjoshi' },
    joinedAt: '2025-04-18T09:00:00.000Z',
  },
  {
    id: 'u-adaeze',
    username: 'ishitabanerjee',
    name: 'Ishita Banerjee',
    headline: 'Type designer and teacher',
    bio: 'I draw typefaces for screens and teach typography to people who swear they are not designers. Partial to grotesques, generous spacing and good coffee.',
    avatarUrl: avatar('1531123897727-8f129e1688ce'),
    location: 'Kolkata',
    links: { website: 'https://example.com/ishita', twitter: 'ishitatype' },
    joinedAt: '2025-01-07T09:00:00.000Z',
  },
  {
    id: 'u-julian',
    username: 'karandesai',
    name: 'Karan Desai',
    headline: 'Operator, formerly COO at two startups',
    bio: 'I have run finance, hiring and operations at companies from four people to four hundred. I write about the parts of company-building nobody puts on a slide.',
    avatarUrl: avatar('1506794778202-cad84cf45f1d'),
    location: 'Ahmedabad',
    links: { linkedin: 'karandesai', twitter: 'karanops' },
    joinedAt: '2025-05-09T09:00:00.000Z',
  },
  {
    id: 'u-nora',
    username: 'diyasharma',
    name: 'Diya Sharma',
    headline: 'Product manager and avid reader',
    bio: 'I read more than I write. Interested in software that respects people’s time.',
    avatarUrl: avatar('1494790108377-be9c29b29330'),
    location: 'Jaipur',
    links: {},
    joinedAt: '2025-06-22T09:00:00.000Z',
  },
];
