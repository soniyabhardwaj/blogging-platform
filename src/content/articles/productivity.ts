import type { SeedArticle } from './types';

export const productivityArticles: SeedArticle[] = [
  {
    id: 'a-deep-work-cabin',
    slug: 'deep-work-doesnt-need-a-cabin',
    title: 'Deep Work Doesn’t Need a Cabin',
    subtitle:
      'Most of us will never retreat to the woods to think. The research suggests we do not have to. We just need to protect smaller, more predictable blocks of time.',
    topic: 'productivity',
    tags: ['focus', 'deep-work', 'research'],
    authorId: 'u-samuel',
    cover: '1499750310107-5fef28a66643',
    coverAlt: 'A laptop, notebook and coffee mug on a wooden desk by a window',
    publishedAt: '2026-11-15T07:30:00.000Z',
    likes: 1047,
    views: 14320,
    html: `
<p>The popular image of focused work is a cabin: no internet, a stack of books, months of uninterrupted thought. It is a lovely image and an unhelpful one, because almost nobody can do it. Most knowledge workers have meetings, children, colleagues in other time zones and a manager who reasonably expects replies.</p>
<p>Over the past two years, my lab has studied how people with ordinary, interrupted schedules still manage to do their most demanding work. The answer was less romantic and more practical than I expected.</p>
<h2>Predictability beats duration</h2>
<p>We compared people who occasionally secured long, four-hour focus blocks with people who reliably protected shorter, ninety-minute blocks at the same time each day. The second group produced more work they rated as their best, and reported less stress doing it.</p>
<p>The likely reason is that predictable blocks remove a decision. When focus time happens "whenever I can find it," every morning begins with a negotiation. When it happens at 9 a.m. every weekday, the negotiation is over before it starts.</p>
<blockquote><p>Willpower is a poor scheduler. A calendar is a much better one.</p></blockquote>
<h2>The first ten minutes decide the block</h2>
<p>Participants who started a focus block by writing a single sentence describing what "done" looked like for that session were noticeably more likely to report the block as successful. Not a to-do list, just one sentence. "Draft the methods section through the sampling paragraph." "Find why the export job duplicates rows."</p>
<h2>Small changes that held up</h2>
<ul>
<li>Closing communication apps entirely, rather than muting them, during the block.</li>
<li>Telling one colleague when the block was, so interruptions could be redirected.</li>
<li>Leaving a visible note at the end of each block about where to resume.</li>
<li>Ending on time, even mid-flow, to keep the habit sustainable.</li>
</ul>
<p>None of this is as appealing as a cabin. But it fits inside a real life, which is where most good work is actually done.</p>`,
  },
  {
    id: 'a-weekly-review',
    slug: 'the-weekly-review-done-honestly',
    title: 'The Weekly Review, Done Honestly',
    subtitle:
      'Most weekly reviews fail because they become a performance of productivity. A good one is closer to a conversation with yourself.',
    topic: 'productivity',
    tags: ['planning', 'habits', 'reflection'],
    authorId: 'u-samuel',
    cover: '1506784983877-45594efa4cbe',
    coverAlt: 'A cup of coffee beside a paper planner with handwritten goals',
    publishedAt: '2026-10-25T08:00:00.000Z',
    likes: 655,
    views: 9020,
    html: `
<p>The weekly review is one of the most recommended productivity habits and one of the most abandoned. In interviews, people describe the same arc: an enthusiastic start, an elaborate template, and a slow fade by week five.</p>
<p>When we asked the people who kept the habit for over a year what they did differently, their answers were surprisingly consistent. Their reviews were short, honest and slightly boring.</p>
<h2>Four questions, twenty minutes</h2>
<ol>
<li>What actually happened this week? Not what was planned.</li>
<li>What am I avoiding, and why?</li>
<li>What is the one thing that would make next week a good week?</li>
<li>What can I drop, delegate or decline?</li>
</ol>
<p>The second question did most of the work. People who named the task they were avoiding were far more likely to complete it the following week, often because naming it revealed that it was unclear rather than unpleasant.</p>
<blockquote><p>Avoidance is usually a sign that a task is not yet defined, not that you are lazy.</p></blockquote>
<h2>Paper or app?</h2>
<p>It did not matter much. What mattered was that the review happened at the same time, in the same place, and that its output was small: one priority, a short list of things to drop, and a sentence of honest reflection.</p>`,
  },
  {
    id: 'a-month-no-notifications',
    slug: 'what-a-month-without-notifications-taught-me',
    title: 'What a Month Without Notifications Taught Me',
    subtitle:
      'I turned off every push notification for thirty days, including on-call alerts routed elsewhere. Very little broke. Quite a lot improved.',
    topic: 'productivity',
    tags: ['attention', 'notifications', 'experiment'],
    authorId: 'u-theo',
    cover: '1495364141860-b0d03eccd065',
    coverAlt: 'A hand holding a small white alarm clock against a pale background',
    publishedAt: '2026-10-02T18:00:00.000Z',
    likes: 732,
    views: 9870,
    html: `
<p>In September I turned off every notification on my phone and laptop. Messages, email, calendar, news, all of it. I checked things on a schedule instead: three times a day for messages, twice for email. My on-call duties were handed to a colleague for the month.</p>
<p>The first three days were uncomfortable. I kept picking up my phone to check a screen that had nothing new to tell me. By the end of the first week, that reflex had mostly gone.</p>
<p>The biggest surprise was how little was actually urgent. In thirty days, exactly two messages would have benefited from a faster reply, and both senders simply called when it mattered.</p>
<blockquote><p>Most notifications are someone else’s priority arriving at a time of their choosing.</p></blockquote>
<p>I have turned some notifications back on: direct messages from my team, and calendar reminders. Everything else now waits for me to come to it, which is how I would like most of my attention to work.</p>`,
  },
];
