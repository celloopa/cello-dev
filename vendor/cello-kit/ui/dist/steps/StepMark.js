import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { EYE_PATH, EYE_PUPIL } from "../eye/eye-mark.js";
import { STEP_CLOCK, STEP_GAP, STEP_HALF, STEP_RING, STEP_SEEN, STEP_SKIP } from "./step-marks.js";
// The steps card's marks (KIT-372), drawn here as inline SVG from the Primitives lead's prototype (PRIM-7, shape as
// state), never a stock icon set. Two families: circles for what the lead can see, the eye for what only he can judge;
// the triangle is stuck in both. A strip mark has a focus/hold explanation; row marks are decoration beside words.
const ring = _jsx("circle", { cx: STEP_RING.cx, cy: STEP_RING.cy, r: STEP_RING.r, fill: "none", stroke: "currentColor", strokeWidth: "2" });
function shape(state, kind, differently) {
    if (state === "stuck")
        return _jsx("path", { d: "M10 1.5L19 18H1z", fill: "currentColor" });
    if (kind === "lead")
        return state === "seen" ? _jsx("rect", { x: "2", y: "2", width: "16", height: "16", fill: "currentColor" }) : _jsxs(_Fragment, { children: [_jsx("rect", { x: "3", y: "3", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: "2" }), state === "checking" && _jsx("rect", { x: "10", y: "3", width: "7", height: "14", fill: "currentColor" })] });
    if (differently)
        return _jsxs(_Fragment, { children: [_jsx("path", { d: "M2.5 12L7 16.5L13.5 8.5", fill: "none", stroke: "currentColor", strokeWidth: "2.6", strokeLinecap: "round", strokeLinejoin: "round" }), _jsx("circle", { cx: "17.2", cy: "3.2", r: "1.9", fill: state === "seen" || state === "said" ? "currentColor" : "none", stroke: "currentColor", strokeWidth: "1.6" })] });
    switch (state) {
        case "waiting": return _jsxs(_Fragment, { children: [ring, _jsx("path", { d: STEP_CLOCK, fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })] });
        case "skip": return _jsxs(_Fragment, { children: [ring, _jsx("path", { d: STEP_SKIP, stroke: "currentColor", strokeWidth: "2" })] });
    }
    if (kind === "eyes") {
        // His word: a bold tick, no container.
        if (state === "said")
            return _jsx("path", { d: "M4 10.5L8.5 15L16.5 5.5", fill: "none", stroke: "currentColor", strokeWidth: "2.6", strokeLinecap: "round", strokeLinejoin: "round" });
        return _jsxs(_Fragment, { children: [_jsx("path", { d: EYE_PATH, fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinejoin: "round" }), _jsx("circle", { ...EYE_PUPIL, fill: "currentColor" })] });
    }
    switch (state) {
        case "checking": return _jsxs(_Fragment, { children: [ring, _jsx("path", { d: STEP_HALF, fill: "currentColor" })] });
        case "seen": return _jsx("circle", { cx: STEP_SEEN.cx, cy: STEP_SEEN.cy, r: STEP_SEEN.r, fill: "currentColor" });
        // A ring with a gap at the top: the lead looked and it is not there.
        case "missing": return _jsx("circle", { cx: "10", cy: "10", r: "7.5", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeDasharray: STEP_GAP.dash, transform: STEP_GAP.rotate });
        default: return ring;
    }
}
/** One step's mark. Its class is `kit-steps__mark`, with data-state and data-kind for the colour. */
export function StepMark({ state, kind, differently = false, size = 18, current = false, fresh = false, words }) {
    const [held, setHeld] = useState(false);
    const [placement, setPlacement] = useState();
    const placeWords = (el) => {
        const probe = document.createElement("div");
        probe.className = "kit-steps__safe-probe";
        document.body.append(probe);
        const s = getComputedStyle(probe), edge = (n) => Math.max(16, Number.parseFloat(n));
        const left = edge(s.paddingLeft), right = innerWidth - edge(s.paddingRight);
        const vv = window.visualViewport, visibleTop = vv ? vv.pageTop - scrollY : 0;
        const top = visibleTop + edge(s.paddingTop);
        probe.remove();
        const r = el.getBoundingClientRect(), width = Math.min(220, right - left);
        // Anchor above the whole strip, including wrapped marks, and measure the actual words.
        const stripTop = (el.closest(".kit-steps__strip") ?? el).getBoundingClientRect().top;
        const height = Math.max(0, Math.min(80, stripTop - top - 8));
        const tip = el.querySelector(".kit-steps__markwords");
        const previous = tip.style.cssText;
        Object.assign(tip.style, { display: "block", visibility: "hidden", maxInlineSize: `${width}px`, maxBlockSize: `${height}px`, overflowY: "auto" });
        const measured = tip.getBoundingClientRect().height;
        tip.style.cssText = previous;
        setPlacement({ left: Math.max(left, Math.min(r.left, right - width)) - r.left, top: Math.max(top, stripTop - measured - 8) - r.top, width, height });
    };
    const timer = useRef(undefined);
    const clear = () => { clearTimeout(timer.current); };
    useEffect(() => () => clearTimeout(timer.current), []);
    return (_jsxs("span", { className: "kit-steps__markwrap", "data-current": current ? "" : undefined, "data-held": held ? "" : undefined, tabIndex: words ? 0 : undefined, role: words ? "img" : undefined, "aria-label": words ? `${words}${current ? ", yours next" : ""}` : undefined, onFocus: words ? (e) => placeWords(e.currentTarget) : undefined, onPointerEnter: words ? (e) => placeWords(e.currentTarget) : undefined, onPointerDown: words ? (e) => { placeWords(e.currentTarget); clear(); timer.current = setTimeout(() => setHeld(true), 450); } : undefined, onPointerUp: clear, onPointerCancel: () => { clear(); setHeld(false); }, onPointerLeave: () => { clear(); setHeld(false); }, onBlur: () => setHeld(false), onClick: held ? (e) => { e.preventDefault(); e.stopPropagation(); setHeld(false); } : undefined, children: [_jsx("svg", { className: "kit-steps__mark", "data-state": state, "data-differently": differently ? "" : undefined, "data-kind": kind, "data-fresh": fresh ? "" : undefined, width: size, height: size, viewBox: "0 0 20 20", "aria-hidden": "true", focusable: "false", children: shape(state, kind, differently) }), words && current && _jsx("span", { className: "kit-steps__nextword", children: "yours next" }), words && _jsx("span", { className: "kit-steps__markwords", style: placement ? { insetInlineStart: placement.left, insetBlockStart: placement.top, maxInlineSize: placement.width, insetBlockEnd: "auto", maxBlockSize: placement.height, overflowY: "auto" } : undefined, "aria-hidden": "true", children: words })] }));
}
