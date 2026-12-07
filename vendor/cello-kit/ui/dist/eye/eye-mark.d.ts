/** The box the eye is drawn in. */
export declare const EYE_BOX = 20;
/** The outline: no fill, a 2 px stroke in currentColor, round joins. */
export declare const EYE_PATH = "M1 10 Q10 1.5 19 10 Q10 18.5 1 10 Z";
/** The pupil, filled in currentColor. */
export declare const EYE_PUPIL: {
    readonly cx: 10;
    readonly cy: 10;
    readonly r: 2.6;
};
/** The sizes it is drawn at in a row: 16 to 18 px. */
export declare const EYE_SIZES: readonly [16, 17, 18];
export type EyeSize = (typeof EYE_SIZES)[number];
/** The eye as markup, for a page drawn on the server: an inline SVG with the class `kit-eye`, in the text colour. */
export declare function eyeMark(size?: EyeSize): string;
