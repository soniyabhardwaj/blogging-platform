import type { SeedArticle } from './types';

export const careerArticles: SeedArticle[] = [
  {
    id: 'a-interview-work',
    slug: 'how-to-talk-about-your-work-in-an-interview',
    title: 'How to Talk About Your Work in an Interview Without Reciting It',
    subtitle:
      'Interviewers do not want your project’s feature list. They want to watch you think. Here is how to give them that in fifteen minutes.',
    topic: 'career',
    tags: ['interviews', 'job-search', 'communication'],
    authorId: 'u-marcus',
    cover: '1531482615713-2afd69097998',
    coverAlt: 'Two colleagues discussing work in front of a laptop',
    publishedAt: '2026-11-26T09:00:00.000Z',
    likes: 921,
    views: 12940,
    html: `
<p>I have sat on the interviewer's side of the table for about six hundred technical interviews. The most common mistake I saw was not a lack of skill. It was candidates describing their projects the way a README does: here is what it does, here are the technologies, here is a list of features.</p>
<p>That answer is accurate and almost entirely unhelpful, because an interviewer cannot hire a README. They are trying to imagine you on their team, on a Tuesday, stuck on something hard.</p>
<h2>Tell the story of one decision</h2>
<p>Instead of walking through the whole project, pick one decision you made and tell its story. A good structure has four beats:</p>
<ol>
<li><strong>The situation.</strong> What were you building, and for whom? One or two sentences.</li>
<li><strong>The fork.</strong> What choice did you face? Name at least two real options.</li>
<li><strong>The reasoning.</strong> Why did you choose what you chose? What did you give up?</li>
<li><strong>The result.</strong> What happened, and what would you do differently now?</li>
</ol>
<p>For example: "I built a blogging platform that had to work without a backend for demos. I could either fake the data inside each component, or put every data call behind an interface with two implementations. I chose the interface, which cost me a day up front, but it meant I could add a real database later without touching a single page."</p>
<blockquote><p>A trade-off you can explain is worth more than a technology you can name.</p></blockquote>
<h2>Bring the mistakes</h2>
<p>Candidates often hide what went wrong, as if an interviewer expects a flawless project. The opposite is true. "I underestimated how hard accessibility would be in the modal, so I switched to a primitive library and spent an afternoon learning why focus traps matter" tells me you can learn, admit error and improve, which is most of the job.</p>
<h2>Prepare three stories, not thirty facts</h2>
<p>Before any interview, write down three decisions from your recent work: one technical, one about collaboration, and one where you were wrong. Rehearse them out loud until you can tell each in under two minutes. Nearly any behavioural or project question can be answered with one of those three, slightly re-angled.</p>
<h2>Let them interrupt</h2>
<p>Finally, pause. Leave room for questions. The best interviews feel like two engineers talking about an interesting problem, and that cannot happen while one of them is delivering a monologue.</p>`,
  },
  {
    id: 'a-quiet-promotion',
    slug: 'the-quiet-promotion-becoming-the-person-others-ask',
    title: 'The Quiet Promotion: Becoming the Person Others Ask',
    subtitle:
      'Titles follow influence, rarely the other way around. Influence starts with being reliably, specifically useful.',
    topic: 'career',
    tags: ['growth', 'leadership', 'engineering-culture'],
    authorId: 'u-julian',
    cover: '1521737604893-d14cc237f11d',
    coverAlt: 'A team gathered around a table in a bright office meeting room',
    publishedAt: '2026-10-31T10:30:00.000Z',
    likes: 476,
    views: 6650,
    html: `
<p>In every company I have worked at, there were people whose real job was larger than their title. You could spot them by the queue: colleagues stopping by their desk, a steady stream of "quick question" messages, their name coming up in meetings they did not attend.</p>
<p>Formal promotions eventually caught up with almost all of them. But the promotion was a recognition of something that had already happened.</p>
<h2>Pick a corner and know it deeply</h2>
<p>Nobody becomes the person others ask about everything. They become the person others ask about something: the billing system, the deploy pipeline, how to get a design reviewed quickly. Choose a corner that is important, slightly neglected, and close to your current work.</p>
<h2>Write things down</h2>
<p>The fastest way to become an authority is to write the document that does not exist. A clear page explaining how something works will be linked in a hundred conversations you never see, each one carrying your name.</p>
<blockquote><p>Answering a question helps one person. Writing down the answer helps everyone who has not asked yet.</p></blockquote>
<h2>Make other people look good</h2>
<p>The people who earn real influence are generous with credit. They mention who helped, they share the stage, and they make sure the junior engineer presents the fix. That generosity compounds, because people want to work with someone who makes them better.</p>
<p>None of this requires permission or a new title. It requires showing up consistently, in one place, for long enough that the organisation notices it has started leaning on you.</p>`,
  },
  {
    id: 'a-portfolio-argument',
    slug: 'a-portfolio-is-an-argument',
    title: 'A Portfolio Is an Argument',
    subtitle: 'Your portfolio is not an archive of everything you have built. It is a case for one claim about who you are.',
    topic: 'career',
    tags: ['portfolio', 'job-search', 'frontend'],
    authorId: 'u-marcus',
    cover: '1545235617-9465d2a55698',
    coverAlt: 'Hand holding a phone in front of a laptop showing mobile app designs',
    publishedAt: '2026-10-08T09:00:00.000Z',
    likes: 812,
    views: 10200,
    html: `
<p>When I review portfolios, the most common pattern is a grid of twelve projects, each with a screenshot and a list of technologies. It is the visual equivalent of answering "tell me about yourself" by reading your CV aloud.</p>
<p>A strong portfolio makes one argument, such as "I build interfaces that are fast, accessible and genuinely pleasant to use," and then uses two or three projects as evidence.</p>
<h2>Fewer projects, deeper write-ups</h2>
<p>For each project, explain the problem, the constraints, one or two decisions you are proud of and what you would change. Link the live site and the code. Make sure every button works, because a reviewer will click the one that does not.</p>
<blockquote><p>Three projects explained well beat twelve projects listed.</p></blockquote>
<p>Then cut everything that does not support your argument. It feels like throwing away work. It is actually sharpening it.</p>`,
  },
];
