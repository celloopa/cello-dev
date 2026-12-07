export type PartSource = 'Ghosted' | 'Hive';
// The featured story order and its public URL have one home.
export const hiveParts = [
  { id: 'proposal-proposalcard--pending', slug: 'proposal-card' },
  { id: 'data-display-changesummary--default', slug: 'change-summary' },
  { id: 'ai-clarifyprompt--open-question', slug: 'clarify-prompt' },
  { id: 'ai-aistatus--working', slug: 'ai-status' },
  { id: 'primitives-statustiles--drawn', slug: 'status-tiles' },
  { id: 'data-display-sparkline--default', slug: 'sparkline' },
  { id: 'motion-numberticker--count-in', slug: 'number-ticker' },
  { id: 'primitives-progress--default', slug: 'progress' },
] as const;
export type HiveSlug = typeof hiveParts[number]['slug'];
export type PartSlug = 'keep-reject' | 'review-dock' | 'drop-zone' | 'ai-callout' | HiveSlug;
export interface Part {
  slug: PartSlug;
  source: PartSource;
  title: string;
  description: string;
  craft: string;
  shipped: `${number}-${number}-${number}`;
  changed: `${number}-${number}-${number}`;
  accessibility: string;
  caseStudy?: string;
}
export const parts: readonly Part[] = [
  {
    slug: 'keep-reject', source: 'Ghosted', title: 'Keep or reject',
    description: 'Keep an AI edit, or break its highlight into falling pieces.',
    craft: 'The highlight moves; the text stays put. Both versions share a grid cell so rejecting a shorter line never shifts the page.',
    shipped: '2026-11-13', changed: '2026-11-20',
    accessibility: 'Keep and Reject work by keyboard. Reduced motion swaps the text immediately, without particles.',
    caseStudy: '/projects/ghosted',
  },
  {
    slug: 'review-dock', source: 'Ghosted', title: 'Review dock',
    description: 'Review a proposal in one place, a section at a time.',
    craft: 'Details open above the main row so the decision stays in place. Each section has its own Decline and Undo.',
    shipped: '2026-10-28', changed: '2026-10-28',
    accessibility: 'Focus a highlighted line to read its detail. Changes are announced politely; every decision can be undone.',
    caseStudy: '/projects/ghosted',
  },
  {
    slug: 'drop-zone', source: 'Ghosted', title: 'Drop zone',
    description: 'A paper stack opens for a file, by drag or by keyboard.',
    craft: 'The whole target is a button, including on touch screens. A drag counter keeps the paper fan steady as the pointer crosses its children.',
    shipped: '2026-11-07', changed: '2026-11-09',
    accessibility: 'Enter or Space opens the file picker. Nothing uploads here; reduced motion keeps the stack still.',
    caseStudy: '/projects/ghosted',
  },
  {
    slug: 'ai-callout', source: 'Ghosted', title: 'AI callout',
    description: 'Yellow and the ghost mark mean there is an AI action to take.',
    craft: 'The callout pins its text and button colours to the yellow surface in both themes. A matching chip marks the version the AI wrote.',
    shipped: '2026-10-21', changed: '2026-10-27',
    accessibility: 'The button works by keyboard. Text and controls keep their contrast in both themes; no motion is needed.',
    caseStudy: '/projects/ghosted',
  },
  {
    slug: 'proposal-card', source: 'Hive', title: 'Proposal card',
    description: 'Read the evidence behind a suggested task before deciding.',
    craft: 'One small state model runs Keep, Reject and Undo, and focus stays on the card while its buttons change.',
    shipped: '2026-10-31', changed: '2026-12-03',
    accessibility: 'Keep and Reject work by keyboard; the destination is a live status message.',
  },
  {
    slug: 'change-summary', source: 'Hive', title: 'Change summary',
    description: 'See what shipped, started and changed since your last visit.',
    craft: 'A definition list pairs each metric with its change; narrow containers stack the rows.',
    shipped: '2026-11-25', changed: '2026-12-03',
    accessibility: 'Changes are written in words; the decorative trend marks are hidden from screen readers.',
  },
  {
    slug: 'clarify-prompt', source: 'Hive', title: 'Clarify prompt',
    description: 'Answer a short question before the work begins.',
    craft: 'Your draft and answer live in one small state model; the choices are plain form inputs.',
    shipped: '2026-11-01', changed: '2026-12-03',
    accessibility: 'Choices have labels and number shortcuts; focus follows the question and the answer record.',
  },
  {
    slug: 'ai-status', source: 'Hive', title: 'AI status',
    description: 'See when AI is thinking, writing or waiting for help.',
    craft: 'One table decides the message, the colour and the action for each status.',
    shipped: '2026-11-01', changed: '2026-12-03',
    accessibility: 'The message uses a live status region; reduced motion keeps the status dot still.',
  },
  {
    slug: 'status-tiles', source: 'Hive', title: 'Status tiles',
    description: 'Read shipped work, work in flight, agents and usage together.',
    craft: 'A server-rendered HTML function draws counts, marks and meters from one data object.',
    shipped: '2026-12-03', changed: '2026-12-03',
    accessibility: 'Labels and counts carry the meaning of the decorative marks.',
  },
  {
    slug: 'sparkline', source: 'Hive', title: 'Sparkline',
    description: 'Read the shape of activity over fourteen days.',
    craft: 'An SVG polyline fits one point per count, with a mark on the last value.',
    shipped: '2026-11-25', changed: '2026-12-03',
    accessibility: 'The chart has an image role and a spoken summary; it needs no motion.',
  },
  {
    slug: 'number-ticker', source: 'Hive', title: 'Number ticker',
    description: 'Watch a count settle into its current value.',
    craft: 'Digit columns roll independently while number formatting keeps separators in place.',
    shipped: '2026-11-25', changed: '2026-12-03',
    accessibility: 'A polite live region reads the final value; reduced motion shows it without rolling.',
  },
  {
    slug: 'progress', source: 'Hive', title: 'Progress',
    description: 'See how much of the work has shipped.',
    craft: 'Built on an accessible progress bar; the fill and its shine follow the value.',
    shipped: '2026-11-25', changed: '2026-12-03',
    accessibility: 'The bar has a label, current value and value text; reduced motion removes the fill animation.',
  },
];
// An unused painted place: mossy shade suits a quiet bench for trying small things.
export const partsPlace = { place: 'moss-falls', hour: 'morning' } as const;
export const homePartsIntro = 'Small pieces from Ghosted and my agent workspace, on made-up data.';
export const partsIntro = 'Small pieces from the apps I design and build. Try them here, on made-up data.';

export const partGroups = [
  { source: 'Ghosted', description: 'A resume workspace for reviewing AI edits and making them your own.' },
  { source: 'Hive', description: 'The workspace where my agents and I track work.' },
] as const;
