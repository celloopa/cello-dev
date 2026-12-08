export const defaultStepsStrings = {
    done: { seen: "lead saw it", said: "you confirmed", skip: "not needed" },
    stateName: { todo: "To do", checking: "Lead is checking", seen: "Seen by the lead", said: "You confirmed it", stuck: "You marked it stuck", missing: "Comes later", waiting: "Waiting on the lead", skip: "Not needed", again: "Asked again" },
    eyesTodo: "Needs you · only you can check this",
    eyesSaid: "You confirmed it",
    onlyYou: "Only you can check this",
    notThere: (w) => `Comes later: ${w}`,
    leadReading: (photo) => (photo ? "Lead: reading your photo." : "Lead: reading your line."),
    looksRight: "Looks right",
    stuckHere: "Stuck here",
    addLineOrPhoto: "Add a line or photo",
    addToStep: "Add to this step",
    lineLabel: "One line: what happens",
    linePlaceholder: "One line: what happens",
    moreLinePlaceholder: "Another line (optional)",
    send: "Send",
    sending: "Sending…",
    cancel: "Cancel",
    ask: (lead) => `Ask ${lead ?? "the lead"} to check`,
    asked: (lead) => `You asked ${lead ?? "the lead"} to check.`,
    notNow: "Not now — it comes back",
    parked: "Not now. It comes back tomorrow.",
    checked: "Checked. Every step the lead could see, it saw; you confirmed the rest.",
    closedWord: { stuck: "Stuck", checked: "Checked" },
    guards: "A later step that can't be undone waits on this one.",
    yoursNext: "yours next",
    photoOf: "Your photo of the step",
};
export const ownerAnswered = (s) => s.kind !== "lead" && s.state !== "again" && s.state !== "stuck" && (isDone(s) || !!s.response?.answered || (s.state === "checking" && s.by === "owner"));
export const ownerOpen = (s) => s.kind !== "lead" && !ownerAnswered(s) && ["todo", "stuck", "again"].includes(s.state);
export const needsOwner = (d) => d.needsOwner ?? d.steps.some(ownerOpen);
const DONE = new Set(["seen", "said", "skip"]);
export const isDone = (s) => DONE.has(s.state);
/** The one step open for him next: the stuck one if any, else the first not finished. */
export function currentStep(steps) {
    const yours = steps.filter((s) => s.kind !== "lead" && !s.response?.answered);
    return yours.find((s) => s.state === "stuck")?.id ?? yours.find((s) => s.state === "todo" || s.state === "again")?.id ?? null;
}
/** A step's state in words, for a screen reader and a fold's label. */
export const stateWords = (s, t = defaultStepsStrings) => s.state === "waiting" && s.waitingOn ? `Waiting on ${s.waitingOn}` : s.response?.differently ? (isDone(s) ? "Done differently. Lead read it." : "Done differently. Lead: reading your note.") : s.kind === "eyes" && s.state === "todo" ? t.eyesTodo : s.kind === "eyes" && s.state === "said" ? t.eyesSaid : t.stateName[s.state];
const list = (n) => (n.length === 1 ? `${n[0]}` : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
/**
 * The card's summary as sentences, not counts: "Stuck on step 5. 1 waiting on someone else. 4 of 8 done." What
 * matters most comes first: stuck, then checked, missing, the lead checking, waiting, and how far it is.
 */
export function summary(d) {
    const at = (pick) => d.steps.flatMap((s, i) => (pick(s) ? [i + 1] : []));
    const out = [];
    if (d.card === "checked")
        return "Checked. Nothing left to do.";
    const stuck = at((s) => s.state === "stuck");
    if (stuck.length)
        out.push(`Stuck on ${stuck.length === 1 ? "step" : "steps"} ${list(stuck)}.`);
    const missing = at((s) => s.state === "missing");
    if (missing.length)
        out.push(`The lead didn't find ${missing.length === 1 ? "step" : "steps"} ${list(missing)}.`);
    const checking = at((s) => s.state === "checking");
    if (checking.length)
        out.push(`The lead is checking ${checking.length === 1 ? "step" : "steps"} ${list(checking)}.`);
    const waiting = at((s) => s.state === "waiting").length;
    if (waiting)
        out.push(`${waiting} waiting on someone else.`);
    const done = d.steps.filter(isDone).length;
    out.push(done ? `${done} of ${d.steps.length} done.` : `${plural(d.steps.length, "step", "steps")}, none done yet.`);
    return out.join(" ");
}
/** The closed row's one word: Stuck, Checked, or where and how long. */
export function closedWord(d, t = defaultStepsStrings) {
    if (d.card === "stuck")
        return { word: t.closedWord.stuck, tone: "danger" };
    if (d.card === "checked")
        return { word: t.closedWord.checked, tone: "muted" };
    return { word: d.where ?? "", tone: "muted" };
}
/** The rows of the open card. A step he unfolded (expanded) opens too, without controls when it's done. */
export function rows(d, expanded = new Set(), t = defaultStepsStrings) {
    const cur = currentStep(d.steps);
    return d.steps.map((step, index) => {
        const current = step.id === cur;
        if ((ownerAnswered(step) || !step.open) && !expanded.has(step.id)) {
            return { kind: "fold", step, index, current, done: DONE.has(step.state) ? (step.response?.differently ? "lead read your note" : t.done[step.state]) : null };
        }
        const stuck = step.state === "stuck";
        let note = step.words ?? null;
        if (stuck)
            note = step.words ? `“${step.words}”` : null;
        if (step.response?.differently)
            note = stateWords(step, t);
        if (step.state === "missing")
            note = t.notThere(step.words ?? "");
        if (!note && step.state === "todo" && step.kind === "eyes")
            note = t.onlyYou;
        const controls = step.kind === "lead" || ownerAnswered(step) ? [] : stuck ? ["add"]
            : DONE.has(step.state) || step.state === "waiting" ? []
                : step.kind === "eyes" ? ["looks", "stuck"] : ["stuck"];
        return { kind: "open", step, index, note, danger: stuck, reading: stuck ? t.leadReading(!!step.photos?.length) : null, controls, current };
    });
}
/** The card's own actions: ask the lead to check while a step the lead can see is open, Not now until it's checked. */
export function cardActions(d) {
    if (d.card === "checked")
        return { ask: false, notNow: false };
    const leadCanSee = d.steps.some((s) => s.kind === "observable" && s.state !== "seen" && s.state !== "skip");
    return { ask: leadCanSee, notNow: d.card !== "parked" };
}
/** What a screen reader hears for the strip of marks: each step's state, and which is his next. */
export function spoken(d, t = defaultStepsStrings) {
    const cur = currentStep(d.steps);
    return `${d.steps.map((s, i) => `Step ${i + 1}: ${stateWords(s, t).toLowerCase()}${s.id === cur ? `, ${t.yoursNext}` : ""}`).join("; ")}.`;
}
export const initialUi = () => ({ form: null, sending: null, expanded: new Set() });
/**
 * Pure. An event the state doesn't allow returns the same object: nothing opens or sends while a write is in flight,
 * and a form opens only on a step that isn't done.
 */
export function reduceUi(s, e, d) {
    switch (e.type) {
        case "openForm": {
            const step = d.steps.find((x) => x.id === e.step);
            if (s.sending || !step || isDone(step))
                return s;
            return { ...s, form: e.step };
        }
        case "closeForm":
            return s.form && !s.sending ? { ...s, form: null } : s;
        case "send":
            return s.sending ? s : { ...s, sending: e.action };
        case "settled":
            return s.sending ? { ...s, sending: null } : s;
        case "toggle": {
            const next = new Set(s.expanded);
            if (next.has(e.step))
                next.delete(e.step);
            else
                next.add(e.step);
            return { ...s, expanded: next };
        }
    }
}
/** Whether a live update may redraw the card now: not while a form is open or a write is in flight. */
export const holdsLive = (s) => s.form !== null || s.sending !== null;
export function walkAnswer(s) {
    if (s.response?.differently)
        return "differently";
    if (s.response?.answered || s.by === "owner" && (s.state === "said" || s.state === "stuck"))
        return s.state === "stuck" ? "stuck" : "right";
    return isDone(s) ? "right" : null;
}
export function resumeAt(steps) {
    const unanswered = steps.findIndex((s) => ownerOpen(s) && !walkAnswer(s));
    const i = unanswered >= 0 ? unanswered : steps.findIndex(ownerOpen);
    return i < 0 ? Math.max(0, steps.reduce((n, s, i) => s.kind !== "lead" ? i : n, -1)) : i;
}
export function walkStatus(s) {
    if (s.response?.differently)
        return isDone(s) ? "Done differently. Lead read it." : "Done differently. Lead: reading your note.";
    if (s.state === "checking")
        return "You said it looks right. Lead: checking it.";
    if (s.state === "seen")
        return "Lead saw it.";
    if (s.state === "said")
        return "You confirmed it.";
    if (s.state === "stuck")
        return "Lead: reading your note.";
    if (s.state === "missing")
        return `Comes later: ${s.words ?? "the lead is looking"}`;
    if (s.state === "waiting")
        return `Waiting on ${s.waitingOn ?? s.words ?? "the lead"}`;
    if (s.state === "skip")
        return "Not needed.";
    return s.kind === "eyes" ? "Only you can check this" : "The lead checks this one: your tap asks it to look.";
}
export function walkSummary(d) {
    if (d.steps.some((s) => s.kind === "lead") || d.needsOwner !== undefined) {
        const lead = d.steps.filter((s) => s.kind === "lead" && isDone(s)).length;
        const yours = d.steps.filter(ownerOpen).length;
        return `${lead ? `${d.lead ?? "The lead"} did ${lead}. ` : ""}${yours ? `${yours} for you.` : "Nothing for you yet."}`;
    }
    const done = d.steps.filter(isDone).length;
    const lead = d.steps.filter((s) => s.state === "checking").length;
    return `${done} of ${d.steps.length} done${lead ? ` · ${lead} with the lead` : ""}`;
}
