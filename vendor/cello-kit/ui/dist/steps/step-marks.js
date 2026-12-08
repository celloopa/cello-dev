// The steps card's circle marks as data (KIT-372, the Primitives lead's PRIM-7 drawings, shape as state), in a 20 box:
// the ring (to do), the half disc (checking), the full disc (seen), the clock (waiting), the crossed ring (skip) and the
// ring with a gap at the top (missing). StepMark.tsx draws them in
// React; stepMark draws the same shapes as markup for a page drawn on the server (the project status, KIT-392).
// This file has no imports, so the standalone ticket service carries a byte-for-byte copy (pnpm build:ui writes
// services/cello-services/src/web-step-marks.ts).
/** The ring every circle mark starts from: no fill, a 2 px stroke. */
export const STEP_RING = { cx: 10, cy: 10, r: 7.5 };
/** The half disc's filled right half, inside the ring. */
export const STEP_HALF = "M10 2.5a7.5 7.5 0 0 1 0 15z";
/** The clock's two hands, inside the ring. */
export const STEP_CLOCK = "M10 10V5.2M10 10H14";
/** The full disc. */
export const STEP_SEEN = { cx: 10, cy: 10, r: 8.5 };
/** The crossed ring's stroke, inside the ring. */
export const STEP_SKIP = "M4.7 15.3L15.3 4.7";
/** The ring with a gap: the ring's stroke dashed once, turned so the gap sits at the top. */
export const STEP_GAP = { dash: "37.1 10", rotate: "rotate(-60 10 10)" };
/**
 * One circle mark as markup: an inline SVG with the steps card's class and data-state, so StepsList.css colours it.
 * It is decoration: aria-hidden, never focusable; the row or the strip's spoken line names it.
 */
export function stepMark(state, size = 18, kind = "observable") {
    const ring = `<circle cx="${STEP_RING.cx}" cy="${STEP_RING.cy}" r="${STEP_RING.r}" fill="none" stroke="currentColor" stroke-width="2"/>`;
    const square = state === "seen" ? '<rect x="2" y="2" width="16" height="16" fill="currentColor"/>' : `<rect x="3" y="3" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"/>${state === "checking" ? '<rect x="10" y="3" width="7" height="14" fill="currentColor"/>' : ""}`;
    const shape = state === "stuck" ? '<path d="M10 1.5L19 18H1z" fill="currentColor"/>' : kind === "lead" ? square : state === "said" ? '<path d="M4 10.5L8.5 15L16.5 5.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' : state === "seen" ? `<circle cx="${STEP_SEEN.cx}" cy="${STEP_SEEN.cy}" r="${STEP_SEEN.r}" fill="currentColor"/>`
        : state === "checking" ? `${ring}<path d="${STEP_HALF}" fill="currentColor"/>`
            : state === "waiting" ? `${ring}<path d="${STEP_CLOCK}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`
                : state === "skip" ? `${ring}<path d="${STEP_SKIP}" stroke="currentColor" stroke-width="2"/>`
                    : state === "missing" ? `<circle cx="${STEP_RING.cx}" cy="${STEP_RING.cy}" r="${STEP_RING.r}" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="${STEP_GAP.dash}" transform="${STEP_GAP.rotate}"/>`
                        : ring;
    return `<svg class="kit-steps__mark" data-state="${state}" data-kind="${kind}" width="${size}" height="${size}" viewBox="0 0 20 20" aria-hidden="true" focusable="false">${shape}</svg>`;
}
