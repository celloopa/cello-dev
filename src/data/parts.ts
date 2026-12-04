export type PartSource = 'Ghosted' | 'Hive';
export type PartSlug = 'keep-reject' | 'review-dock' | 'drop-zone' | 'ai-callout';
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
];
// An unused painted place: mossy shade suits a quiet bench for trying small things.
export const partsPlace = { place: 'moss-falls', hour: 'morning' } as const;
export const homePartsIntro = 'Small pieces from Ghosted you can try, on made-up data.';
export const partsIntro = 'Small pieces from the apps I design and build. Try them here, on made-up data.';
