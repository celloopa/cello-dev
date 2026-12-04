# CDEV-139 step 1: Ghosted parts

Built on cdev-139-parts at a45b2eb9026d9b2930166f03a36e0a275b1a8bf5. All changes are uncommitted. No push, deploy, ticket comment, remote write or other-repo edit. Ghosted source snapshot: 0888dc0081e67b514adb6b004970f370023d761f.

## Result and review limits

Four live, SSR-backed Svelte specimens; /parts; four individual links; a three-piece home strip. Home's strip is inside Work, on its Ramona/midday place. No extra painting or ChapterRail stop: it is a short continuation of Work and the five-stop phone rail already fills its allotted width. /parts and its detail pages use the previously unused Moss Falls at morning. Six registered delivery images and a manifest were derived from the existing art, each under 200,000 bytes.

The exact React Astro experiment, side-by-side browser fidelity, painted browser check, cut-off text check and independent visual evaluation remain unverified because of sandbox limits. Per-part posters remain a lead TODO. This is a built result for review, not a visual approval or a ship claim.

## Experiment, before the other specimens

- Svelte: an actual client:visible Astro route with the ported burst. Its emitted component chunk was 5,176 gzip bytes. The shared Svelte runtime grew by 498 bytes relative to a clean HEAD build, giving 5,674 added module bytes. Experimental home total would be 153,937; actual experimental Parts-layout route was 142,661.
- React: copied the 81-line HeroProof, its Button and motion module into the task cache, redirecting four imports to copied/local source. A production Vite build used Ghosted's installed React 19 + React DOM, read-only. The hydration entry and runtime measured 72,736 gzip bytes. Projected module totals: home at least 220,999; a Parts-layout page at least 209,723. These are runtime lower bounds, **not a measured @astrojs/react island**.
- Why incomplete: pnpm add first encountered the unwritable default store; a cache-store lockfile-only attempt then failed registry DNS with EAI_AGAIN. @astrojs/react was not installed. package.json, pnpm-lock.yaml and astro.config.mjs are unchanged; there are no unused React dependencies or experimental routes in the final site.
- Recommendation: Svelte. Even the React runtime lower bound exceeds the 15 KB home threshold by a wide margin. The animation engine can be copied directly in either framework.

| Fidelity point | React copy | Svelte port |
|---|---|---|
| Keep swell | Same shared shatter code: 520 ms, house cubic-bezier(.16,1,.3,1) | Same |
| Sparks | max(6, round(width/28)), 480–720 ms, same random ranges | Same |
| Reject | max(3, round(width/46)), 520–680 ms, 10 ms line / 6 ms shard stagger | Same |
| Fall | First 60 ms linear; then cubic-bezier(.35,.1,.7,.6), same jagged clip shapes and tip/fall ranges | Same |
| Text | Before/after share a grid cell | Same |
| Reduced motion | Standalone wrapper would need to pass quiet or guard shatter | Explicit guard; changing preference cancels effects |
| Actual pictures / visual parity | NOT RUN | NOT RUN |

Source shatter's animated blur was removed for the transform/opacity-only brief. Burst radii/shadows use existing scoped tokens. Random shards are intentionally random, so a visual comparison must seed Math.random in both. Typography and outer spacing use portfolio roles, not Ghosted's DM Sans; the source's tiny container-scaled proof text and automatic line entrances were deliberately omitted to keep the resume readable and stationary. The source yellow, paper, blue actions, theme colours, shard geometry and timing are preserved. A rendered comparison is still needed; matching code is not proof of identical pixels.

Drift cost: React keeps the 81-line JSX source plus import rewrites and standalone lifecycle guards. Svelte requires keeping the 61-line Burst.svelte translation in step with those 81 lines. Both need source stylesheet and fixture updates. The 77-line shared shatter, 26-line motion constants and 293-line synthetic fixture are direct source snapshots (396 lines total); shatter has the documented blur/token adaptations. All four Svelte files total 195 lines of manually maintained interaction code. The scoped token dictionary is a snapshot of existing Ghosted tokens, not a new portfolio palette. No automated upstream syncing is installed.

Experiment artifacts: `/home/kitsune/.cache/cdev-115/c139/experiment/` contains the React source, Vite build script, bundle and build logs, plus Svelte build/measurement logs. The initial experiment route was removed after choosing Svelte. Clean original source was built in `/home/kitsune/.cache/cdev-115/c139/baseline/` solely to make the final byte comparison honest. The first baseline-root build hit EXDEV; running Astro from that cache directory succeeded.

## Final bytes

Gzip level 6. Module totals count every local static and literal dynamic import, component-url and renderer-url; each shared chunk counts once. This is a conservative total after scrolling to all specimens. client:visible delays hydration; it does not make those bytes disappear.

| Route | Baseline modules | Final modules | Added modules | Inline JS gzip | Added inline |
|---|---:|---:|---:|---:|---:|
| / | 148263 | 157281 | 9018 | 5010 | 263 |
| /parts/ | 136987 | 146778 | 9791 | 3464 | 263 |

Home is compared with clean HEAD home. Since /parts is new, its comparison uses /studio's identical SceneLayout/Svelte-menu baseline, without specimens. Inline JS is gzip-compressed separately for visibility only; it travels inside HTML and is already included in the page budget. Do not add that standalone inline estimate to the budget a second time.

Commands: `node scripts/parts-weight.mjs` and `node scripts/parts-weight.mjs /home/kitsune/.cache/cdev-115/c139/baseline/dist / /studio/`. Full graphs: `/home/kitsune/.cache/cdev-115/c139/parts-weight.json` and `/home/kitsune/.cache/cdev-115/c139/baseline-weight.json`.

| Route | Phone bytes (390) | Desktop bytes (1440) |
|---|---:|---:|
| / | 835040 | 970842 |
| /parts/ai-callout/ | 506300 | 665752 |
| /parts/drop-zone/ | 506919 | 666371 |
| /parts/ | 517555 | 677007 |
| /parts/keep-reject/ | 511232 | 670684 |
| /parts/review-dock/ | 509986 | 669438 |

pnpm build passed the token guard, Astro check and all 25 page budgets. Every delivered image is capped at 200,000 bytes. Moss Falls' largest new image is 187,384 bytes. The budget script previously missed island component/renderer attributes; it now charges them and their imports, with a regression test for both inclusion and deduplication.

## Source dates

These are first-add and last-change dates of the primary component file, not a claim about its dependencies, product release date or deployment date. The shared shatter/motion files have later changes, most recently 2026-11-22; the label follows the explicitly named component file.

| Part | File under web/src/ | First added | Last changed |
|---|---|---|---|
| Keep or reject | landing/HeroProof.tsx | 2026-11-13 | 2026-11-20 |
| Review dock | ui/ReviewDock.tsx | 2026-10-28 | 2026-10-28 |
| Drop zone | ui/DropZone.tsx | 2026-11-07 | 2026-11-09 |
| AI callout | ui/Callout.tsx | 2026-10-21 | 2026-10-27 |

For each file in the table, the exact first-date command used was:

```sh
git -C /home/kitsune/projects/ghosted-app log --format=%as --diff-filter=A -- web/src/<file> | tail -1
git -C /home/kitsune/projects/ghosted-app log -1 --format=%as -- web/src/<file>
```

The second command supplied each last-change date. Dates were also cross-checked programmatically against the same git log output.

## Behaviour and accessibility

- Every specimen is server-rendered with a labelled pending/still state. No-JS hides action-only rows and adds the explicit still-demo note. No specimen is an empty hydration placeholder.
- Keep/Reject swaps visibility between equal grid cells and returns focus to the persistent primary button. Replay removes outstanding effects and restores the proposal. No automatic entrance or loop runs.
- Review Dock opens its extra content above a stationary main row, including hover/focus detail, per-section Decline/Undo and a polite announcement. Its overlay scrolls when necessary; it never moves the document underneath.
- DropZone preserves nested drag depth, keyboard file selection, touch labels and miss-drop prevention. It checks metadata through the copied accepts function, never reads bytes, retains a file, creates a URL, uploads, stores or logs a filename. Valid selection plays a one-shot fan and confirms that the file stayed local; invalid metadata gets a format message.
- Callout pins the existing source AI colours in both themes. Its mock action changes a polite status and makes no AI request.
- Reduced motion skips particles and the selection fan, prevents drag spread and disables transitions. Changing that preference while effects run cancels them. Reset clears animation objects. All new animated properties are transform and opacity; layout is measured only when the visitor decides, never in an animation frame.
- Replay/Reset use data-cta=part-replay. Permalinks use part-open. Sources are home-parts or parts-page. No analytics script was added.

Token contrast (calculated, not browser computed):

| Pair | Light | Dark |
|---|---:|---:|
| Body / canvas | 15.92 | 15.55 |
| Muted / canvas | 4.93 | 6.52 |
| Button text / action | 6.89 | 6.44 |
| AI text / yellow | 13.80 | 13.80 |
| AI button text / action | 6.89 | 6.89 |
| AI focus / yellow | 5.52 | 5.52 |
| Secondary button edge / surface | 5.33 | 5.97 |
| Resume focus / white paper | 6.89 | 6.89 |

Secondary edges use source text-muted for a 3:1 boundary; resume focus uses source paper-accent because the paper stays white in dark mode. The remaining source token values are unchanged. Portfolio tokens and global theme storage were not edited.

## Verification and remaining proof

- PASS: pnpm build, 25 routes, zero Astro errors/warnings (six existing informational hints), token/Figma-sync guard, 1,000,000/page and 200,000/image limits.
- PASS: node --test scripts/*.test.mjs. The sandbox's isolated runner summarizes test files; the explicit node --test --test-isolation=none scripts/*.test.mjs run exposes all 12 tests: 12 passed, zero failed. This includes the new island-budget and two-theme contrast tests.
- PASS: git diff --check and syntax validation of the painted check.
- PASS: static-check.log confirms nonempty SSR, still labels, canonical/OG metadata and analytics sources on all five Parts routes, plus home order/source attributes. This does not replace browser proof.
- BLOCKED: node scripts/painted-place-check.mjs fails at server listen, before browser launch: listen EPERM: operation not permitted 127.0.0.1. No port workaround was attempted. The script now covers the home strip plus /parts and all four detail routes at 390/1440, normal/reduced/no-JS and light/dark; it checks surfaces, still labels, hydration and keyboard decisions.
- BLOCKED: the cut-off detector cannot create WebKit IPC sockets (Operation not permitted). No rendered 200% text or visual-contrast claim is made. The optimistic detector needs the same local server/browser and was not run. These demos have no server mutation or refusal path.
- NOT RUN: actual side-by-side motion pictures, independent 28-item rubric score, squint test, touch-engine behaviour and no-JS/reduced-motion screenshots.
- TODO for the lead: run the browser checks unsandboxed, capture/review per-part posters at 1200×630 and ≤200 KB, set each detail page's image prop, and evaluate the pictures. Detail pages currently inherit the existing site-wide og:image, with a clear TODO in the route. No fake specimen screenshot was made.

Logs are under `/home/kitsune/.cache/cdev-115/c139`: build.log, tests.log, tests-expanded.log, painted-check.log, clipped-check.log and persona-run.md. No client/server port or screenshot was available here.

## Design pass record

Direction is reuse, recorded on CDEV-139: Ghosted's selected parts inside the CDEV-136 painted panels. Main references were the four named Ghosted components, app.css/landing.css and their catalog, plus the existing Studio and Work panels. No new look was opened. The shelf context/search commands failed because this worker has no shelf key; no references were falsely saved or cited. Machine registry is not shared with the worker; the user's explicitly named Linux worktree governs this build.

Checklist answers (13 items, documented for review; not a visual pass):

1. Subject: small working Ghosted interactions. Audience: a design-engineer hiring manager. Job: let the visitor try and open a single part.
2. Existing systems: portfolio SceneLayout, PaintedPlace, container, type/spacing roles; locally scoped existing Ghosted colour and motion tokens.
3. Palette: portfolio neutral/green outside; source white/ink, blue actions and yellow AI inside. Calculated pairs above; computed verification blocked.
4. Type: existing portfolio mono/title roles; source named sizes inside the specimen, readable fixed text instead of tiny cqw text. Page labels retain normal portfolio body sizing.
5. Layout: object above label; two-column Parts grid, three-column home strip, one column at phone widths, large detail plus full label. The specimen's decision is the focal action.
6. Content: only copied invented fixtures; one-line labels, craft notes at two sentences maximum, accessibility detail on the individual page.
7. Data surfaces: local synchronous fixtures only. There is no request/loading/error surface; the drop target has initial, accepted and invalid-format states.
8. Controls: default/hover/focus/active/disabled; proposal/kept/rejected, section decline/undo, drag/selected/reset, callout ready/reset. Browser state coverage awaits the lead.
9. Long text: both resume versions occupy the same grid cell; no line clamp or ellipsis. The longest actual fixture lines remain fully present. 200% rendering awaits the detector.
10. Marks: three drawn paper sheets mean files beside drop/choose words; the copied ghost mark is beside the AI action; the AI chip has a text label. No stock or decorative icon added.
11. Actions: pure local state changes are immediate and reversible via Replay/Reset/Undo. No external write or destructive action exists.
12. Recorded exceptions to generic-layout tells: panels are requested specimen stages over paintings; source yellow/blue and source rounded shapes are the chosen Ghosted reference. Home deliberately uses the requested three live parts, with content-driven heights.
13. After build: values audit passes. Pictures, cut-off detector, squint test and the independent 28-item score are NOT RUN, not passes.

## Every new visitor-visible string (pending Cello's approval)

This includes copied fixture text, hidden accessible words and dynamic messages. Existing shared header/footer/site strings are unchanged. No words here are claimed approved.

### Page, shared controls and accessibility labels

- `Parts`
- `Small pieces from the apps I design and build. Try them here, on made-up data.`
- `Ghosted`
- `All parts`
- `More parts`
- `Open part`
- `Shipped`
- `Changed`
- `Read the Ghosted case study`
- `Still demo. Enable JavaScript to try it.`
- `Interactive resume demo`
- `Example resume for Rowan Ellis`
- `Proposed resume changes`
- `Review proposal`
- `Keep`
- `Reject`
- `Replay`
- `Reset`
- `Decline`
- `Undo`
- `By section (2)`
- `For`
- `Fernwood Commerce`
- `AI proposal`
- `3 changes`
- `Changes kept.`
- `Original restored.`
- `Try Keep or Reject. This is a demo.`

Accessible permalink labels: `Open part: Keep or reject`, `Open part: Review dock`, `Open part: Drop zone`, `Open part: AI callout`. The four titles also label More parts links. Dates are exactly those in the provenance table.

### Keep or reject

- `Keep or reject`
- `Keep an AI edit, or break its highlight into falling pieces.`
- `The highlight moves; the text stays put. Both versions share a grid cell so rejecting a shorter line never shifts the page.`
- `Keep and Reject work by keyboard. Reduced motion swaps the text immediately, without particles.`

Meta title: `Keep or reject · Parts`. Description repeats the one-line description above. Dates are in the provenance table.

### Review dock

- `Review dock`
- `Review a proposal in one place, a section at a time.`
- `Details open above the main row so the decision stays in place. Each section has its own Decline and Undo.`
- `Focus a highlighted line to read its detail. Changes are announced politely; every decision can be undone.`

Meta title: `Review dock · Parts`. Description repeats the one-line description above. Dates are in the provenance table.

### Drop zone

- `Drop zone`
- `A paper stack opens for a file, by drag or by keyboard.`
- `The whole target is a button, including on touch screens. A drag counter keeps the paper fan steady as the pointer crosses its children.`
- `Enter or Space opens the file picker. Nothing uploads here; reduced motion keeps the stack still.`

Meta title: `Drop zone · Parts`. Description repeats the one-line description above. Dates are in the provenance table.

### AI callout

- `AI callout`
- `Yellow and the ghost mark mean there is an AI action to take.`
- `The callout pins its text and button colours to the yellow surface in both themes. A matching chip marks the version the AI wrote.`
- `The button works by keyboard. Text and controls keep their contrast in both themes; no motion is needed.`

Meta title: `AI callout · Parts`. Description repeats the one-line description above. Dates are in the provenance table.

### Copied, invented resume text (both versions)

- `Rowan Ellis`
- `Oakland, CA · rowan@example.com · rowan.example.com`
- `Summary`
- `Design engineer who takes products from rough idea to shipped interface.`
- `Design engineer who owns design systems from Figma variables to shipped React components.`
- `Experience`
- `Senior Design Engineer · Larkspur Labs · 2022–now`
- `Lead the Meadow design system: 60+ React components, tokens and docs for 5 teams.`
- `Lead the Meadow design system: 60+ React components, design tokens and Storybook docs for 5 teams.`
- `Cut new-feature UI build time by about 40% by pairing Figma and code components.`
- `Raised the app to WCAG 2.2 AA across 80 screens.`
- `Led accessibility to WCAG 2.2 AA: keyboard paths, focus and screen-reader labels across 80 screens.`

### Review dock

- `Larkspur Labs`
- `Proposal: 3 changes`
- `1 change`
- `2 changes`
- `1 change, declined`
- `2 changes, declined`
- `Summary: changes declined.`
- `Summary: changes restored.`
- `Larkspur Labs: changes declined.`
- `Larkspur Labs: changes restored.`

Summary, Keep, Reset, Decline, Undo, By section (2), Changes kept. and the before/after lines are listed above; they are reused here.

### Drop zone

- `Drop your resume here`
- `or choose a file`
- `Choose your resume`
- `PDF, DOCX or TXT. Demo only.`
- `Demo only. Nothing uploads.`
- `The file stayed on your device. Nothing uploaded.`
- `Try a PDF, DOCX or TXT file. Nothing uploaded.`

### AI callout

- `AI version`
- `Tailor my resume`
- `For Fernwood Commerce, from your Design Engineer resume.`
- `Demo only. No AI request is made.`
- `Demo ready. No AI request was made.`

## Files

- `docs/builds/CDEV-139-parts.md`

- `scripts/page-budget.mjs`
- `scripts/page-budget.test.mjs`
- `scripts/painted-place-check.mjs`
- `scripts/painted-place-derivatives.mjs`
- `src/pages/index.astro`
- `public/scenes/moss-falls/painted-mid-desktop.webp`
- `public/scenes/moss-falls/painted-mid-phone.webp`
- `public/scenes/moss-falls/painted-near-desktop.webp`
- `public/scenes/moss-falls/painted-near-phone.webp`
- `public/scenes/moss-falls/painted-sky-desktop.webp`
- `public/scenes/moss-falls/painted-sky-phone.webp`
- `public/scenes/moss-falls/painted.json`
- `scripts/parts-contrast.test.mjs`
- `scripts/parts-weight.mjs`
- `src/components/parts/Burst.svelte`
- `src/components/parts/Callout.svelte`
- `src/components/parts/Dock.svelte`
- `src/components/parts/Drop.svelte`
- `src/components/parts/PartCard.astro`
- `src/components/parts/Specimen.astro`
- `src/components/parts/Stage.astro`
- `src/data/ghosted-tokens.json`
- `src/data/parts.ts`
- `src/lib/parts/accepts.ts`
- `src/lib/parts/demo.ts`
- `src/lib/parts/motion.ts`
- `src/lib/parts/shatter.ts`
- `src/pages/parts/[slug].astro`
- `src/pages/parts/index.astro`
- `src/styles/parts.css`

The six new Moss Falls images and manifest are included above. No hero section, hiker asset, src/lib/scene file, other worktree or source repository was edited.
