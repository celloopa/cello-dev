import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import "./Eye.css";
import { EYE_BOX, EYE_PATH, EYE_PUPIL, EYE_SIZES } from "./eye-mark.js";
/**
 * The hollow eye, "yours to look at" (eye-mark.ts says why it looks this way). Decoration only: aria-hidden and never
 * focusable, so put it inside the row or control that names what it marks.
 */
export function Eye({ size = 16, className }) {
    const px = EYE_SIZES.includes(size) ? size : 16;
    return (_jsxs("svg", { className: className ? `kit-eye ${className}` : "kit-eye", viewBox: `0 0 ${EYE_BOX} ${EYE_BOX}`, width: px, height: px, "aria-hidden": "true", focusable: "false", children: [_jsx("path", { d: EYE_PATH, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" }), _jsx("circle", { cx: EYE_PUPIL.cx, cy: EYE_PUPIL.cy, r: EYE_PUPIL.r, fill: "currentColor" })] }));
}
