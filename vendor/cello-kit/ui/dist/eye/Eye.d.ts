import "./Eye.css";
import { type EyeSize } from "./eye-mark.ts";
export interface EyeProps {
    /** 16, 17 or 18 px: the sizes it is drawn at in a row. */
    size?: EyeSize;
    className?: string;
}
/**
 * The hollow eye, "yours to look at" (eye-mark.ts says why it looks this way). Decoration only: aria-hidden and never
 * focusable, so put it inside the row or control that names what it marks.
 */
export declare function Eye({ size, className }: EyeProps): import("react").JSX.Element;
