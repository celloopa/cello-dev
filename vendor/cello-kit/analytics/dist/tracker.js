import { ACCOUNT_KINDS, assertOpaqueId, isEventName, isSlug } from "./events.js";
const ON_LEAVE = { send_instantly: true, transport: "sendBeacon" };
export function createTracker({ site, client }) {
    if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(site))
        throw new Error(`analytics: site must be a short lowercase id, got ${JSON.stringify(site)}`);
    const send = (event, props, options) => {
        if (!isEventName(event))
            throw new Error(`analytics: unknown event ${JSON.stringify(event)}; add it to contracts/analytics first.`);
        const properties = { ...props, site };
        if (options)
            client?.capture(event, properties, options);
        else
            client?.capture(event, properties);
    };
    return {
        track(event, ...rest) { send(event, rest[0]); },
        trackOnLeave(event, ...rest) { send(event, rest[0], ON_LEAVE); },
        identify(accountId, { kind } = {}) {
            const id = assertOpaqueId(accountId);
            if (kind === undefined)
                return client?.identify(id);
            if (!ACCOUNT_KINDS.includes(kind))
                throw new Error(`analytics: account kind must be one of ${ACCOUNT_KINDS.join(", ")}`);
            client?.identify(id, { account_kind: kind });
        },
        reset() { client?.reset(); },
    };
}
/** Sends scroll_depth once each at 25, 50, 75 and 100 percent. Returns a function that stops watching. */
export function watchScrollDepth(tracker, path, win = window) {
    const sent = new Set();
    const onScroll = () => {
        const doc = win.document.documentElement;
        const room = doc.scrollHeight - win.innerHeight;
        const pct = room <= 0 ? 100 : ((win.scrollY + 1) / room) * 100;
        for (const step of [25, 50, 75, 100]) {
            if (pct >= step && !sent.has(step)) {
                sent.add(step);
                tracker.track("scroll_depth", { percent: step, path });
            }
        }
    };
    win.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => win.removeEventListener("scroll", onScroll);
}
/** The attribute that names a click target for rage_click. Its value must be a slug; never put text from the page in it. */
export const TRACK_ATTRIBUTE = "data-kit-track";
/** rage_click's target: the nearest data-kit-track slug, else a coarse kind. Never the element's text. */
export function clickTarget(target) {
    const el = target;
    if (typeof el?.closest !== "function")
        return "other";
    const named = el.closest(`[${TRACK_ATTRIBUTE}]`)?.getAttribute(TRACK_ATTRIBUTE);
    if (named && isSlug(named))
        return named;
    if (el.closest('button, [role="button"], input[type="button"], input[type="submit"]'))
        return "button";
    if (el.closest("a[href]"))
        return "link";
    return "other";
}
const RAGE_CLICKS = 3;
const RAGE_MS = 1000;
const RAGE_PX = 30;
/**
 * Sends rage_click once per burst: 3 or more clicks, each within a second of the last, all within
 * 30 px of the first. `path` may be a function for apps whose route changes. Returns a stop function.
 */
export function watchRageClicks(tracker, path, win = window) {
    let run = [];
    let sent = false;
    const onClick = (e) => {
        const click = { t: e.timeStamp, x: e.clientX, y: e.clientY };
        const first = run[0];
        const last = run[run.length - 1];
        if (first && last && click.t - last.t <= RAGE_MS && Math.hypot(click.x - first.x, click.y - first.y) <= RAGE_PX)
            run.push(click);
        else {
            run = [click];
            sent = false;
        }
        if (sent || run.length < RAGE_CLICKS || click.t - run[run.length - RAGE_CLICKS].t > RAGE_MS)
            return;
        sent = true;
        const where = typeof path === "function" ? path() : path;
        tracker.track("rage_click", { target: clickTarget(e.target), ...(where?.startsWith("/") ? { path: where.slice(0, 200) } : {}) });
    };
    win.document.addEventListener("click", onClick, { capture: true, passive: true });
    return () => win.document.removeEventListener("click", onClick, { capture: true });
}
const MAX_SECONDS = 86400;
const clockFor = (win, now) => now ?? (() => win.performance?.now?.() ?? Date.now());
/**
 * Sends screen_time for each screen: on enter of the next, on leave, and by beacon when the page is
 * hidden or closed. Hidden time isn't counted, and visits under a second aren't sent.
 */
export function screenTimer(tracker, { win = window, now } = {}) {
    const clock = clockFor(win, now);
    let screen = null;
    let start = 0;
    let hidden = win.document.visibilityState === "hidden";
    const flush = (onLeave) => {
        if (screen === null || hidden)
            return;
        const seconds = Math.min(Math.floor((clock() - start) / 1000), MAX_SECONDS);
        start = clock();
        if (seconds < 1)
            return;
        if (onLeave)
            tracker.trackOnLeave("screen_time", { screen, seconds });
        else
            tracker.track("screen_time", { screen, seconds });
    };
    const onHide = () => { flush(true); hidden = true; };
    const onShow = () => { if (hidden && win.document.visibilityState !== "hidden") {
        hidden = false;
        start = clock();
    } };
    const onVisibility = () => (win.document.visibilityState === "hidden" ? onHide() : onShow());
    win.document.addEventListener("visibilitychange", onVisibility);
    win.addEventListener("pagehide", onHide);
    win.addEventListener("pageshow", onShow);
    return {
        enter(next) {
            if (!isSlug(next))
                throw new Error(`analytics: screen must be a slug, got ${JSON.stringify(next)}`);
            flush(false);
            screen = next;
            start = clock();
        },
        leave() { flush(false); screen = null; },
        stop() {
            win.document.removeEventListener("visibilitychange", onVisibility);
            win.removeEventListener("pagehide", onHide);
            win.removeEventListener("pageshow", onShow);
        },
    };
}
/**
 * Sends flow_abandoned for a flow left unfinished: on abandon(), on start() of another flow, and by
 * beacon on pagehide. Switching tabs doesn't count as leaving.
 */
export function flowTimer(tracker, { win = window, now } = {}) {
    const clock = clockFor(win, now);
    let open = null;
    const slug = (value, what) => {
        if (!isSlug(value))
            throw new Error(`analytics: ${what} must be a slug, got ${JSON.stringify(value)}`);
        return value;
    };
    const abandon = (onLeave) => {
        if (!open)
            return;
        const { flow, step, start } = open;
        open = null;
        const props = { flow, ...(step ? { step } : {}), seconds: Math.max(0, Math.min(Math.floor((clock() - start) / 1000), MAX_SECONDS)) };
        if (onLeave)
            tracker.trackOnLeave("flow_abandoned", props);
        else
            tracker.track("flow_abandoned", props);
    };
    const onPagehide = () => abandon(true);
    win.addEventListener("pagehide", onPagehide);
    return {
        start(flow, step) {
            const next = { flow: slug(flow, "flow"), ...(step ? { step: slug(step, "step") } : {}) };
            abandon(false);
            open = { ...next, start: clock() };
        },
        step(step) { if (open)
            open.step = slug(step, "step"); },
        finish() { open = null; },
        abandon() { abandon(false); },
        stop() { win.removeEventListener("pagehide", onPagehide); },
    };
}
