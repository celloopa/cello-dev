// The project status (KIT-392): one object that says where a project stands, drawn the same in a chat, on a ticket and
// docked on a channel, always from one read (the ticket service's projectStatus). Three sizes of one component:
// - strip: closed words and Next. The marks stay in the open body, beside its labelled groups.
// - full (and docked, the same on a page's side): the lead's avatar and state, the strip, Waits on you rows with their
//   age, Building rows with who has it, four small counts, and Next with one line and one button.
// - fold: at phone width the full component is too tall to open at once, so it opens as words and the Next line,
//   and the rest unfolds on tap (a details element: no script, keyboard and screen reader for free).
// The marks are the steps card's (step-marks.ts) and the hollow eye (eye-mark.ts), never an icon set; the one mark of
// its own, the loop for what runs by itself, is the Primitives lead's drawing from the PRIM status sheet. Shape carries
// the state, so nothing relies on colour alone, and every mark is hidden from a screen reader: the strip's spoken line
// and the rows' words say the same.
// It is markup, not React, so the ticket service's server-rendered pages and React hosts draw the very same thing:
// pnpm build:ui writes a copy to services/cello-services/src/web-project-status.ts with its two imports pointed at the
// service's copies of the marks.
import { eyeMark } from "../eye/eye-mark.js";
import { stepMark } from "../steps/step-marks.js";
export const defaultProjectStatusStrings = {
    waits: "Waits on you",
    building: "Building",
    built: "Built, waiting",
    shipped: "Shipped in the last 7 days",
    none: "none",
    notStarted: "Not started",
    runs: "Runs by itself",
    next: "Next",
    nothingNext: "Nothing next.",
    open: "Open it",
    noLead: "No lead session",
    quiet: "Quiet: none shipped in the last 7 days.",
    nothingOpen: "Nothing open",
    lastActivity: (age) => `last activity ${age} ago`,
    stripSaid: (name, parts) => `${name}: ${parts.length ? parts.join(", ") : "nothing open"}`,
    more: "Show all",
    less: "Show less",
    needsYou: "needs you",
    needYou: "need you",
    waiting: "waiting",
    waitingOn: (who) => `waiting on ${who}`,
    on: (who) => `on ${who}`,
    moreWaiters: (n) => `+${n} more`,
    you: "you",
    unnamed: "someone not named",
    review: "review",
};
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** The loop: what runs by itself (the PRIM status sheet's drawing), in the marks' 20 box. */
export function loopMark(size = 18) {
    return `<svg class="kit-pstatus__loop" width="${size}" height="${size}" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M16.5 10a6.5 6.5 0 1 1-2.2-4.9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M14.6 1.8v3.6h-3.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
const eyeAt = (size) => eyeMark((size >= 18 ? 18 : 16));
/** What the strip says aloud: the same counts, in its order, with the zeros left out. */
export function projectStatusStripWords(d, strings = {}) {
    const s = { ...defaultProjectStatusStrings, ...strings };
    return s.stripSaid(d.name, countParts(d));
}
const countParts = (d) => [
    ...(d.waitsOnHim.length ? [`${d.waitsOnHim.length} need you`] : []),
    ...(d.building.length ? [`${d.building.length} building`] : []),
    ...waiters(d, defaultProjectStatusStrings).filter((w) => w.count > 0).map((w) => `${w.count} built, waiting on ${w.owner ? "you" : w.who ?? defaultProjectStatusStrings.unnamed}`),
    ...(d.notStarted ? [`${d.notStarted} not started`] : []),
];
/**
 * The status's short line, for a title's second line (the phone's top bar, HIVE-2): the strip's counts without the
 * project's name, most pressing first, or "Nothing open".
 */
export function projectStatusShortWords(d, strings = {}) {
    const parts = countParts(d);
    return parts.length ? parts.join(", ") : { ...defaultProjectStatusStrings, ...strings }.nothingOpen;
}
/** Built waiters are named in every size, including hosts that only supply the old count. */
function waiters(d, s) {
    return d.builtWaitingOn ?? (d.builtWaiting ? [{ who: null, owner: false, reason: s.review, count: d.builtWaiting, href: "" }] : []);
}
/** Closed words, in reading order; omit zeros and keep the full backlog in the open body. */
export function projectStatusClosedWords(d, strings = {}, compact = false) {
    const s = { ...defaultProjectStatusStrings, ...strings };
    const parts = [[d.building.length, s.building.toLocaleLowerCase()], [d.waitsOnHim.length, d.waitsOnHim.length === 1 ? s.needsYou : s.needYou]]
        .filter(([n]) => n > 0).map(([n, word]) => `${n} ${word}`);
    const waiting = waiters(d, s).filter((w) => w.count > 0);
    for (const [index, w] of waiting.entries()) {
        if (compact && index > 0)
            break;
        const who = w.owner ? s.you : w.who ?? s.unnamed;
        parts.push(`${w.count} built, ${s.waitingOn(who)}`);
    }
    if (compact && waiting.length > 1)
        parts.push(s.moreWaiters(waiting.length - 1));
    if (!parts.length && d.notStarted)
        parts.push(`${d.notStarted} ${s.notStarted.toLocaleLowerCase()}`);
    return parts.join(" · ") || s.nothingOpen;
}
function closed(d, s) {
    const full = projectStatusClosedWords(d, s);
    const compact = projectStatusClosedWords(d, s, true);
    const words = full === compact ? esc(full) : `<span class="kit-pstatus__words-full">${esc(full)}</span><span class="kit-pstatus__words-compact">${esc(compact)}</span>`;
    return `<span class="kit-pstatus__words">${words}</span><span class="kit-pstatus__sep" aria-hidden="true"></span><span class="kit-pstatus__next-inline">${d.next ? `<span class="kit-pstatus__next-prefix">${esc(s.next)}:</span> ${esc(d.next.line)}` : esc(s.nothingNext)}</span>`;
}
/** The compact summary: worded counts and named waiters, with zeros omitted. */
export function projectStatusStrip(d, o = {}) {
    return `<span class="kit-pstatus__strip">${esc(countParts(d).join(" · ") || defaultProjectStatusStrings.nothingOpen)}</span>`;
}
function body(d, s, id, level, strip) {
    const h = `h${level + 1}`;
    const label = (text, at) => `<${h} class="kit-pstatus__label"${at ? ` id="${at}"` : ""}>${esc(text)}</${h}>`;
    const row = (mark, title, meta, href) => `<li><a class="kit-pstatus__row" href="${esc(href)}">${mark}<span class="kit-pstatus__title">${esc(title)}</span><span class="kit-pstatus__meta">${esc(meta)}</span></a></li>`;
    const quiet = !d.building.length && !d.shipped7d;
    const counts = [];
    const waitingRows = waiters(d, s).map((w) => {
        const content = `${w.owner ? eyeAt(18) : stepMark("waiting", 18)}<span class="kit-pstatus__waiting-label">${esc(s.waitingOn(w.owner ? s.you : w.who ?? s.unnamed))} <span class="kit-pstatus__waiting-why">(${esc(w.reason)})</span></span><span class="kit-pstatus__waiting-count">${esc(w.count)}</span>`;
        const attrs = `class="kit-pstatus__waiting-row" data-waits-on="${w.owner ? "owner" : "other"}"`;
        return `<li>${w.href ? `<a ${attrs} href="${esc(w.href)}">${content}</a>` : `<div ${attrs}>${content}</div>`}</li>`;
    }).join("");
    // A quiet project's line already says none shipped, so its Shipped count is left out rather than saying it twice.
    if (!quiet)
        counts.push(["shipped", stepMark("seen", 14), d.shipped7d ? String(d.shipped7d) : s.none]);
    if (d.notStarted)
        counts.push(["not-started", stepMark("todo", 14), String(d.notStarted)]);
    if (d.runsByItself)
        counts.push(["runs", loopMark(14), String(d.runsByItself)]);
    const names = { built: s.built, shipped: s.shipped, "not-started": s.notStarted, runs: s.runs };
    return [
        strip ? projectStatusStrip(d, { strings: s }) : "",
        quiet ? `<p class="kit-pstatus__quiet">${esc(s.quiet)}</p>` : "",
        d.waitsOnHim.length ? `<section class="kit-pstatus__group" data-group="waits" aria-labelledby="${id}-waits">${label(s.waits, `${id}-waits`)}<ul class="kit-pstatus__rows">${d.waitsOnHim.map((x) => row(eyeAt(18), x.title, `Needs you · ${x.age}`, x.href)).join("")}</ul></section>` : "",
        d.building.length ? `<section class="kit-pstatus__group" data-group="building" aria-labelledby="${id}-building">${label(s.building, `${id}-building`)}<ul class="kit-pstatus__rows">${d.building.map((x) => row(stepMark("checking", 18), x.title, `${x.who} · ${x.age}`, x.href)).join("")}</ul></section>` : "",
        waitingRows ? `<section class="kit-pstatus__group" data-group="built-waiting" aria-labelledby="${id}-built">${label(`${s.built} on ${waiters(d, s).map((w) => w.owner ? s.you : w.who ?? s.unnamed).join(", ")}`, `${id}-built`)}<ul class="kit-pstatus__rows">${waitingRows}</ul></section>` : "",
        counts.length ? `<dl class="kit-pstatus__counts">${counts.map(([k, mark, n]) => `<div data-count="${k}"><dt>${mark}${esc(names[k])}</dt><dd>${esc(n)}</dd></div>`).join("")}</dl>` : "",
        `<div class="kit-pstatus__next">${label(s.next)}${d.next ? `<p class="kit-pstatus__line">${esc(d.next.line)}</p><a class="kit-button" data-style="primary" data-size="touch" href="${esc(d.next.href)}">${esc(s.open)}</a>` : `<p class="kit-pstatus__line">${esc(s.nothingNext)}</p>`}</div>`,
    ].join("");
}
function head(d, s, id, level) {
    const lead = d.lead ? `${esc(d.lead.name)} · ${esc(d.lead.state)}` : esc(s.noLead);
    const when = d.lastActivity ? ` · <time datetime="${esc(d.lastActivity.at)}">${esc(s.lastActivity(d.lastActivity.age))}</time>` : "";
    return `<header class="kit-pstatus__head">${d.lead?.avatar ? `<span class="kit-pstatus__avatar" aria-hidden="true">${d.lead.avatar}</span>` : ""}<div class="kit-pstatus__who"><h${level} class="kit-pstatus__name" id="${id}-name">${esc(d.name)}</h${level}><p class="kit-pstatus__lead">${lead}${when}</p></div></header>`;
}
/**
 * The project status as markup, in one of its sizes. Every value is escaped except the lead's avatar, which is the
 * host's own drawing.
 */
export function projectStatusHtml(d, o = {}) {
    const s = { ...defaultProjectStatusStrings, ...o.strings };
    const size = o.size ?? "full";
    const id = esc(o.id ?? `pstatus-${d.space}`);
    const level = o.level ?? 3;
    if (size === "strip") {
        return `<div class="kit-pstatus" data-size="strip">${closed(d, s)}</div>`;
    }
    if (size === "fold") {
        return `<details class="kit-pstatus" data-size="fold"><summary class="kit-pstatus__summary"><span class="kit-pstatus__peek">${closed(d, s)}<span class="kit-pstatus__more" aria-hidden="true">${esc(s.more)}</span></span><span class="kit-pstatus__less">${esc(s.less)}</span></summary><div class="kit-pstatus__body">${head(d, s, id, level)}${body(d, s, id, level, true)}</div></details>`;
    }
    return `<section class="kit-pstatus" data-size="${size}" aria-labelledby="${id}-name">${head(d, s, id, level)}${body(d, s, id, level, true)}</section>`;
}
