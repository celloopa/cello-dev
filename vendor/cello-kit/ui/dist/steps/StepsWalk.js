import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible";
import { Radio, RadioGroup } from "@ui-sdk/react/radio";
import { Button } from "../button/Button.js";
import { Card } from "../card/Card.js";
import { Field } from "../field/Field.js";
import { StepRecords, PendingSteps, StepReason } from "./StepRecords.js";
import { ownerOpen, needsOwner } from "./state.js";
import { StepMark } from "./StepMark.js";
import { stateWords, isDone, resumeAt, walkAnswer, walkStatus, walkSummary } from "./state.js";
export function StepsWalk({ data, onProgress, saveStep, saveNote, renderPhotoPicker, renderPhotos, titleAs: Title = "h3", id, className }) {
    const [card, setCard] = useState(data);
    const [walking, setWalking] = useState(false);
    const [at, setAt] = useState(() => resumeAt(data.steps));
    const [answer, setAnswer] = useState(null);
    const [note, setNote] = useState("");
    const [free, setFree] = useState(data.note ?? "");
    const [freeOpen, setFreeOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [actionState, setActionState] = useState();
    const root = useRef(null);
    const form = useRef(null);
    const heading = useRef(null);
    const pending = useRef(false);
    const step = card.steps[at];
    const locked = step && isDone(step);
    const ownerSteps = card.steps.filter((s) => s.kind !== "lead");
    const nextAt = card.steps.findIndex((s, i) => i > at && ownerOpen(s));
    const previousAt = card.steps.reduce((n, s, i) => i < at && s.kind !== "lead" ? i : n, -1);
    useEffect(() => { if (!walking) {
        setCard(data);
        setFree(data.note ?? "");
    } }, [data]);
    useEffect(() => {
        const warn = (event) => {
            if (pending.current)
                event.preventDefault();
        };
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, []);
    useEffect(() => { if (walking)
        root.current?.scrollIntoView({ block: "start" }); }, [walking]);
    if (!step)
        return null;
    const enter = (next, d = card) => {
        const s = d.steps[next];
        setAt(next);
        setAnswer(walkAnswer(s));
        setNote(s.response?.words ?? (s.by === "owner" ? s.words ?? "" : ""));
        setFreeOpen(false);
        setError("");
        pending.current = false;
        requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    };
    const keep = async (next) => {
        if (busy)
            return;
        if (form.current?.querySelector("[data-uploading]")) {
            setError("The photo is still uploading. Try again when it’s done.");
            return;
        }
        if ((answer === "differently" || answer === "stuck") && !note.trim()) {
            setError("Add a note saying what changed or where you stopped.");
            return;
        }
        if (note.length > 500 || free.length > 500) {
            setError("Keep each note to 500 characters or fewer.");
            return;
        }
        const before = card;
        const wasWalking = walking;
        let advanced = false;
        setBusy(true);
        setError("");
        try {
            let kept = card;
            const fields = new FormData(form.current);
            const previous = step.response?.words ?? (step.by === "owner" ? step.words ?? "" : "");
            const attachments = String(fields.get("attachments") ?? "");
            if (answer !== walkAnswer(step) || note !== previous || attachments) {
                fields.set("step", step.id);
                fields.set("answer", locked || answer === walkAnswer(step) ? "note" : answer ?? "note");
                fields.set("words", note);
                const noteOnly = fields.get("answer") === "note";
                const optimistic = { ...card, steps: card.steps.map((s) => s.id !== step.id ? s : noteOnly ? { ...s, response: { ...s.response, answered: s.response?.answered ?? false, words: note } } : { ...s, state: answer === "stuck" ? "stuck" : answer === "differently" || s.kind === "observable" ? "checking" : "said", by: "owner", words: note, response: { answered: true, differently: answer === "differently", words: note } }) };
                optimistic.needsOwner = optimistic.steps.some(ownerOpen);
                setActionState("pending");
                setCard(optimistic);
                onProgress?.(optimistic);
                // Leave stays visibly busy until every save confirms. Closing optimistically exposes
                // the start button while pending still vetoes the owner's next navigation click.
                if (next !== "leave")
                    enter(next, optimistic);
                advanced = true;
                kept = await saveStep(fields);
                setCard(kept);
                onProgress?.(kept);
                setActionState("confirmed");
            }
            if (saveNote && free.trim() && free !== (kept.note ?? "")) {
                try {
                    kept = await saveNote(free);
                    setCard(kept);
                }
                catch (err) {
                    setError(`Your step is kept. ${err instanceof Error ? err.message : "Couldn’t keep Anything else. Try again."}`);
                    setWalking(true);
                    setAt(at);
                    setAnswer(walkAnswer(kept.steps[at]));
                    setNote(kept.steps[at].response?.words ?? note);
                    setFreeOpen(true);
                    const group = root.current?.closest("[data-with-leads]");
                    if (group)
                        group.open = true;
                    pending.current = true;
                    return;
                }
            }
            pending.current = false;
            if (next === "leave") {
                setWalking(false);
                setFreeOpen(false);
            }
            else if (!advanced)
                enter(next, kept);
        }
        catch (err) {
            setCard(before);
            onProgress?.(before);
            setWalking(wasWalking);
            setAt(at);
            setAnswer(answer);
            setNote(note);
            setFree(free);
            setFreeOpen(freeOpen);
            setActionState("rolled-back");
            setError(err instanceof Error ? err.message : "Couldn’t keep your answer. Try again.");
        }
        finally {
            setBusy(false);
        }
    };
    const strip = _jsxs(_Fragment, { children: [_jsx("span", { className: "kit-steps__strip", children: card.steps.map((s, i) => _jsx(StepMark, { words: `Step ${card.steps.indexOf(s) + 1}: ${stateWords({ ...s, waitingOn: s.waitingOn ?? card.lead ?? "the lead" })}`, state: s.state, kind: s.kind, differently: !!s.response?.differently, current: walking ? i === at : ownerOpen(s) && i === resumeAt(card.steps) }, s.id)) }), _jsx("span", { className: "kit-steps__sr", children: card.steps.map((s, i) => `Step ${i + 1}: ${walkStatus(s)}${walking && i === at ? ", yours next" : ""}`).join("; ") })] });
    return _jsx(Card, { ref: root, as: "section", id: id, className: `kit-steps kit-walk${className ? ` ${className}` : ""}`, "aria-label": card.title, "data-open": walking ? "" : undefined, "data-walking": walking ? "" : undefined, "data-card": card.card, "data-step": walking ? step.id : undefined, "data-action-scope": "", "data-action-state": actionState, "data-live-hold": walking || busy ? "" : undefined, children: walking ? _jsxs(_Fragment, { children: [_jsxs("div", { className: "kit-walk__top", children: [_jsxs("span", { className: "kit-steps__label", children: ["Your step ", ownerSteps.findIndex((s) => s.id === step.id) + 1, " of ", ownerSteps.length] }), _jsx(Button, { size: "touch", variant: "quiet", loading: busy, onClick: () => void keep("leave"), children: "Leave \u00B7 answers kept" })] }), _jsx(Title, { className: "kit-steps__heading", children: _jsx("span", { className: "kit-steps__title", children: card.title }) }), strip, _jsx("p", { className: "kit-steps__sum", "aria-live": "polite", children: walkSummary(card) }), _jsxs("form", { ref: form, className: "kit-walk__form", onSubmit: (event) => { event.preventDefault(); void keep(nextAt < 0 ? "leave" : nextAt); }, children: [_jsx("h4", { className: "kit-walk__step", ref: heading, tabIndex: -1, children: step.text }), _jsx(StepReason, { step: step }), card.askedAgain?.stepId === step.id && _jsx("p", { className: "kit-steps__again", children: card.askedAgain.words }), _jsxs("p", { className: "kit-walk__status", children: [_jsx(StepMark, { state: step.state, kind: step.kind, differently: !!step.response?.differently }), _jsx("span", { children: walkStatus(step) })] }), step.guards && _jsx("p", { className: "kit-steps__guard", children: "A later step that can\u2019t be undone waits on this one." }), !locked && _jsx(RadioGroup, { "aria-label": "Your answer", value: answer ?? "", disabled: busy, onValueChange: (value) => { setAnswer(value); setError(""); pending.current = true; }, className: "kit-walk__answers", children: [['right', 'Looks right', step.kind === 'observable' ? 'the lead checks it' : 'only you can judge'], ['differently', 'Done, but differently', 'the lead reads your note'], ['stuck', 'Stuck here', 'the lead gets your note']].map(([value, label, hint]) => _jsxs(Radio, { value: value, "aria-label": label, className: "kit-walk__answer", "aria-describedby": `${id ?? card.ticket}-${value}-hint`, children: [_jsx(StepMark, { state: value === "stuck" ? "stuck" : value === "differently" || step.kind === "observable" ? "checking" : "said", kind: step.kind, differently: value === "differently" }), _jsxs("span", { children: [label, _jsx("span", { id: `${id ?? card.ticket}-${value}-hint`, className: "kit-walk__hint", children: hint })] })] }, value)) }), _jsx(Field, { kind: "multi", label: step.reason === "secret" ? "Note (optional, never the token)" : answer === "stuck" || answer === "differently" ? "Note" : "Note (optional)", placeholder: "Type or dictate", rows: 2, maxLength: 500, value: note, onChange: (e) => { setNote(e.target.value); pending.current = true; } }), _jsxs("div", { className: "kit-walk__photos", children: [renderPhotos?.(step), renderPhotoPicker && _jsx("span", { children: renderPhotoPicker(step) }, `${step.id}-${step.photos?.length ?? 0}`)] }), error && _jsx("p", { className: "kit-walk__error", role: "alert", children: error }), _jsxs("div", { className: "kit-walk__nav", children: [_jsx(Button, { size: "touch", disabled: busy || previousAt < 0, onClick: () => void keep(previousAt), children: "Back" }), _jsx(Button, { "data-action": "answer-step", size: "touch", variant: "primary", type: "submit", loading: busy, children: nextAt < 0 ? "Done for now" : "Next" })] }), _jsxs(Collapsible, { open: freeOpen, onOpenChange: setFreeOpen, className: "kit-walk__free", children: [_jsxs(CollapsibleTrigger, { className: "kit-walk__free-trigger", children: [_jsx("svg", { width: "14", height: "14", viewBox: "0 0 20 20", "aria-hidden": "true", children: _jsx("path", { d: freeOpen ? "M4 12L10 6L16 12" : "M4 8L10 14L16 8", fill: "none", stroke: "currentColor", strokeWidth: "2" }) }), "Anything else", _jsx("span", { className: "kit-walk__hint", children: "for what fits no step" })] }), _jsx(CollapsiblePanel, { children: _jsx(Field, { kind: "multi", label: "Anything else", placeholder: "Type or dictate", rows: 2, maxLength: 500, value: free, onChange: (e) => { setFree(e.target.value); pending.current = true; } }) })] })] })] }) : _jsxs(_Fragment, { children: [_jsx("span", { className: "kit-steps__label", children: card.where }), _jsx(Title, { className: "kit-steps__heading", children: _jsx("span", { className: "kit-steps__title", children: card.title }) }), strip, _jsx("p", { className: "kit-steps__sum", children: walkSummary(card) }), _jsx(StepRecords, { card: card, renderPhotos: renderPhotos }), _jsx(PendingSteps, { card: card, renderPhotos: renderPhotos }), card.askedAgain && _jsx("p", { className: "kit-steps__again", children: card.askedAgain.words }), error && _jsx("p", { className: "kit-walk__error", role: "alert", children: error }), card.note && _jsxs("p", { className: "kit-steps__note", children: ["Anything else: ", card.note] }), needsOwner(card) ? _jsx(Button, { "data-walk-start": "", size: "touch", variant: "primary", onClick: () => { setWalking(true); enter(resumeAt(card.steps)); }, children: "Walk me through it" }) : _jsx("p", { className: "kit-steps__note", children: card.card === "checked" ? "Done. Answers kept." : "With the lead · answers kept" })] }) });
}
