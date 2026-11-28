import type { SeedArticle } from './types';

export const startupArticles: SeedArticle[] = [
  {
    id: 'a-first-ten-customers',
    slug: 'the-first-ten-customers-will-not-find-you',
    title: 'The First Ten Customers Will Not Find You',
    subtitle:
      'Launch posts, ads and waitlists come later. The first ten customers are found one conversation at a time, usually in places that do not scale.',
    topic: 'startups',
    tags: ['founders', 'sales', 'go-to-market'],
    authorId: 'u-priya',
    cover: '1522202176988-66273c2fd55f',
    coverAlt: 'Three colleagues laughing together around laptops at a café table',
    publishedAt: '2026-11-21T07:45:00.000Z',
    likes: 1536,
    views: 21600,
    html: `
<p>When we started Tallyhall, I believed what most technical founders believe: if the product is good enough, people will find it. We built for five months. We wrote a launch post. We got four hundred upvotes, nine sign-ups and zero paying customers.</p>
<p>Our first ten customers came from a different place entirely. Here is where, and what I would do differently.</p>
<h2>Go where the problem already hurts</h2>
<p>Independent restaurant owners do not browse product launch sites. They are in the kitchen at 6 a.m. and doing the books at midnight. The only reliable way to reach them was to be physically present when the problem was fresh.</p>
<p>So I spent three weeks visiting restaurants between 2 and 4 p.m., the dead hours after lunch service. I did not pitch. I asked one question: "How did you do your accounts last month?" Then I listened, usually for twenty minutes, often while someone peeled onions.</p>
<blockquote><p>The best sales conversation is not a pitch. It is an interview where the other person discovers, out loud, how much a problem is costing them.</p></blockquote>
<h2>Do the unscalable thing on purpose</h2>
<p>Our first customer did not use our software at all for the first month. I did her bookkeeping by hand, in a spreadsheet, using the categories our product would eventually use. It was slow and slightly absurd. It was also the most valuable product research we have ever done.</p>
<p>By the time we moved her onto the real product, we knew exactly which reports she opened, which fields she ignored, and which question she asked every single Friday. That Friday question became our dashboard's headline number.</p>
<h3>What "unscalable" looked like in practice</h3>
<ul>
<li>Personally importing every new customer's historical data, which took a weekend each.</li>
<li>Giving out my mobile number and answering it, including once during a wedding.</li>
<li>Writing a one-page summary of each customer's month and dropping it off in person.</li>
<li>Fixing small bugs the same day and texting the person who reported them.</li>
</ul>
<p>None of this is sustainable. It is not meant to be. It is meant to get you to the point where you understand the customer well enough to automate the right things.</p>
<h2>Referrals start at customer three</h2>
<p>Restaurant owners talk to each other: suppliers, landlords, the same accountant. After our third customer, every new conversation started with "Oh, you're the person who helped Marta." I had not asked for referrals. I had simply done something unusual enough to be worth mentioning.</p>
<p>That is the real lesson. Word of mouth is not a channel you turn on. It is a side effect of being remarkable to a small number of people, and it is very hard to be remarkable at scale before you have been remarkable by hand.</p>
<h2>What I would do differently</h2>
<ol>
<li><strong>Start the conversations before writing code.</strong> Our first two months of building included features nobody used.</li>
<li><strong>Charge from day one.</strong> Even a token amount. Free users give you politeness; paying users give you the truth.</li>
<li><strong>Keep a single document of every customer quote.</strong> We eventually did, and it settled more product arguments than any analytics.</li>
<li><strong>Pick a narrow first market.</strong> "Restaurants" was too broad. "Family-run restaurants with one location and no accountant on staff" was right.</li>
</ol>
<hr>
<p>Today Tallyhall has a little over six hundred customers, and most of them have never met me. But the product they use was shaped by ten people who did, over coffee and onion peel, in the quiet hours between lunch and dinner. Find your ten. They will not find you.</p>`,
  },
  {
    id: 'a-default-alive',
    slug: 'default-alive-is-a-habit-not-a-spreadsheet',
    title: 'Default Alive Is a Habit, Not a Spreadsheet',
    subtitle:
      'Most startups that run out of money saw it coming months earlier. What they lacked was not a model. It was a weekly ritual.',
    topic: 'startups',
    tags: ['finance', 'runway', 'operations'],
    authorId: 'u-julian',
    cover: '1460925895917-afdab827c52f',
    coverAlt: 'A laptop displaying an analytics dashboard with charts',
    publishedAt: '2026-11-03T13:30:00.000Z',
    likes: 588,
    views: 8120,
    html: `
<p>"Default alive" is the question of whether, at current growth and spending, a company reaches profitability before the money runs out. Every founder I have worked with knows the phrase. Fewer than half could tell me, on a random Tuesday, which side of the line they were on.</p>
<p>The problem is rarely the maths. A competent runway model fits on one spreadsheet tab. The problem is that the spreadsheet gets updated before board meetings and ignored in between.</p>
<h2>Fifteen minutes every Monday</h2>
<p>At my last company, we replaced the quarterly runway deep-dive with a fifteen-minute Monday ritual. Three numbers, written on the same page every week, in the same order:</p>
<ol>
<li>Cash in the bank today.</li>
<li>Net burn over the trailing four weeks.</li>
<li>Revenue growth rate over the trailing eight weeks.</li>
</ol>
<p>From those, a single formula tells you the projected month of profitability and the projected month of zero cash. If the first comes before the second, you are default alive. If not, the gap is written down in red at the top of the page.</p>
<blockquote><p>Founders do not run out of money suddenly. They run out of attention gradually, and then out of money all at once.</p></blockquote>
<h2>Make the trend visible to the whole team</h2>
<p>We shared the page with everyone, not just leadership. That felt risky at first. In practice, it made hard conversations easier. When we had to slow hiring, nobody was surprised, because they had watched the red number grow for six weeks.</p>
<p>The ritual did not make our decisions for us. It made sure we made them early, while there were still good options, instead of late, when there were only painful ones.</p>`,
  },
  {
    id: 'a-memo-roadmap',
    slug: 'write-the-memo-before-you-write-the-roadmap',
    title: 'Write the Memo Before You Write the Roadmap',
    subtitle:
      'A roadmap tells your team what to build. A one-page memo tells them why, and the why is what survives contact with reality.',
    topic: 'startups',
    tags: ['strategy', 'writing', 'leadership'],
    authorId: 'u-priya',
    cover: '1503387762-592deb58ef4e',
    coverAlt: 'Two people drawing over an architectural blueprint',
    publishedAt: '2026-10-14T08:00:00.000Z',
    likes: 403,
    views: 5480,
    html: `
<p>Every quarter, startups produce beautiful roadmaps: coloured bars across a timeline, each labelled with a feature. By week three, half the bars have moved. By week six, nobody remembers why the remaining ones were there.</p>
<p>We now write a one-page memo before we touch a roadmap. It has four short sections: what we believe about our customers right now, what we are betting on this quarter, what we are explicitly not doing, and how we will know if we were wrong.</p>
<h2>Why the "not doing" list matters most</h2>
<p>Saying yes is easy and feels productive. The memo's real value is the list of good ideas we are choosing to ignore. When a promising request arrives mid-quarter, anyone on the team can check it against that list and make a sensible call without a meeting.</p>
<blockquote><p>A strategy is mostly a list of attractive things you have agreed not to do.</p></blockquote>
<p>The roadmap still exists. It is just downstream of the memo now, and when the bars inevitably move, the reasons stay put.</p>`,
  },
];
