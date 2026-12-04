export type MotionName = "arrive" | "carry" | "settle" | "return" | "shift";
/** Travel and open: a fast start that eases out long. */
export declare const EASE_TRAVEL = "cubic-bezier(0.16, 1, 0.3, 1)";
/** Settle: one spring as a CSS linear() curve, overshooting once and coming to rest. */
export declare const EASE_SETTLE = "linear(0, 0.2 6%, 0.62 15%, 0.94 24%, 1.1 32%, 1.14 38%, 1.1 46%, 1.02 56%, 0.98 66%, 0.995 80%, 1)";
/** Each motion's duration (ms) and easing. motion.css holds the same values; a page's CSS wins when it's loaded. */
export declare const MOTION_TOKENS: Readonly<Record<MotionName, {
    readonly duration: number;
    readonly easing: string;
}>>;
export declare const MOTION_NAMES: MotionName[];
/** The longest a motion may hold input. The FLIP holds none; a View Transition is skipped to its end at this point. */
export declare const MAX_INPUT_HOLD_MS = 300;
/** The CSS custom property for a motion's duration or easing, e.g. --kit-motion-carry-duration. */
export declare function motionVar(name: MotionName, part: "duration" | "easing"): string;
/** A rectangle as getBoundingClientRect gives it. */
export interface RectLike {
    left: number;
    top: number;
    width: number;
    height: number;
}
/** The FLIP invert: where the element must be drawn, from its last box, to look as it did in its first box. */
export interface FlipInvert {
    x: number;
    y: number;
    sx: number;
    sy: number;
    /** The transform to play from (with transform-origin 0 0) to none. */
    transform: string;
}
/** The invert transform from two rects: translate by first minus last, scale by first over last (1 for an empty box). */
export declare function flipInvert(first: RectLike, last: RectLike): FlipInvert;
/** "420ms" or "0.42s" to milliseconds; NaN when it isn't a duration. */
export declare function parseDuration(value: string): number;
/** True when motion is stopped for this document: <html data-motion="off">, or the system asks for reduced motion. */
export declare function isMotionOff(doc?: Document | null | undefined): boolean;
/** A motion's duration and easing for this document: the page's CSS tokens when loaded, else the defaults; 0 when off. */
export declare function motionTiming(name: MotionName, doc?: Document | null | undefined): {
    duration: number;
    easing: string;
};
export interface CarryOptions {
    /** carry (default) or return: which token the travel uses. */
    motion?: "carry" | "return";
    /** Puts the element in its destination: the end state. Default: append fromEl to toEl. */
    land?: (el: HTMLElement, to: HTMLElement) => void;
    /** Where the element starts, when it isn't on screen in its first slot. */
    from?: RectLike;
    /**
     * "auto" (default): a View Transition where the browser has one, motion.css is loaded and the travel fits in
     * MAX_INPUT_HOLD_MS; else the measured FLIP. So carry (420 ms) and return (400 ms) play the FLIP today.
     * true: a View Transition wherever the browser has one, cut to its end at MAX_INPUT_HOLD_MS. false: always the FLIP.
     */
    viewTransition?: boolean | "auto";
    /** The view-transition-name the element takes while it travels. Default kit-carry. */
    name?: string;
    /** The layer the travelling copy is drawn on in the FLIP. Default the document's body. */
    layer?: HTMLElement;
}
/**
 * Carry one element from its slot to another. The element lands in its destination at once (opts.land), so it is
 * focusable and tappable there from the first frame; only its picture travels. With motion off it lands and resolves
 * at once. Resolves when the travel is done; a tap anywhere during it finishes the travel.
 */
export declare function carry(fromEl: HTMLElement, toEl: HTMLElement, opts?: CarryOptions): Promise<void>;
/** The element appears: from small and see-through to its resting style, on the arrive token. */
export declare function arrive(el: HTMLElement): Promise<void>;
/** The element springs into its resting state where it landed, on the settle token. */
export declare function settle(el: HTMLElement): Promise<void>;
/** An avatar changes state: a short dip into its new resting style, on the shift token. Change the state first. */
export declare function shift(el: HTMLElement): Promise<void>;
