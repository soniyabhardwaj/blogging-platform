/**
 * Sample content for an empty database: 9 fictional writers, 18 stories,
 * their responses, follows and likes. Seeded writers have no password, so
 * nobody can sign in as them. Set SEED=false to start with an empty site.
 */
import { SEED_ARTICLES, SEED_COMMENTS, SEED_FOLLOWS, SEED_LIKES, SEED_WRITERS } from '../src/content/index.ts';
import { unsplash } from '../src/lib/images.ts';
import { countWords, excerptFrom, htmlToText, readingMinutes } from '../src/lib/text.ts';
import { get, run, transaction } from './db.ts';
import { sanitizeHtml } from './sanitize.ts';

export function seedIfEmpty() {
  const existing = get<{ n: number }>('SELECT COUNT(*) AS n FROM articles');
  if (existing && Number(existing.n) > 0) return false;

  transaction(() => {
    for (const w of SEED_WRITERS) {
      run('INSERT OR IGNORE INTO users (id, email, password_hash, created_at) VALUES (:id, NULL, NULL, :c)', { id: w.id, c: w.joinedAt });
      run(
        `INSERT OR IGNORE INTO profiles (id, username, name, headline, bio, avatar_url, location, website, twitter, github, linkedin, joined_at)
         VALUES (:id, :username, :name, :headline, :bio, :avatar, :location, :website, :twitter, :github, :linkedin, :joined)`,
        {
          id: w.id,
          username: w.username,
          name: w.name,
          headline: w.headline,
          bio: w.bio,
          avatar: w.avatarUrl,
          location: w.location ?? null,
          website: w.links.website ?? null,
          twitter: w.links.twitter ?? null,
          github: w.links.github ?? null,
          linkedin: w.links.linkedin ?? null,
          joined: w.joinedAt,
        },
      );
    }

    for (const a of SEED_ARTICLES) {
      const content = sanitizeHtml(a.html.trim());
      const text = htmlToText(content);
      const words = countWords(text);
      run(
        `INSERT INTO articles (id, author_id, slug, title, subtitle, content, excerpt, cover_url, cover_alt, topic, status, featured,
           created_at, updated_at, published_at, word_count, reading_minutes)
         VALUES (:id, :author, :slug, :title, :subtitle, :content, :excerpt, :cover, :alt, :topic, 'published', :featured,
           :date, :date, :date, :words, :minutes)`,
        {
          id: a.id,
          author: a.authorId,
          slug: a.slug,
          title: a.title,
          subtitle: a.subtitle,
          content,
          excerpt: excerptFrom(text, 200),
          cover: unsplash(a.cover),
          alt: a.coverAlt,
          topic: a.topic,
          featured: a.featured ? 1 : 0,
          date: a.publishedAt,
          words,
          minutes: readingMinutes(words),
        },
      );
      a.tags.forEach((tag, position) => run('INSERT INTO article_tags (article_id, tag, position) VALUES (:a, :t, :p)', { a: a.id, t: tag, p: position }));
    }

    for (const c of SEED_COMMENTS) {
      run('INSERT INTO comments (id, article_id, author_id, parent_id, body, created_at) VALUES (:id, :a, :u, :p, :b, :c)', {
        id: c.id,
        a: c.articleId,
        u: c.authorId,
        p: c.parentId,
        b: c.body,
        c: c.createdAt,
      });
    }
    for (const [follower, following] of SEED_FOLLOWS) {
      run('INSERT OR IGNORE INTO follows (follower_id, following_id, created_at) VALUES (:a, :b, :c)', { a: follower, b: following, c: '2026-10-01T00:00:00.000Z' });
    }
    for (const [user, article] of SEED_LIKES) {
      run('INSERT OR IGNORE INTO likes (user_id, article_id, created_at) VALUES (:u, :a, :c)', { u: user, a: article, c: '2026-11-20T00:00:00.000Z' });
    }
  });
  return true;
}
