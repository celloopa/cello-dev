/** The ring every circle mark starts from: no fill, a 2 px stroke. */
export declare const STEP_RING: {
    readonly cx: 10;
    readonly cy: 10;
    readonly r: 7.5;
};
/** The half disc's filled right half, inside the ring. */
export declare const STEP_HALF = "M10 2.5a7.5 7.5 0 0 1 0 15z";
/** The clock's two hands, inside the ring. */
export declare const STEP_CLOCK = "M10 10V5.2M10 10H14";
/** The full disc. */
export declare const STEP_SEEN: {
    readonly cx: 10;
    readonly cy: 10;
    readonly r: 8.5;
};
/** The crossed ring's stroke, inside the ring. */
export declare const STEP_SKIP = "M4.7 15.3L15.3 4.7";
/** The ring with a gap: the ring's stroke dashed once, turned so the gap sits at the top. */
export declare const STEP_GAP: {
    readonly dash: "37.1 10";
    readonly rotate: "rotate(-60 10 10)";
};
/** The circle marks a server-drawn page uses: the state names are the steps card's. */
export type StepMarkShape = "todo" | "checking" | "seen" | "waiting" | "skip" | "missing" | "stuck" | "said" | "again";
/**
 * One circle mark as markup: an inline SVG with the steps card's class and data-state, so StepsList.css colours it.
 * It is decoration: aria-hidden, never focusable; the row or the strip's spoken line names it.
 */
export declare function stepMark(state: StepMarkShape, size?: number, kind?: "observable" | "eyes" | "lead"): string;
