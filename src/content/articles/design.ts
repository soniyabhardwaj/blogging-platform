import type { SeedArticle } from './types';

export const designArticles: SeedArticle[] = [
  {
    id: 'a-empty-states',
    slug: 'designing-empty-states-that-earn-their-space',
    title: 'Designing Empty States That Earn Their Space',
    subtitle:
      'The first screen a new user sees is usually the one we design last. It deserves better than a sad illustration and a button.',
    topic: 'design',
    tags: ['ux', 'onboarding', 'product-design'],
    authorId: 'u-lena',
    cover: '1586717791821-3f44a563fa4c',
    coverAlt: 'Hand sketching wireframes on a tablet with a stylus',
    publishedAt: '2026-11-19T11:00:00.000Z',
    likes: 873,
    views: 11050,
    html: `
<p>Open almost any app on its first day and you will find the same scene: a centred illustration of a person looking thoughtfully at a cloud, a heading that says "Nothing here yet," and a button. The scene is so common that we stopped seeing it. That is a shame, because the empty state is the only screen every single user is guaranteed to visit.</p>
<h2>Three kinds of empty</h2>
<p>Not all emptiness is the same, and treating it as one case is where most designs go wrong.</p>
<ul>
<li><strong>First use:</strong> the person has never created anything. They need orientation and a reason to begin.</li>
<li><strong>Cleared:</strong> they finished everything. Inbox zero, every task done. They need a small moment of acknowledgement, not a sales pitch.</li>
<li><strong>No results:</strong> a search or filter returned nothing. They need to understand why and recover quickly.</li>
</ul>
<p>Each one calls for different words, different actions, and often a different emotional temperature.</p>
<h2>Show the shape of the full state</h2>
<p>The most effective first-use screens I have tested do not describe the product. They preview it. A notebook app might show a faint, non-interactive example entry with labels pointing to the important parts. A dashboard might render its charts with sample data and a clear "Example data" tag.</p>
<blockquote><p>People learn interfaces by recognising patterns, not by reading instructions. Give them a pattern to recognise.</p></blockquote>
<h2>Write like a person</h2>
<p>"No items found" is accurate and useless. "No stories match ‘typography’. Try a broader word, or browse the Design topic instead" tells the reader what happened and offers two ways forward. The difference is fifteen words and about four minutes of a writer's time.</p>
<h2>A short checklist</h2>
<ol>
<li>Does it say what this space is for, in one sentence?</li>
<li>Is there exactly one primary action, and is it the right one?</li>
<li>For no-results, does it echo the query and suggest an alternative?</li>
<li>Would it still make sense to someone using a screen reader, without the illustration?</li>
</ol>
<p>If you only have an afternoon to improve your product's onboarding, spend it here. The empty state is the first thing your users see, and the first impression of whether you were paying attention.</p>`,
  },
  {
    id: 'a-typeface-screen',
    slug: 'notes-on-choosing-a-typeface-for-the-screen',
    title: 'Notes on Choosing a Typeface for the Screen',
    subtitle:
      'A practical field guide for people who need to pick type for an interface and would rather not take a semester-long course first.',
    topic: 'design',
    tags: ['typography', 'type-design', 'ui'],
    authorId: 'u-adaeze',
    cover: '1513542789411-b6a5d4f31634',
    coverAlt: 'A row of coloured pencils lined up on a white surface',
    publishedAt: '2026-11-06T09:00:00.000Z',
    likes: 1102,
    views: 15830,
    html: `
<p>Every term, a student asks me some version of the same question: "Which font should I use?" They expect a name. I give them a set of questions instead, which they find annoying for about a week and useful for the rest of their careers. These are those questions, lightly edited.</p>
<h2>Start with the reading, not the brand</h2>
<p>Type in an interface has two jobs. It has to be read, often quickly and in fragments, and it has to say something about the product. Students almost always start with the second job, because it is more fun. Start with the first.</p>
<p>Open the densest screen in your product, the settings page with forty labels or the table with twelve columns, and set it in your candidate face at the real size. Most typefaces look lovely at 72 pixels. Far fewer survive at 13.</p>
<h3>What to look for at small sizes</h3>
<ul>
<li><strong>A generous x-height.</strong> Taller lowercase letters stay legible when rendered small on low-resolution screens.</li>
<li><strong>Open apertures.</strong> The gaps in letters like <em>c</em>, <em>e</em> and <em>s</em> should stay open, or they blur into blobs.</li>
<li><strong>Distinct confusables.</strong> Check capital I, lowercase l and the numeral 1 side by side. Then 0 and O. Then rn and m.</li>
<li><strong>Even colour.</strong> Squint at a paragraph. It should look like a smooth grey, not a pattern of dark and light spots.</li>
</ul>
<h2>Pairing is about contrast with a shared spine</h2>
<p>The old advice is to pair a serif with a sans-serif. It is not wrong, just incomplete. Pairings work when the faces differ clearly in one dimension, such as structure, weight or texture, while agreeing on proportions. Two faces with similar x-heights and widths will sit comfortably on the same line even if one has serifs and the other does not.</p>
<blockquote><p>Contrast tells the reader which voice is speaking. Shared proportions keep the two voices in the same room.</p></blockquote>
<p>A simple test: set a headline in one face and the first line of body text in the other, directly beneath it. If your eye snags on the transition, the proportions are fighting. If you barely notice, but the headline still feels distinct, you have a pair.</p>
<h2>Variable fonts change the maths</h2>
<p>A variable font holds a whole range of weights, and sometimes widths or optical sizes, in a single file. For interfaces, this is mostly good news. One file replaces six, and you can tune weight in small steps, choosing 450 instead of jumping from 400 to 500.</p>
<p>The quiet superpower is optical sizing. Type designed for large display use benefits from tighter spacing and finer details. Type for small text needs looser spacing and sturdier strokes. Fonts with an optical size axis adjust automatically as the size changes, which is roughly what a careful typesetter used to do by hand.</p>
<h2>Licensing is a design constraint</h2>
<p>Read the licence before you fall in love. Some fonts are free for print but not for embedding in an app. Some charge by monthly page views. Open-source faces under the SIL Open Font License are generally safe for web and app use, and the best of them are now genuinely excellent.</p>
<h2>Test with real words</h2>
<p>Type specimens are designed to flatter. "Hamburgefonstiv" will look good in almost anything. Your users will read error messages, currency amounts, long German compound nouns and names with diacritics. Test those. If your product will ever be translated, test the scripts it will be translated into, now, not the week before launch.</p>
<hr>
<p>At the end of the course, I ask students to defend their choice in three sentences: one about reading, one about voice, one about practicality. The ones who can do that rarely need to ask me which font to use again. They have learned to ask the type itself.</p>`,
  },
  {
    id: 'a-colour-systems',
    slug: 'colour-systems-are-promises-not-palettes',
    title: 'Colour Systems Are Promises, Not Palettes',
    subtitle:
      'A palette is a set of colours. A system is a set of commitments about what each colour means, and those are much harder to break.',
    topic: 'design',
    tags: ['design-systems', 'color', 'accessibility'],
    authorId: 'u-adaeze',
    cover: '1561070791-2526d30994b5',
    coverAlt: 'Printed colour swatch cards fanned out on a table',
    publishedAt: '2026-10-21T14:00:00.000Z',
    likes: 694,
    views: 8770,
    html: `
<p>I once audited a product with fourteen shades of blue. Nobody had chosen fourteen. Each had arrived for a good reason, a hover state here, a link colour there, a chart series that needed to be "a bit different." Together they meant that blue no longer meant anything.</p>
<h2>Name the job, not the hue</h2>
<p>The first step in turning a palette into a system is to stop naming colours by what they look like. <code>blue-500</code> describes paint. <code>action-primary</code> or <code>text-muted</code> describes a promise: wherever you see this, it means this.</p>
<p>Semantic names make the interesting decisions visible. When a designer wants to use the error colour for a decorative badge, the name itself raises the question of whether that badge is really an error.</p>
<h2>Fewer accents, stronger meaning</h2>
<p>Every accent colour you add dilutes the others. Editorial design has known this for a century: a magazine with one spot colour can use it to direct the eye with enormous precision. Use it everywhere and it becomes wallpaper.</p>
<blockquote><p>An accent colour is a highlighter. Highlight everything and you have highlighted nothing.</p></blockquote>
<h2>Contrast is part of the definition</h2>
<p>A colour token should not be considered finished until its contrast against every surface it will sit on is known and acceptable. For body text, aim well past the minimum. For secondary text and interface boundaries, document the ratio next to the token, so future changes cannot quietly break accessibility.</p>
<p>Dark mode makes this obvious, because a semantic system translates naturally and a hue-based one does not. When the tokens are promises, switching themes is a matter of keeping the same promises with different paint.</p>`,
  },
];
