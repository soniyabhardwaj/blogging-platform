/**
 * Zod schemas shared by forms and services. One schema gives us both runtime
 * validation and the TypeScript type of the form values.
 */
import { z } from 'zod';
import { TOPIC_SLUGS } from '@/content/topics';

export function normalizeUsername(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 24);
}

const email = z.string().trim().min(1, 'Enter your email address.').email('Enter a valid email, like name@example.com.');

export const passwordRules = [
  { id: 'length', label: 'At least 8 characters', test: (v: string) => v.length >= 8 },
  { id: 'letter', label: 'A letter', test: (v: string) => /[a-z]/i.test(v) },
  { id: 'number', label: 'A number', test: (v: string) => /\d/.test(v) },
] as const;

const newPassword = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .max(72, 'Use 72 characters or fewer.')
  .regex(/[a-z]/i, 'Include at least one letter.')
  .regex(/\d/, 'Include at least one number.');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const signupSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name (at least 2 characters).').max(60, 'Keep your name under 60 characters.'),
  email,
  password: newPassword,
});
export type SignupValues = z.infer<typeof signupSchema>;

export const forgotPasswordSchema = z.object({ email });
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({ password: newPassword, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: 'Passwords don’t match.', path: ['confirm'] });
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

const optionalUrl = z
  .string()
  .trim()
  .max(200)
  .refine((v) => v === '' || /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(v), 'Enter a full URL starting with https://');

const handle = z
  .string()
  .trim()
  .max(39)
  .refine((v) => v === '' || /^@?[a-zA-Z0-9_-]+$/.test(v), 'Use letters, numbers, - or _ only.');

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(60),
  username: z
    .string()
    .trim()
    .min(3, 'Usernames need at least 3 characters.')
    .max(24, 'Usernames can be up to 24 characters.')
    .regex(/^[a-z0-9_]+$/, 'Use lowercase letters, numbers and underscores only.'),
  headline: z.string().trim().max(80, 'Keep your headline under 80 characters.'),
  bio: z.string().trim().max(280, 'Keep your bio under 280 characters.'),
  location: z.string().trim().max(60),
  website: optionalUrl,
  twitter: handle,
  github: handle,
  linkedin: handle,
});
export type ProfileValues = z.infer<typeof profileSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(80),
  email,
  topic: z.enum(['general', 'writing', 'partnership', 'support']),
  message: z
    .string()
    .trim()
    .min(20, 'Tell us a little more (at least 20 characters).')
    .max(2000, 'Keep your message under 2,000 characters.'),
});
export type ContactValues = z.infer<typeof contactSchema>;

export const newsletterSchema = z.object({ email });
export type NewsletterValues = z.infer<typeof newsletterSchema>;

export const commentSchema = z.object({
  body: z.string().trim().min(2, 'Write a little more before posting.').max(2000, 'Comments can be up to 2,000 characters.'),
});
export type CommentValues = z.infer<typeof commentSchema>;

export const articleMetaSchema = z.object({
  title: z.string().trim().min(5, 'Titles need at least 5 characters.').max(150, 'Keep titles under 150 characters.'),
  subtitle: z.string().trim().max(220, 'Keep the subtitle under 220 characters.'),
  topic: z.enum(TOPIC_SLUGS, 'Choose a topic.'),
  tags: z.array(z.string()).max(5, 'Use up to 5 tags.'),
  coverAlt: z.string().trim().max(200),
  seoTitle: z.string().trim().max(70, 'Search titles show up to about 70 characters.'),
  seoDescription: z.string().trim().max(160, 'Search descriptions show up to about 160 characters.'),
});
export type ArticleMetaValues = z.infer<typeof articleMetaSchema>;
