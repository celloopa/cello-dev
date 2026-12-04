# CDEV-139 step 1: Ghosted parts

## Round 4: current result

Built on the uncommitted rounds 2–3 in this worktree, branch `cdev-139-parts`, base `c51ca91`. Those changes remain intact. This section supersedes round 3's reel sources, still artwork and detail-column sizing. No commit, push, deploy, post, external write or other-repo edit.

### Direction, references and checklist

Direction: reuse the chosen Ghosted specimens and painted portfolio. Read the operating method, CDEV-139, design-pass, the anti-slop checklist, prior rounds, hero/media loader and Parts components before editing. The reference set was the existing Ghosted `DropZone.tsx` and `ReviewDock.tsx` (read-only), their local Svelte ports, the original proposal recording and tour, VegAvengers' two suggested recordings, and Asheville's existing recordings. ffprobe checked dimensions/durations; decoded frames/contact sheets were inspected before choosing crops. Compared the proposal notice and full tour with a tight walkthrough crop; compared the festival list with the cattle hero; compared portal categories/brand cards with the moving product artwork. `shelf context --topic design` and `shelf search` again returned **no key**; shelf citations are unavailable. This is a revision inside the approved direction, with no new concept or palette.

Pre-build checklist: the subject is Cello's working craft, the audience a hiring manager, and the job is to see and try one useful detail. The live keep/reject remains the strip's primary action. The existing portfolio type/spacing roles, solid panels and locally scoped Ghosted tokens supply all foundations. Only static thumbnail markup, crop assets, grid alignment and bezel padding change; no new loading/error states, marks, async requests, interactions or motion were introduced. All thumbnail words come from existing specimens. No truncation, fixed text height or hidden long description was added. The existing mono face and specimen indigo are deliberate fidelity choices. Rendered squint, 200% text, keyboard and full rubric checks remain the lead's browser work, explicitly not a worker pass.

### What changed

- **Reel fills the picture:** every crop is exactly 16:10, then Lanczos-scaled to 720×450. No padding, generated matte, letterbox or frozen-frame conversion. The actual Ghosted walkthrough panel fills the frame; its white surface belongs to the source UI. Asheville is moving product artwork. VegAvengers uses the cattle hero, including its large changing headlines, instead of the soft CMS recording. The video/image fit is `cover`. Phone bezel padding uses the existing 4 px token, raising content width from 282 to **290 CSS px** without changing the sign, hiker or copy. Desktop remains approximately 359.3 px. One-video loading, pause, reduced motion, poster-first loading and no-JS behavior are retained.
- **Full still faces:** the dock has Opening and Why Fernwood rows, each with `Changes kept.`, plus its status bar and plain muted `Keep`. Both rows grow together to fill the slot, using the source 14 px small role on desktop and 12 px caption role on phones. The drop face reuses the original five-line sheets, fan arrangement, title and choose words. These are static Astro HTML/CSS, with no island or new home JS. At phone tile widths the dock uses compact `Keep` states with the complete overall `Changes kept.` bar; the fan sits beside the source's compact text treatment. The source's optional format hint stays in the live specimen. At desktop both faces stretch across the picture track, within the existing 8 px stage inset; for a 312×240 slot this is about **88% coverage**, above 70% (CSS math, not a rendered measurement). Round 3's four shared caption tracks remain.
- **Detail columns and text edges:** at 900 px and up, every detail page stretches the specimen and label to the same grid-row height and vertically centres the specimen contents, including its hint/reset. The former empty band now belongs to the solid specimen panel. The `/parts` heading uses the caption's 24 px horizontal inset: predicted x=96 at 1440. More parts uses the tile's 12 px inset: predicted x=84. On phones its inset follows the tile's 8 px inset. These are token/layout calculations, awaiting browser measurement.

### Reel provenance and reproduction

Paths below are relative to `public/images/`. Crops use **width:height:x:y in source pixels**, before any scaling. Every output is silent 720×450; videos run at 20 fps. Posters use the same source in-point and crop as their video.

| Reel | Original source and ffprobe dimensions | In-point / length | Crop | Scale factor | MP4 bytes | WebM bytes | WebP bytes |
|---|---|---|---|---:|---:|---:|---:|
| Ghosted | `projects/ghosted/tour/ghosted-tour.mp4`, 1920×1080 | 6.0 s / 4.8 s | `480:300:532:188` | 1.5× | 33197 | 35190 | 19852 |
| Asheville | `projects/asheville/drop-story.mp4`, 720×1280 | 0 s / 4.6 s | `640:400:40:450` | 1.125× | 152160 | 155194 | 36750 |
| VegAvengers | `projects/vegHero.mp4`, 1440×810 | 4.0 s / 4.8 s | `960:600:240:96` | 0.75× | 57308 | 42111 | 12642 |

The suggested Ghosted proposal source is 1280×800, 6.042 s; the tour is 70.45 s. `vegHero.mp4` is 11.9 s and `vegfests.mp4` is 1440×810, 14 s. The proposal's small résumé/notice text and the festival list lose the phone size test at the permitted upscale limit, so neither was used. All final crops stay at or below **1.5× upscale**. The Asheville crop contains the moving flower artwork, without product copy or the small logo. VegAvengers excludes the small top logo and bottom navigation throughout the cut.

Encode filter: `crop=W:H:X:Y,scale=720:450:flags=lanczos,fps=20`; `-ss IN -t LENGTH -an -pix_fmt yuv420p`. MP4 uses libx264, preset slow, faststart, CRF **24 / 37 / 26** respectively. WebM uses libvpx-vp9, `-b:v 0 -row-mt 1`, CRF **32 / 54 / 34**. Posters use libwebp quality 76 and one frame. Exact reproduction script: task cache `r4/encode.py`; chosen metadata: `r4/media-proof.json`; independent final ffprobe/decode proof: `parts4-media-proof.json`. The final MP4s were decoded at one-second intervals and inspected at **290 px wide**, including the VegAvengers headline transition at 0.2-second intervals. Cache: `r4/*-final-sheet.png`, `r4/veg-transition.png`. These are media samples, not browser screenshots.

**Rendered main-text estimates use raster font estimates × CSS math, not browser measurements.** At a 16 px root the phone content width is `390 − 32 hero gutter − 48 sign padding − 6 sign border − 8 bezel padding − 6 bezel border = 290`. Desktop is `(960 − 64 padding − 6 border − 32 gap) / 2.25 − 16 bezel padding − 6 border ≈ 359.3`. Encoded width cancels: `source font × CSS video width / crop width`.

| Main text in the cut | Estimated source font | At 1440 | At 390 |
|---|---:|---:|---:|
| Ghosted walkthrough body, link and buttons | ~20 px | ~15.0 px | ~12.1 px |
| Ghosted walkthrough heading | ~22 px | ~16.5 px | ~13.3 px |
| Asheville artwork | No text | N/A | N/A |
| VegAvengers hero headlines | ~64 px | ~24.0 px | ~19.3 px |

Ghosted's small secondary step counter is not the main text. Its body and actions are the size target. The cut is an actual recorded walkthrough panel with a quiet interval; no video loop or motion was fabricated inside it.

### Round 4 copy ledger

**No authored visitor copy changed.** Caption titles, descriptions, links, heading labels and live-demo wording are unchanged. The stills newly reuse these already-approved specimen strings: `Opening`, `Why Fernwood`, `Changes kept.`, `Keep`, `Drop your resume here`, `or choose a file`, `Choose your resume`. The compact text is the source touch label; the full text remains on pointer devices. No new strings need approval.

For completeness, newly exposed pixels in the existing recordings carry their existing source copy, without rewriting:

- Ghosted: `I'll show you around`; `1 of 5`; `Your resume and jobs stay exactly as they are: I'll only point things out. This is your base resume, the full record. Every job gets a one-page version cut from it, and when something needs fixing, you click that line.`; `Watch the one-minute tour`; `Dismiss`; `Next`.
- VegAvengers: `Live Longer`; `Protect the Planet`.
- Asheville: no text in this crop.

### Verification and handoff

- PASS: final `pnpm build`, Node **24.22.1**. Token/Figma guard, Astro check (0 errors, 0 warnings, six pre-existing hints), build, image ceilings and **25/25 page budgets**. Log: `parts4-build.log`. Home static transfer estimate **869092 phone / 971362 desktop bytes**; `/parts/` **519292 / 678744**. The dynamic first Ghosted poster plus the larger format adds 55042 bytes: **924134 phone bytes**, still below the 1 MB phone first-load budget. Later clips are sequential downloads after the current clip ends; this is not a claim that a complete reel cycle plus all page assets transfers under 1 MB. These are estimates, not a network trace.
- PASS: `node --test --test-isolation=none scripts/*.test.mjs`: **18/18**; ordinary `node --test scripts/*.test.mjs`: **4/4 files**. Logs: `parts4-tests-expanded.log`, `parts4-tests.log`. Tightened the existing reel cap assertion from 400000 to **<200000 bytes**; no old assertion was weakened.
- PASS: final media **9/9** below 200000 bytes and 720×450, **6/6** videos 4–6 seconds and fully decodable with no audio. Static HTML confirms one live home stage/two stills and the new static rows/fan/words. `node --check scripts/painted-place-check.mjs` and `git diff --check` pass.
- PRESERVED: all round 3 alignment assertions (caption/title tracks, home description/link tracks, More parts titles). ADDED: >=70% dock/drop face coverage at 1440, heading-to-caption text edges, equal detail-column height, and a 290 px phone media-content width. These browser assertions are **NOT RUN** here.
- BLOCKED: painted check stops at **server listen**, `listen EPERM: operation not permitted 127.0.0.1` (`parts4-painted.log`). No port retry, alternate route or browser workaround. New rendered alignment, coverage, text sizes, phone strip height, light/dark screenshots, keyboard and 200% cut-off checks remain **NOT RUN**. The lead's round 3 painted **171/171** result is prior evidence, not claimed as a round 4 pass. The independent evaluator and lead own those rendered checks.

## Round 3: prior result

Built on round 2's uncommitted changes in `/home/kitsune/projects/cello-dev-cdev139-parts`, branch `cdev-139-parts`, base `c51ca91`. No commit, push, deploy, post, other-repo edit or machine setting change. Round 2 below is the prior result; this section supersedes its layout, reel and budget proof.

Direction: reuse the chosen Ghosted specimens and existing painted site. Read the operating method, ticket CDEV-139, design-pass and `ui-anti-slop.md` before editing. References were the evaluator's round 2 screenshots, the original three recordings, and the existing Ghosted specimen code described below. Three crop alternatives per source were extracted in the task cache before choosing. `shelf context --topic design` and `shelf search` still return `no key`; no shelf save/citation is claimed. The explicit four-fix brief keeps this a revision within the chosen direction.

### What changed

- **Even slots:** at desktop, `/parts` uses two shared grid tracks per pair: specimen then caption. Home shares four tracks across all three slots: picture, title, description, Open part. Each still's picture area stretches to the live specimen's top area and centers its artwork there; captions no longer stretch an empty band below a short description. More parts shares the same four-track arrangement. CSS subgrid lets the tallest content set each track; no fixed text heights, clamps, hidden copy or layout reads were added. The phone arrangements are retained.
- **Proposal words:** the proposal chip and count have an actual 8 px CSS gap plus an explicit text space. Both home and full specimens show the existing `AI proposal` chip. Home says `1 change shown`, because it presents one summary edit; full specimens retain the derived `3 changes`. The compact status stacks its chip and count beside the 44 px controls, keeping the phone decision row compact. The still dock's `Keep` is plain muted text, with its button background, padding, radius and opacity removed.
- **Forest seam:** only Parts routes use a stationary painted window with a mask fading its last **192 px** (`2 × --space-96`) into the existing canvas. The fade replaces the hard viewport-height edge in normal, reduced-motion and no-JS modes. The existing moss-falls desktop/phone layers and hour grade are reused; no background assets were added.
- **Reel:** two tighter moving cuts and one explicit still fallback, detailed below. The hero's frame, copy, hiker, single-video loading policy, pause control, reduced-motion and no-JS behavior are unchanged from round 2.

The known Work `All case studies →` link appearing under navigation during scroll remains **out of scope and unchanged**.

### Reel proof and reproduction

All nine outputs retain their public filenames. Videos are silent, **720×450, 20 fps, 4.8 seconds**; posters are 720×450 WebP. Every file is below 200,000 bytes. `parts3-media-proof.json` in the task cache records ffprobe dimensions, durations and byte counts. The final MP4s were also sampled at one-second intervals at 282 px wide: `r3/*-final-sheet.png`. These are decoded-media contact sheets, not browser screenshots.

| Public basename under images/reel | MP4 bytes | WebM bytes | Poster WebP bytes |
|---|---:|---:|---:|
| ghosted | 13913 | 13455 | 6150 |
| asheville | 26253 | 22591 | 8468 |
| vegavengers | 15666 | 10501 | 3566 |

- **Ghosted — permitted still fallback.** The original `projects/ghosted/v4/proposal-keep.mp4` cannot fit its résumé lines or whole confirmation notice into a continuous 4–6 s readable crop at both widths. The complete notice's content needs about 378 source pixels across, with approximately 12 px body type; scaling the whole notice cannot reach the requested body minimum. Use source **4.0 s**, crop **`378:74:544:622`**, scale to 720 px wide and center vertically on a white matte. This preserves the full confirmation text, ghost and close mark, without the unrelated résumé fragments or a mid-word notice edge. Hold that frame for 4.8 s in both video formats; the poster is identical. **Its body still falls below the target**, as quantified below; it is the explicit still exception, not a claimed readable moving crop.
- **Asheville:** original `projects/ad-assets/ad-portal.mp4`, **4.1–8.9 s**, crop **`288:180:416:192`**. Signage and Store Images, with complete tags; the focus outline changes within the crop. The search popup is absent throughout this interval. No tags or other words cross the crop edges. Poster at 4.1 s.
- **VegAvengers:** original `projects/cms/cms-festivals.mp4`, **0–4.8 s**, crop **`272:170:344:172`**. Only Name/Year and the complete first festival names/years; the list narrows to the Somerset matches. It excludes the neighboring columns and their clipped headings. Poster at 0 s. The source is already soft: a tighter crop increases text size but cannot restore lost detail.

Moving cuts use `-t 4.8 -an -vf 'crop=W:H:X:Y,scale=720:450:flags=lanczos,fps=20' -pix_fmt yuv420p`. MP4: `-c:v libx264 -preset slow -crf 24 -movflags +faststart`; WebM: `-c:v libvpx-vp9 -crf 32 -b:v 0 -row-mt 1`. Posters use the same crop/scale, `-frames:v 1 -c:v libwebp -quality 76`. For Ghosted extract one frame with `crop=378:74:544:622,scale=720:-2:flags=lanczos,pad=720:450:0:(oh-ih)/2:color=white`, then encode it with `-loop 1`, the same encoders and 4.8 s duration.

**Rendered text estimates: raster/font estimates × CSS scaling, not browser measurements.** At 16 px root, the actual video content width is approximately **359.3 px at 1440**, from `(960 − 64 padding − 6 border − 32 gap) / 2.25 − 16 bezel padding − 6 border`; at 390 it is **282 px**, from `390 − 32 hero gutter − 48 sign padding − 6 sign border − 16 bezel padding − 6 bezel border`. These are slightly more conservative than the brief's approximate 370/290 px frame widths. The 720 px encoding cancels out: rendered font ≈ source font × video width / crop width. Nominal source font sizes are inferred from raster glyphs, not a source DOM or a legibility test.

| Moment | Estimated source font | At 1440 (359.3 px video) | At 390 (282 px video) |
|---|---:|---:|---:|
| Ghosted notice body, still exception | ~12 px | ~11.4 px | ~9.0 px |
| Ghosted “Changes kept” heading | ~14 px | ~13.3 px | ~10.4 px |
| Asheville tags, conservative estimate | ~12 px | ~15.0 px | ~11.8 px |
| VegAvengers table body, conservative estimate | ~12 px | ~15.9 px | ~12.4 px |

Final static budget totals: **home 868738 phone / 971008 desktop bytes**; `/parts/` **519102 / 678554**. The dynamic first Ghosted poster plus the larger video format adds **20063 bytes**, yielding a conservative initial home total of **888801 phone / 991071 desktop**. Even charging all three posters and the larger format of every clip gives **942754 phone bytes**. These are transfer estimates, not a browser network trace. The budget script and its round 2 changes are preserved.

### Round 3 copy ledger

| Scope | Old → new |
|---|---|
| Home pending status | `1 change` → `AI proposal 1 change shown` (existing proposal chip plus an explicit count for the excerpt) |
| Full pending status spacing | `AI proposal3 changes` → `AI proposal 3 changes` (same words, explicit text space and CSS gap) |

No other visitor strings changed. `Keep` in the still remains the same word, rendered as plain text. Reel labels and source words are unchanged pixels; Ghosted now reveals the complete original notice through “Sounds more like you now.” rather than its clipped fragment. No notice wording was authored or rewritten. The round 2 ledger remains applicable.

### Verification and next check

- PASS: final `pnpm build` under Node 24.22.1; token/Figma guard, Astro check (0 errors, 0 warnings, six pre-existing hints), all 25 page budgets and image ceilings. Cache: `parts3-build.log`, `parts3-budget.json`.
- PASS: `node --test --test-isolation=none scripts/*.test.mjs`: **18/18**; ordinary `node --test scripts/*.test.mjs`: **4/4 files**. Cache: `parts3-tests-expanded.log`, `parts3-tests.log`. Motion/media policy, island accounting and light/dark specimen contrast tests remain green.
- PASS: nine ffprobe dimension/cap checks, six duration checks, decoded media frame inspection, `node --check scripts/painted-place-check.mjs`, `git diff --check`. `parts3-static-proof.log` also records the built HTML's one live home stage/two stills, explicit count/text spacing and four label-first detail routes.
- ADDED, NOT RUN: the painted-place check compares caption tops within **4 px** across each `/parts` row and all home slots at 1440, in both themes and every existing motion/JS mode. It also compares home title/description/link tops and More parts title tops. No existing target or assertion was weakened or moved.
- BLOCKED: that check stops at server listen: **`listen EPERM: operation not permitted 127.0.0.1`** (`parts3-painted.log`). No alternate port, browser route or remote preview was attempted. New rendered alignment/fade/height, keyboard, 200% text and cut-off detector checks are **NOT RUN** here. The lead must run them; no visual or 28-item evaluator pass is claimed.

Design-pass self-check retains the existing hiring audience, one local primary decision, synthetic fixtures, portfolio type/space tokens and solid panels. No async states, marks, radii, palette or actions were added. Source indigo remains the documented Ghosted fidelity exception. The compact two-line status is approximately 43.2 px tall beside 44 px controls, so normal-JS phone height should stay at round 2's ~816 px; no-JS adds approximately 19 px to its prior ~817 px (~836 px total). These are CSS estimates awaiting the lead's browser check. The independent evaluator should check the three slot baselines, complete source notice, still exception and 192 px fade at 390 and 1440.

## Round 2: prior result

Worktree `/home/kitsune/projects/cello-dev-cdev139-parts`, branch `cdev-139-parts`, based on `c51ca91`. This section supersedes the round 1 result archived below. Everything remains uncommitted; no push, deploy, ticket post, other-repo write or machine setting change.

Direction: reuse Ghosted's chosen specimens, the existing Writing/Contact heading treatment and the CDEV-136 painted sign. The source references remain `HeroProof.tsx`, `ReviewDock.tsx`, `DropZone.tsx`, `landing/demo.ts` and `demo/personas.ts` in the read-only Ghosted checkout. The evaluator's existing pictures in the task cache were inspected as before evidence. Shelf context and reference search remain unavailable (`shelf: no key`); no shelf save or citation is claimed. The explicit worker brief supplies the direction and authorizes this local revision; no new concept or palette was opened.

### What changed

- Home has exactly one `client:visible` Svelte island: a résumé excerpt with the real keep/reject shatter. The review dock and drop zone are static end-state tiles with titles, short descriptions and Open part links. They load no Svelte runtime of their own. At desktop the live panel and both tiles stretch to the same bottom edge. Home uses the shared Section component for its green uppercase heading and a new one-line description. Long dates, provenance and craft notes stay on the Parts routes.
- The résumé now names Maya Brennan, another invented Ghosted persona; the renamed example contact stays on reserved example domains. The paper explicitly says “Made-up résumé.” Home shows only name and summary; the full résumé is on its own route. The dock uses the synthetic Fernwood cover letter, with Opening and Why Fernwood sections, rather than another résumé. No real data was introduced.
- At phone width the sitting hiker is 64 px wide, on the top-right edge. Only the heading reserves horizontal room for his feet; the description starts beneath them. Desktop columns now align at the bottom, so the hiring link has no empty band beneath it. The reel retains enough upper clearance for the hiker's legs.
- `/parts` stretches both columns and lets label panels fill the remaining height. The dock's 384 px document minimum is gone. Detail labels come first in DOM order and on phones; desktop explicitly places them beside the specimen and reserves 192 px for the right navigation. More parts is three small specimen tiles, becoming horizontal thumbnail/label rows on phones. Parts routes have 32 px bottom padding and a content-height footer instead of an 80svh footer.
- Specimens use square corners, 4 px and 6 px radii only, including particles. Every Reset uses the same compact secondary button, with no indigo primary or full-width grid stretching. **Ghosted's indigo primary remains inside specimens to show the real app faithfully.** The portfolio's green remains outside them; no portfolio token changed.
- Svelte `client:visible`, equal-cell text swaps, keyboard focus, synthetic local state, no upload, reduced-motion guards and transform/opacity-only shatter are retained. The source snapshot comment now has one explicit exception: the local persona rename. No automatic motion was added.

### Height and placement proof: CSS math, not browser measurements

The sandbox refuses a local server. These calculations use the existing tokens at 16 px root, Geist Mono's approximately 0.6em advance, the actual strings and normal text size. National Park titles fit on one line. No fixed height, line clamp or hidden overflow forces the strip under its limit. A larger text setting is allowed to grow.

| Strip contribution | 390×844 | 1440×900 |
|---|---:|---:|
| Frame width / grid columns | 351; live 351, tiles 169.5 each | 1296; live 624, tiles 312 each |
| Section padding, top + bottom | 32 | 32 |
| Heading panel + following gap | 151.2 + 16 | 156.8 + 16 |
| Live card | 370.6 | 330.5 |
| Gap to phone tile row / desktop peers | 12 | 0 |
| Phone tile row | 188.1 | 0 (stretched beside live card) |
| All parts row | 44 | 44 |
| **Estimated total** | **813.9 px, 0.964 screens** | **579.3 px, 0.644 screens** |
| Required ceiling | 844 px | 1080 px |

The live phone paper is 154.5 px: 24 padding + 2 border + 18 demo label + 8 label margin + 31.5 name + 8 name margin + 63 summary. The stage adds 24 padding, a 12 gap and the 70 px decision row. Its portfolio label adds 110.1 px. The taller phone tile is 64 preview + 124.1 label. Under no-JS, the missing controls shorten the review row; the single-line 13 px still-demo note adds about 22.75 px, making approximately 817 px total. Keep/reject retains the paper's equal-cell height and replaces the action pair with a compact Reset, without increasing the strip.

**Hiker at 390: shown with JavaScript**, using the same deferred asset at 64×106 px. The sign's earliest top is 168 px. Including the frame, the hiker's rectangle is approximately y=107–213, below the top controls (ending at 60 px) and the chapter rail plus Home label (ending around 85 px). His left edge is around x=298. The title ends around x=282, leaving 16 px before the hiker; the description begins around y=238, below his feet. The résumé button is around y=374–423, within 844. The reel follows all the links. The shared -1° sign rotation consumes only a few pixels of these clearances. Without JS the deferred hiker remains absent, as before. Browser rectangles still need the lead's check.

### Reel cuts

All outputs retain their existing names, have no audio, are 720×450 (16:10), 20fps and about 3.4 seconds. Crop first, then Lanczos scale. No whole-app frame remains. Original source words are unchanged pixels; this revision introduces no reel caption copy. The CMS source is already soft; cropping cannot recover detail missing from it.

| Public basename under images/reel | MP4 bytes | WebM bytes | Poster WebP bytes |
|---|---:|---:|---:|
| ghosted | 83820 | 80919 | 33624 |
| asheville | 56588 | 57024 | 10180 |
| vegavengers | 15446 | 12879 | 4944 |

- Ghosted: `projects/ghosted/v4/proposal-keep.mp4`, start 1.8s, crop `560:350:688:412`: the highlighted experience and Keep row, followed by keeping it. Its poster is at source 2.4s.
- Asheville: `projects/ad-assets/ad-portal.mp4`, start 2.2s, crop `736:460:352:90`: Retail's category list. Poster at source 2.8s.
- VegAvengers: `projects/cms/cms-festivals.mp4`, start 0s, crop `640:400:300:45`: Festivals heading and first name/year/date/city rows. Poster at source 0.6s.

Reproduction: `ffmpeg -ss START -i SOURCE -t 3.4 -an -vf 'crop=W:H:X:Y,scale=720:450:flags=lanczos,fps=20' -pix_fmt yuv420p`, then MP4 `-c:v libx264 -preset slow -crf 26 -movflags +faststart` for Ghosted (24 for the others), or WebM `-c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1`. Posters use the same crop/scale with `-frames:v 1 -c:v libwebp -quality 72`.


Final budget totals: home 868391 phone / 970661 desktop bytes; `/parts/` 518820 / 678272. The guide's 35162 bytes are now charged at both widths. The first Ghosted poster plus the larger of its two video formats adds 117444 bytes beyond the script's static-resource total, giving a conservative phone total of 985835 bytes (below 1000000). This is a cold-transfer estimate, not a browser network trace. Home modules total 155536 gzip bytes, and inline JS 5010; removing two home islands reduces the module total from round 1's 157281. Static and media proof: `parts2-static-proof.log` and `parts2-media-proof.json` in the task cache.

### Round 2 copy ledger: every new or changed visitor string

All changes remain for Cello's approval. An em dash means no previous standalone string. Shared strings reused without changes include Parts, All parts, Open part and its accessible suffixes, More parts, Keep, Changes kept., Reset, Ghosted, AI version, Tailor my resume and Fernwood Commerce. Hero words, reel caption words and the descriptions/craft notes on full Parts pages are unchanged.

| Scope | Old → new |
|---|---|
| Home description, new | — → `Small pieces from Ghosted you can try, on made-up data.` |
| Home/More parts dock tile description | `Review a proposal in one place, a section at a time.` → `Decide by section.` |
| Home/More parts drop tile description | `A paper stack opens for a file, by drag or by keyboard.` → `A file, a paper fan.` |
| Résumé name | `Rowan Ellis` → `Maya Brennan` |
| Résumé contact | `Oakland, CA · rowan@example.com · rowan.example.com` → `Oakland, CA · maya@example.com · maya.example.com` |
| Résumé accessible group | `Example resume for Rowan Ellis` → `Example resume for Maya Brennan` |
| Résumé paper label, new | — → `Made-up résumé` |
| Keep/reject replay button | `Replay` → `Reset` |
| Home pending status | `AI proposal 3 changes` → `1 change` (the single summary shown) |
| Dock accessible document label | `Proposed resume changes` → `Proposed cover-letter changes` |
| Dock paper label, new | — → `Made-up cover letter` |
| Dock first section label | `Summary` → `Opening` |
| Dock second section label | `Larkspur Labs` → `Why Fernwood` |
| Dock opening, original | `Design engineer who takes products from rough idea to shipped interface.` → `Dear Fernwood hiring team,` |
| Dock opening, proposal | `Design engineer who owns design systems from Figma variables to shipped React components.` → `Dear Fernwood Commerce hiring team,` |
| Dock paragraph, original | `Lead the Meadow design system: 60+ React components, tokens and docs for 5 teams.` → `Canopy's next chapter is the work I've been doing at Larkspur Labs for three years. I lead Meadow, our design system: 60 React components, the tokens behind them and the docs five product teams build from.` |
| Dock paragraph, proposal | `Lead the Meadow design system: 60+ React components, design tokens and Storybook docs for 5 teams.` → `I built Tokenset because I wanted one source of truth from Figma to production. Design changes now ship the same day instead of in two weeks, and I'd love to build that pipeline for Canopy.` |
| Dock announcement | `Summary: changes declined.` → `Opening: changes declined.` |
| Dock announcement | `Summary: changes restored.` → `Opening: changes restored.` |
| Dock announcement | `Larkspur Labs: changes declined.` → `Why Fernwood: changes declined.` |
| Dock announcement | `Larkspur Labs: changes restored.` → `Why Fernwood: changes restored.` |
| More parts résumé thumbnail, short excerpt | — → `Design engineer` |

Home no longer repeats `For Fernwood Commerce`, contact, `Summary`, `Experience`, the role and four experience bullets, the specimen hint, `Ghosted`, or `Shipped`/`Changed` dates. These exact strings remain on the full specimen/Parts routes (with the name/contact change above). Home's review dock and drop-zone live controls/status copy moved to their full routes; the dock tile reuses `Changes kept.` and `Keep`, while the drop tile has a static paper fan. No other interface strings were changed. The full round 1 inventory below records the unchanged copy.

### Verification and handoff

- PASS: final `pnpm build`; token/Figma guard, Astro check (0 errors, 0 warnings; six pre-existing informational hints), 25 page budgets and image ceilings. Logs: `parts2-build.log`; full totals: `parts2-budget.json` in the task cache.
- PASS: `node --test scripts/*.test.mjs` (4 test files), and expanded `node --test --test-isolation=none scripts/*.test.mjs` (18 tests, 0 failures). A meaningful budget regression test now checks idle guide image charging/caps. Existing media-policy, motion, contrast and island-budget tests remain green.
- PASS: `node --check scripts/painted-place-check.mjs`, `git diff --check`, nine ffprobe dimension checks and media byte caps, nonempty SSR/one home island/two still tiles/label-first detail HTML inspection.
- BLOCKED: painted-place check at `server.listen`: `listen EPERM: operation not permitted 127.0.0.1`. Log: `parts2-painted.log`. No alternate port, remote preview or browser workaround was attempted. No new rendered pass or 162/162 claim is made. Existing theme-transition settling edits were preserved. The check now expects one live stage/two tiles, enforces strip ceilings, tests the shown hiker against words/actions/reel/navigation, and uses Reset and Opening in the keyboard flow.
- NOT RUN: new screenshots, 200% text/cut-off detector, browser playback/keyboard checks, visual squint check and independent 28-item rubric. The lead must run these outside this sandbox; the evaluator remains independent.

The pre-build checklist still uses the same subject (working Ghosted details), hiring audience, single primary decision, existing type/spacing system, local synchronous state and action coverage from round 1. This revision fixes the oversized homogeneous home stack, duplicate résumé, radii and reset inconsistencies. Reused indigo is the explicit source-fidelity exception; panels are the existing painted-site treatment. No picture-based variant selection or visual rubric pass is claimed from CSS math.

## Round 1 archive (historical)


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
