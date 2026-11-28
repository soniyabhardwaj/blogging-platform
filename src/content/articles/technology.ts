import type { SeedArticle } from './types';

export const technologyArticles: SeedArticle[] = [
  {
    id: 'a-boring-database',
    slug: 'the-boring-database-is-the-one-that-wins',
    title: 'The Boring Database Is the One That Wins',
    subtitle:
      'After fourteen years and four migrations, I have stopped choosing storage for what it promises and started choosing it for how it fails.',
    topic: 'technology',
    tags: ['postgres', 'architecture', 'engineering-culture'],
    authorId: 'u-theo',
    cover: '1504639725590-34d0984388bd',
    coverAlt: 'Reading glasses resting in front of two monitors showing code',
    publishedAt: '2026-11-24T08:30:00.000Z',
    likes: 1284,
    views: 18420,
    html: `
<p>Every engineering team I have joined has had a story about the database. Not the database they use now, but the one before, the one somebody picked during an exciting quarter because it promised effortless scale, flexible schemas, or a query language that read like English. The stories always end the same way: a long weekend, a migration script with a name like <code>final_final_v3</code>, and a quiet agreement never to talk about it at all-hands.</p>
<p>I have been on the wrong end of four of those weekends. This is what I believe now, and why.</p>
<h2>Choose for failure, not for features</h2>
<p>Feature lists are written for the happy path. They tell you what a system does when everything is going well, which is precisely when you do not need help. The questions that matter are about the other days. What happens when a disk fills up? When a replica falls behind by an hour? When a well-meaning engineer runs an update without a <code>where</code> clause at 4:55 on a Friday?</p>
<p>Postgres is not exciting, and that is its defining feature. Its failure modes are documented, searched, blogged about and argued over in mailing lists going back two decades. When it breaks, somebody has already broken it the same way and written down what they did next.</p>
<blockquote><p>The most valuable property of a database is not speed. It is that the person on call at 3 a.m. has seen its error messages before.</p></blockquote>
<h2>Schemas are a conversation with your future self</h2>
<p>The pitch for schemaless storage is that you can move fast without deciding things up front. In practice, you still decide. You just decide implicitly, in application code, in twelve places, and the decisions slowly disagree with each other.</p>
<p>A schema is a written contract. It says: a payment always has an amount, the amount is never negative, and it always belongs to exactly one account. When you encode that in the database, every service, script and intern's notebook inherits the rule for free.</p>
<pre><code class="language-sql">create table payments (
  id          uuid primary key default gen_random_uuid(),
  account_id  uuid not null references accounts(id),
  amount      numeric(12, 2) not null check (amount > 0),
  currency    char(3) not null,
  status      text not null default 'pending'
              check (status in ('pending', 'settled', 'failed')),
  created_at  timestamptz not null default now()
);</code></pre>
<p>Those eight lines have prevented more incidents on my teams than any linter, code review checklist or architecture diagram. The database refuses to store a lie, so nobody downstream has to defend against one.</p>
<h2>The hidden cost of "we can always migrate later"</h2>
<p>You can always migrate later in the same way you can always repaint a house later: technically true, practically a season of your life. Data outlives code. The service you write this year will be rewritten twice before the rows it creates are deleted, if they ever are.</p>
<p>When we moved a ledger off a document store in 2021, the migration itself took three weeks. Discovering what the data actually meant took five months. Fields had changed meaning across versions. Some documents had a <code>total</code>, some a <code>totalAmount</code>, and a few, inexplicably, both, with different values.</p>
<h3>What we check before adopting anything new</h3>
<ul>
<li>Can we restore a backup to a fresh machine in under an hour, and have we actually done it?</li>
<li>Can a new engineer explain how a write becomes durable, in plain words, after a week?</li>
<li>Is there a boring, well-trodden path to get our data out in a portable format?</li>
<li>Does the failure we are most afraid of have a known, published recovery procedure?</li>
</ul>
<p>If the answer to any of those is "probably," we keep looking. Probably is how weekends disappear.</p>
<h2>When to be interesting</h2>
<p>None of this means never using specialised storage. We run a search index, a cache, and a queue alongside Postgres, and each earns its place. The rule is that they are allowed to be wrong. If the cache is empty, requests get slower. If the search index is stale, results are a little out of date. The source of truth is boring, and everything interesting is disposable.</p>
<p>That arrangement has a pleasant side effect: it makes experimentation cheap. You can try a new vector store or a clever streaming system on the edges, because if it disappoints you, you delete it and rebuild from the ledger. Innovation is easier when the foundation is not the thing you are innovating on.</p>
<hr>
<p>I sometimes get asked what the most important architectural decision I have made is. The honest answer is the ones I declined to make. Choose the database that will bore your successors. They will thank you by never having to learn your name.</p>`,
  },
  {
    id: 'a-offline-first',
    slug: 'what-we-learned-shipping-offline-first-on-a-small-team',
    title: 'What We Learned Shipping Offline-First on a Small Team',
    subtitle:
      'Field researchers lose signal for hours at a time. Building for that taught us more about state than any framework ever did.',
    topic: 'technology',
    tags: ['offline-first', 'react', 'sync', 'frontend'],
    authorId: 'u-lena',
    cover: '1517694712202-14dd9538aa97',
    coverAlt: 'A laptop showing source code on a bright desk beside a small plant',
    publishedAt: '2026-11-12T10:00:00.000Z',
    likes: 642,
    views: 9310,
    html: `
<p>Fieldnote is a notebook for ecologists. Our users count birds on Scottish islands and measure soil in valleys where the nearest cell tower is a rumour. For them, "offline mode" is not an edge case. It is the main case, and connectivity is the occasional treat.</p>
<p>Three of us rebuilt the app around that fact last spring. Here is what changed in how we think.</p>
<h2>The server is a peer, not a parent</h2>
<p>Most web apps treat the server as the source of truth and the client as a cache that sometimes guesses. We inverted that. Every device holds a complete, authoritative copy of the user's notebooks, and the server is simply another device that happens to be always on.</p>
<p>This sounds like a philosophical shift, and it is, but it shows up in very concrete code. Writes never wait for the network. They go to local storage first, get a timestamp, and join an outbox.</p>
<pre><code class="language-typescript">async function saveObservation(obs: Observation) {
  const record = { ...obs, updatedAt: Date.now(), deviceId };
  await db.observations.put(record);   // instant, always succeeds
  await outbox.enqueue({ type: 'upsert', record });
  scheduleSync();                      // best effort, retried later
}</code></pre>
<h2>Conflicts are a product question</h2>
<p>We spent two weeks reading about CRDTs before realising that our hardest conflicts were not technical. If two researchers edit the same species count on different islands, which number is right? The answer is "ask them," and no merge algorithm can do that.</p>
<p>So we split fields into two kinds. Most fields use last-write-wins, because nobody minds if a note's title reflects the latest edit. A handful of fields, the ones that carry scientific meaning, keep every version and surface a gentle prompt when they disagree.</p>
<blockquote><p>Automatic merging is wonderful for text. For data that ends up in a published paper, a visible disagreement is better than an invisible guess.</p></blockquote>
<h2>Small things that mattered more than we expected</h2>
<ul>
<li><strong>Honest sync status.</strong> A tiny "Saved on this device · Synced 2h ago" label reduced support email more than any feature.</li>
<li><strong>Storage quotas.</strong> Browsers will evict data under pressure. We request persistent storage and warn before photos fill the disk.</li>
<li><strong>Clock skew.</strong> Device clocks lie. We use hybrid logical clocks so a laptop set to 2019 cannot win every conflict.</li>
<li><strong>Testing with the network off.</strong> Our CI runs the full suite twice: once online, once with every request failing.</li>
</ul>
<h2>Would we do it again?</h2>
<p>Yes, and I would argue more teams should, even if their users have perfect signal. Designing for offline forced us to make state explicit, to separate "what the user did" from "what the server knows," and to treat latency as a fact rather than a bug. The app is faster for everyone now, including the researchers who never leave the office.</p>`,
  },
  {
    id: 'a-bundle-decision',
    slug: 'your-bundle-is-a-product-decision',
    title: 'Your Bundle Is a Product Decision',
    subtitle:
      'Kilobytes are not an engineering metric. They are a tax your least-connected customers pay before they see a single pixel.',
    topic: 'technology',
    tags: ['performance', 'frontend', 'javascript'],
    authorId: 'u-theo',
    cover: '1555066931-4365d14bab8c',
    coverAlt: 'A laptop on a dark desk displaying colourful code in an editor',
    publishedAt: '2026-10-29T09:15:00.000Z',
    likes: 517,
    views: 7240,
    html: `
<p>We had a meeting last year where a product manager asked, reasonably, why the checkout page took six seconds to become interactive on her mid-range phone. Nobody in the room could answer. We knew the bundle was "big," but nobody owned the number, and so nobody had decided it.</p>
<p>That is the problem. Bundle size is rarely chosen. It accumulates, one convenient dependency at a time, until it becomes a feature nobody asked for: slowness.</p>
<h2>Make the budget visible</h2>
<p>The fix was not clever. We wrote the number down. Every route got a budget in kilobytes of compressed JavaScript, and the build fails when a route exceeds it. The failing build includes a link to the dependency that pushed it over.</p>
<pre><code class="language-javascript">// budget.config.js
export default {
  routes: {
    '/':          { js: 120 },
    '/checkout':  { js: 150 },
    '/dashboard': { js: 260 },
  },
};</code></pre>
<p>Engineers can still raise a budget. They just have to do it in a pull request, with a sentence explaining why, reviewed by someone from product. In practice this happens about once a quarter, and the conversation is always useful.</p>
<h2>Split by intent, not by file</h2>
<p>Code splitting is often explained as "load less JavaScript." I prefer "load what the user is about to need." A reader opening an article does not need the editor. A visitor on the pricing page does not need charting. Splitting along user intent produces boundaries that stay sensible as the code grows.</p>
<blockquote><p>The fastest code is the code a user never downloads because they were never going to run it.</p></blockquote>
<h2>The numbers that convinced finance</h2>
<p>After three months, median time-to-interactive on our checkout fell from 5.8 seconds to 2.1 on our reference device. Conversion on mobile rose by a little over four percent. That was the first performance project in my career that paid for itself in a single quarter, and it started with writing a number on a wall.</p>`,
  },
];
