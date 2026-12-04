// The kit's motion helpers on the tokens in motion.css: carry (one element travels from its slot to another), and
// arrive, settle and shift on a single element. No library and no imports: the Web Animations API, a View Transition
// where the browser has one, transform and opacity only.
//
// Every helper applies its end state first and only then animates toward it, so the page is correct at every moment
// and correct with motion off: under reduced motion, under <html data-motion="off">, or with a token at 0 ms, each
// one applies the end state and resolves at once. The FLIP holds no input: a tap during a carry reaches the real
// element, which already sits in its destination, and the tap finishes the motion on the spot. A View Transition
// does hold input (Chromium sends every tap to <html> while one runs), so one never runs past MAX_INPUT_HOLD_MS.
/** Travel and open: a fast start that eases out long. */
export const EASE_TRAVEL = "cubic-bezier(0.16, 1, 0.3, 1)";
/** Settle: one spring as a CSS linear() curve, overshooting once and coming to rest. */
export const EASE_SETTLE = "linear(0, 0.2 6%, 0.62 15%, 0.94 24%, 1.1 32%, 1.14 38%, 1.1 46%, 1.02 56%, 0.98 66%, 0.995 80%, 1)";
/** Each motion's duration (ms) and easing. motion.css holds the same values; a page's CSS wins when it's loaded. */
export const MOTION_TOKENS = {
    arrive: { duration: 320, easing: EASE_TRAVEL },
    carry: { duration: 420, easing: EASE_TRAVEL },
    settle: { duration: 380, easing: EASE_SETTLE },
    return: { duration: 400, easing: EASE_TRAVEL },
    shift: { duration: 260, easing: EASE_TRAVEL },
};
export const MOTION_NAMES = Object.keys(MOTION_TOKENS);
/** The longest a motion may hold input. The FLIP holds none; a View Transition is skipped to its end at this point. */
export const MAX_INPUT_HOLD_MS = 300;
/** The CSS custom property for a motion's duration or easing, e.g. --kit-motion-carry-duration. */
export function motionVar(name, part) {
    return `--kit-motion-${name}-${part}`;
}
/** The invert transform from two rects: translate by first minus last, scale by first over last (1 for an empty box). */
export function flipInvert(first, last) {
    const x = round(first.left - last.left);
    const y = round(first.top - last.top);
    const sx = last.width > 0 && first.width > 0 ? round(first.width / last.width, 4) : 1;
    const sy = last.height > 0 && first.height > 0 ? round(first.height / last.height, 4) : 1;
    return { x, y, sx, sy, transform: `translate(${x}px, ${y}px) scale(${sx}, ${sy})` };
}
function round(n, places = 2) {
    const f = 10 ** places;
    const r = Math.round(n * f) / f;
    return Object.is(r, -0) ? 0 : r;
}
/** "420ms" or "0.42s" to milliseconds; NaN when it isn't a duration. */
export function parseDuration(value) {
    const m = /^\s*(-?[\d.]+)\s*(ms|s)\s*$/i.exec(value);
    if (!m)
        return Number.NaN;
    const n = Number(m[1]) * (m[2].toLowerCase() === "s" ? 1000 : 1);
    return Number.isFinite(n) && n >= 0 ? n : Number.NaN;
}
/** True when motion is stopped for this document: <html data-motion="off">, or the system asks for reduced motion. */
export function isMotionOff(doc = globalThis.document) {
    if (!doc)
        return true;
    if (doc.documentElement?.getAttribute("data-motion") === "off")
        return true;
    const view = doc.defaultView;
    return Boolean(view?.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}
/** A motion's duration and easing for this document: the page's CSS tokens when loaded, else the defaults; 0 when off. */
export function motionTiming(name, doc = globalThis.document) {
    const fallback = MOTION_TOKENS[name];
    if (isMotionOff(doc))
        return { duration: 0, easing: fallback.easing };
    const style = readRootStyle(doc);
    const duration = parseDuration(style?.getPropertyValue(motionVar(name, "duration")) ?? "");
    const easing = (style?.getPropertyValue(motionVar(name, "easing")) ?? "").trim();
    return { duration: Number.isNaN(duration) ? fallback.duration : duration, easing: easing || fallback.easing };
}
function readRootStyle(doc) {
    const root = doc?.documentElement;
    const view = doc?.defaultView;
    if (!root || !view?.getComputedStyle)
        return null;
    return view.getComputedStyle(root);
}
function visible(el) {
    if (!el.isConnected)
        return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 || r.height > 0;
}
/**
 * Carry one element from its slot to another. The element lands in its destination at once (opts.land), so it is
 * focusable and tappable there from the first frame; only its picture travels. With motion off it lands and resolves
 * at once. Resolves when the travel is done; a tap anywhere during it finishes the travel.
 */
export async function carry(fromEl, toEl, opts = {}) {
    const motion = opts.motion ?? "carry";
    const land = () => (opts.land ?? defaultLand)(fromEl, toEl);
    const doc = fromEl.ownerDocument;
    const { duration, easing } = motionTiming(motion, doc);
    const first = opts.from ?? (visible(fromEl) ? fromEl.getBoundingClientRect() : null);
    if (duration <= 0 || !first) {
        land();
        return;
    }
    const vt = opts.viewTransition ?? "auto";
    if (vt !== false && viewTransitionAllowed(doc) && (vt === true || duration <= MAX_INPUT_HOLD_MS))
        return carryByViewTransition(fromEl, doc, land, motion, opts.name ?? "kit-carry");
    return carryByFlip(fromEl, doc, land, first, duration, easing, opts.layer);
}
function defaultLand(el, to) {
    to.append(el);
}
/** A View Transition only where the browser has one and motion.css's rules for it are loaded. */
function viewTransitionAllowed(doc) {
    if (typeof doc.startViewTransition !== "function")
        return false;
    return readRootStyle(doc)?.getPropertyValue("--kit-motion-vt-ready").trim() === "1";
}
async function carryByViewTransition(el, doc, land, motion, name) {
    const root = doc.documentElement;
    const prevName = el.style.getPropertyValue("view-transition-name");
    el.style.setProperty("view-transition-name", name);
    root.setAttribute("data-motion-carrying", motion);
    const start = doc.startViewTransition.bind(doc);
    const t = start(land);
    // Cut before its first frame (a tap, or the hold limit on a slow page), ready rejects: that is expected, not an error.
    t.ready?.catch(() => { });
    const skip = () => t.skipTransition();
    doc.addEventListener("pointerdown", skip, true);
    // Taps go to <html> while it runs, so it never runs longer than the hold limit; a tap ends it at once too.
    const hold = setTimeout(skip, MAX_INPUT_HOLD_MS);
    try {
        await t.updateCallbackDone.catch(() => { });
        await t.finished.catch(() => { });
    }
    finally {
        clearTimeout(hold);
        doc.removeEventListener("pointerdown", skip, true);
        root.removeAttribute("data-motion-carrying");
        if (prevName)
            el.style.setProperty("view-transition-name", prevName);
        else
            el.style.removeProperty("view-transition-name");
    }
}
async function carryByFlip(el, doc, land, first, duration, easing, layer) {
    // First is measured; land the real element (the end state), measure last.
    land();
    if (!visible(el) || typeof el.animate !== "function")
        return;
    const last = el.getBoundingClientRect();
    const inv = flipInvert(first, last);
    if (inv.x === 0 && inv.y === 0 && inv.sx === 1 && inv.sy === 1)
        return;
    // The picture travels as a copy that takes no input; the real element waits in its destination, see-through but
    // tappable and focusable, so a tap during the carry lands there.
    const ghost = travellingCopy(el, last);
    (layer ?? doc.body).append(ghost);
    const prevOpacity = el.style.getPropertyValue("opacity");
    const prevPriority = el.style.getPropertyPriority("opacity");
    el.style.setProperty("opacity", "0");
    // Invert, then play to none.
    const anim = ghost.animate([{ transform: inv.transform }, { transform: "none" }], { duration, easing, fill: "none" });
    const finish = () => {
        try {
            anim.finish();
        }
        catch {
            anim.cancel();
        }
    };
    doc.addEventListener("pointerdown", finish, true);
    try {
        await anim.finished.catch(() => { });
    }
    finally {
        doc.removeEventListener("pointerdown", finish, true);
        ghost.remove();
        if (prevOpacity)
            el.style.setProperty("opacity", prevOpacity, prevPriority);
        else
            el.style.removeProperty("opacity");
    }
}
function travellingCopy(el, at) {
    const ghost = el.cloneNode(true);
    ghost.removeAttribute("id");
    for (const n of ghost.querySelectorAll("[id]"))
        n.removeAttribute("id");
    ghost.setAttribute("aria-hidden", "true");
    ghost.setAttribute("inert", "");
    ghost.setAttribute("data-motion-ghost", "");
    const computed = el.ownerDocument.defaultView?.getComputedStyle?.(el);
    const s = ghost.style;
    s.setProperty("position", "fixed");
    s.setProperty("left", `${at.left}px`);
    s.setProperty("top", `${at.top}px`);
    s.setProperty("width", `${at.width}px`);
    s.setProperty("height", `${at.height}px`);
    s.setProperty("margin", "0");
    s.setProperty("box-sizing", "border-box");
    s.setProperty("pointer-events", "none");
    s.setProperty("transform-origin", "0 0");
    s.setProperty("z-index", "2147483647");
    s.removeProperty("opacity");
    s.removeProperty("view-transition-name");
    if (computed) {
        s.setProperty("color", computed.color);
        s.setProperty("font", computed.font);
    }
    return ghost;
}
/** Play one motion on one element toward its own resting style. Resolves at once with motion off. */
function play(el, name, frames) {
    const { duration, easing } = motionTiming(name, el.ownerDocument);
    if (duration <= 0 || typeof el.animate !== "function")
        return Promise.resolve();
    const anim = el.animate(frames, { duration, easing, fill: "none" });
    return anim.finished.then(() => undefined, () => undefined);
}
/** The element appears: from small and see-through to its resting style, on the arrive token. */
export function arrive(el) {
    return play(el, "arrive", [
        { transform: "scale(0.2)", opacity: 0 },
        { transform: "none", opacity: 1 },
    ]);
}
/** The element springs into its resting state where it landed, on the settle token. */
export function settle(el) {
    return play(el, "settle", [
        { transform: "scale(0.3)", opacity: 0 },
        { transform: "none", opacity: 1 },
    ]);
}
/** An avatar changes state: a short dip into its new resting style, on the shift token. Change the state first. */
export function shift(el) {
    return play(el, "shift", [
        { transform: "scale(0.9)", opacity: 0.5 },
        { transform: "none", opacity: 1 },
    ]);
}
