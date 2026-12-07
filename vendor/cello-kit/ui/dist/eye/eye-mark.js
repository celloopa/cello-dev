// The hollow eye: "yours to look at", the mark a waiting card and a tag of the owner share (the Primitives lead's
// drawing). An almond outline with no fill and a 2 px stroke in the text colour, round joins, and a filled pupil, in a
// 20 box. Drawn inline, never from an icon set. It is decoration: aria-hidden, never focusable, no hover of its own;
// the row or control it sits in is what a person uses and what names it.
// This file has no imports, so the standalone ticket service carries a byte-for-byte copy (pnpm build:ui writes
// services/cello-services/src/web-eye.ts) and server-rendered pages draw the same mark without React.
/** The box the eye is drawn in. */
export const EYE_BOX = 20;
/** The outline: no fill, a 2 px stroke in currentColor, round joins. */
export const EYE_PATH = "M1 10 Q10 1.5 19 10 Q10 18.5 1 10 Z";
/** The pupil, filled in currentColor. */
export const EYE_PUPIL = { cx: 10, cy: 10, r: 2.6 };
/** The sizes it is drawn at in a row: 16 to 18 px. */
export const EYE_SIZES = [16, 17, 18];
/** The eye as markup, for a page drawn on the server: an inline SVG with the class `kit-eye`, in the text colour. */
export function eyeMark(size = 16) {
    const px = EYE_SIZES.includes(size) ? size : 16;
    return `<svg class="kit-eye" viewBox="0 0 ${EYE_BOX} ${EYE_BOX}" width="${px}" height="${px}" aria-hidden="true" focusable="false"><path d="${EYE_PATH}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${EYE_PUPIL.cx}" cy="${EYE_PUPIL.cy}" r="${EYE_PUPIL.r}" fill="currentColor"/></svg>`;
}
