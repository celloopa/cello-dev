import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useReducer, useState } from "react";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible";
import { Card } from "../card/Card.js";
import { Button } from "../button/Button.js";
import { Field } from "../field/Field.js";
import { StepRecords, StepReason, StepProof } from "./StepRecords.js";
import { isDone, ownerAnswered } from "./state.js";
import { StepsWalk } from "./StepsWalk.js";
import { StepMark } from "./StepMark.js";
import { walkSummary, cardActions, closedWord, defaultStepsStrings, stateWords, holdsLive, initialUi, reduceUi, rows, spoken, } from "./state.js";
import "./StepsList.css";
const hiddenFields = (h) => Object.entries(h ?? {}).map(([name, value]) => _jsx("input", { type: "hidden", name: name, value: value }, name));
function Strip({ data, t }) {
    const cur = rows(data, new Set(), t).find((r) => r.current)?.step.id;
    return _jsxs(_Fragment, { children: [_jsx("span", { className: "kit-steps__strip", children: data.steps.map((s) => _jsx(StepMark, { words: `Step ${data.steps.indexOf(s) + 1}: ${stateWords({ ...s, waitingOn: s.waitingOn ?? data.lead ?? "the lead" })}`, state: s.state, kind: s.kind, differently: !!s.response?.differently, current: s.id === cur, fresh: !!s.fresh }, s.id)) }), _jsx("span", { className: "kit-steps__sr", children: spoken(data, t) })] });
}
/** The single steps card. Its class is `kit-steps`; data-card carries the card's state, data-open whether it's open. */
export function StepsList({ data, onProgress, forms, saveStep, saveNote, defaultOpen = false, collapsible = true, strings, titleAs = "h3", renderPhotos, renderPhotoPicker, id, className }) {
    const t = { ...defaultStepsStrings, ...strings };
    // A step button is named by its visible text (axe label-content-name-mismatch); its number and state are its description.
    const uid = useId();
    const [ui, dispatch] = useReducer((s, e) => reduceUi(s, e, data), undefined, initialUi);
    const [open, setOpen] = useState(defaultOpen || !collapsible);
    const [waitNote, setWaitNote] = useState(false);
    // Back from the next page (the browser's cache): the post went, so the card can be tapped again.
    useEffect(() => {
        const back = () => dispatch({ type: "settled" });
        window.addEventListener("pageshow", back);
        return () => window.removeEventListener("pageshow", back);
    }, []);
    const Title = titleAs;
    const word = closedWord(data, t);
    const actions = cardActions(data);
    const busy = ui.sending !== null;
    const send = (action) => (e) => {
        if (busy) {
            e.preventDefault();
            return;
        }
        if (e.currentTarget.querySelector("[data-uploading]")) {
            e.preventDefault();
            setWaitNote(true);
            return;
        }
        dispatch({ type: "send", action });
    };
    const sendingThis = (a) => !!ui.sending && ui.sending.type === a.type && ("step" in a ? "step" in ui.sending && ui.sending.step === a.step : true);
    const stuckForm = (s) => {
        const adding = s.state === "stuck";
        const action = { type: "stuck", step: s.id };
        return _jsxs("form", { className: "kit-steps__form", method: "post", action: forms.step, onSubmit: send(action), children: [hiddenFields(forms.hidden), _jsx("input", { type: "hidden", name: "step", value: s.id }), _jsx("input", { type: "hidden", name: "state", value: "stuck" }), _jsx("span", { className: "kit-steps__label", "data-tone": "danger", children: adding ? t.addToStep : t.stuckHere }), _jsx(Field, { kind: "multi", rows: 2, label: t.lineLabel, name: "words", maxLength: 500, autoComplete: "off", required: !adding, placeholder: adding ? t.moreLinePlaceholder : t.linePlaceholder, autoFocus: true }), renderPhotoPicker?.(s), waitNote && _jsx("p", { className: "kit-steps__note", role: "status", children: "The photo is still uploading; send again when it's done." }), _jsxs("div", { className: "kit-steps__line", children: [_jsx(Button, { type: "submit", variant: "primary", size: "touch", loading: sendingThis(action), children: sendingThis(action) ? t.sending : t.send }), _jsx(Button, { size: "touch", disabled: busy, onClick: () => { setWaitNote(false); dispatch({ type: "closeForm" }); }, children: t.cancel })] })] });
    };
    const row = (r) => {
        const s = r.step;
        const label = `Step ${r.index + 1}, ${stateWords(s, t)}: ${s.text}`;
        if (r.kind === "fold") {
            return _jsxs("li", { className: "kit-steps__step", "data-fold": "", children: [_jsxs("button", { type: "button", className: "kit-steps__fold", "aria-expanded": "false", "aria-describedby": `${uid}-${s.id}`, onClick: () => dispatch({ type: "toggle", step: s.id }), children: [_jsx("span", { className: "kit-steps__mcol", children: _jsx(StepMark, { state: s.state, kind: s.kind, differently: !!s.response?.differently, size: 14, current: r.current, fresh: !!s.fresh }) }), _jsxs("span", { className: "kit-steps__ftext", children: [s.text, ownerAnswered(s) ? `: ${s.response?.words || s.words || "Looks right"}` : ""] }), r.done && _jsx("span", { className: "kit-steps__fdone", children: r.done })] }), _jsxs("span", { className: "kit-steps__sr", id: `${uid}-${s.id}`, children: [label, "."] })] }, s.id);
        }
        const formHere = ui.form === s.id && !!forms;
        const unfolded = !s.open;
        const head = _jsxs(_Fragment, { children: [_jsx("span", { className: "kit-steps__mcol", children: _jsx(StepMark, { state: s.state, kind: s.kind, differently: !!s.response?.differently, current: r.current, fresh: !!s.fresh }) }), _jsxs("span", { className: "kit-steps__body", children: [_jsx("span", { className: "kit-steps__stitle", children: s.text }), _jsxs("span", { className: "kit-steps__note", children: [stateWords({ ...s, waitingOn: s.waitingOn ?? data.lead ?? "the lead" }, t), r.current ? ` · ${t.yoursNext}` : ""] }), r.note && _jsx("span", { className: "kit-steps__note", "data-tone": r.danger ? "danger" : undefined, children: r.note }), s.guards && s.state !== "seen" && s.state !== "skip" && _jsx("span", { className: "kit-steps__guard", children: t.guards })] })] });
        return _jsxs("li", { className: "kit-steps__step", "data-state": s.state, children: [unfolded
                    ? _jsxs(_Fragment, { children: [_jsx("button", { type: "button", className: "kit-steps__toggle", "aria-expanded": "true", "aria-describedby": `${uid}-${s.id}`, onClick: () => dispatch({ type: "toggle", step: s.id }), children: head }), _jsxs("span", { className: "kit-steps__sr", id: `${uid}-${s.id}`, children: [label, "."] })] })
                    : _jsx("div", { className: "kit-steps__toggle", role: "group", "aria-label": label, children: head }), _jsx(StepReason, { step: s }), s.kind === "lead" && _jsx(StepProof, { step: s, renderPhotos: (step) => renderPhotos?.(step.photos ?? [], step) }), (r.reading || (forms && r.controls.length) || formHere) && _jsxs("div", { className: "kit-steps__extra", children: [s.state === "stuck" && _jsxs("div", { className: "kit-steps__stuck", children: [!!s.photos?.length && _jsx("div", { className: "kit-steps__photos", children: renderPhotos?.(s.photos, s) }), _jsxs("div", { className: "kit-steps__side", children: [r.reading && _jsx("span", { className: "kit-steps__note", children: r.reading }), forms && !formHere && r.controls.includes("add") && _jsx(Button, { size: "compact", disabled: busy, onClick: () => dispatch({ type: "openForm", step: s.id }), children: t.addLineOrPhoto })] })] }), forms && !formHere && (r.controls.includes("looks") || r.controls.includes("stuck")) && _jsxs("div", { className: "kit-steps__line", children: [r.controls.includes("looks") && _jsxs("form", { method: "post", action: forms.step, onSubmit: send({ type: "said", step: s.id }), children: [hiddenFields(forms.hidden), _jsx("input", { type: "hidden", name: "step", value: s.id }), _jsx("input", { type: "hidden", name: "state", value: "said" }), _jsx(Button, { type: "submit", size: "compact", disabled: busy && !sendingThis({ type: "said", step: s.id }), loading: sendingThis({ type: "said", step: s.id }), children: t.looksRight })] }), r.controls.includes("stuck") && _jsx(Button, { size: "compact", disabled: busy, onClick: () => dispatch({ type: "openForm", step: s.id }), children: t.stuckHere })] }), formHere && stuckForm(s)] })] }, s.id);
    };
    const head = _jsxs(_Fragment, { children: [_jsx(Strip, { data: data, t: t }), _jsx(Title, { className: "kit-steps__heading", children: _jsx("span", { className: "kit-steps__title", children: data.title }) })] });
    const meta = [data.lead, data.where].filter(Boolean).join(" · ");
    const body = _jsxs("div", { className: "kit-steps__open", children: [_jsx("p", { className: "kit-steps__sum", children: walkSummary(data) }), meta && _jsxs("span", { className: "kit-steps__label", children: [meta, data.card === "parked" ? " · not now" : ""] }), _jsx(StepRecords, { card: data, renderPhotos: (step) => renderPhotos?.(step.photos ?? [], step) }), data.askedAgain && _jsx("p", { className: "kit-steps__again", children: data.askedAgain.words }), _jsx("ol", { className: "kit-steps__steps", children: rows(data, ui.expanded, t).filter((r) => !(r.step.kind === "lead" && isDone(r.step)) && !ownerAnswered(r.step)).map(row) }), data.card === "checked" && _jsx("p", { className: "kit-steps__note", children: t.checked }), data.card === "parked" && _jsx("p", { className: "kit-steps__note", children: t.parked }), data.asked && data.card !== "checked" && _jsx("p", { className: "kit-steps__note", role: "status", children: t.asked(data.lead) }), forms && (actions.ask && forms.ask || actions.notNow && forms.park) && _jsxs("div", { className: "kit-steps__actions", children: [actions.ask && forms.ask && _jsxs("form", { className: "kit-steps__main", method: "post", action: forms.ask, onSubmit: send({ type: "ask" }), children: [hiddenFields(forms.hidden), _jsx(Button, { type: "submit", variant: "primary", size: "touch", disabled: busy && !sendingThis({ type: "ask" }), loading: sendingThis({ type: "ask" }), children: t.ask(data.lead) })] }), actions.notNow && forms.park && _jsxs("form", { className: "kit-steps__alt", method: "post", action: forms.park, onSubmit: send({ type: "park" }), children: [hiddenFields(forms.hidden), _jsx(Button, { type: "submit", size: "touch", disabled: busy && !sendingThis({ type: "park" }), loading: sendingThis({ type: "park" }), children: t.notNow })] })] })] });
    if (saveStep)
        return _jsx(StepsWalk, { onProgress: onProgress, data: data, saveStep: saveStep, saveNote: saveNote, titleAs: titleAs, id: id, className: className, renderPhotos: (step) => renderPhotos?.(step.photos ?? [], step), renderPhotoPicker: renderPhotoPicker });
    const rootProps = {
        id, className: className ? `kit-steps ${className}` : "kit-steps", as: "section",
        "aria-label": data.title, "data-open": open ? "" : undefined, "data-live-hold": holdsLive(ui) ? "" : undefined,
    };
    if (!collapsible)
        return _jsxs(Card, { ...rootProps, "data-card": data.card, children: [_jsx("div", { className: "kit-steps__head", children: head }), body] });
    return _jsx(Card, { ...rootProps, "data-card": data.card, children: _jsxs(Collapsible, { open: open, onOpenChange: (next) => { if (!holdsLive(ui))
                setOpen(next); }, children: [_jsxs("div", { className: "kit-steps__top", children: [_jsx(Strip, { data: data, t: t }), !open && word.word && _jsx("span", { className: "kit-steps__label", "data-tone": word.tone === "danger" ? "danger" : undefined, children: word.word })] }), _jsx(Title, { className: "kit-steps__heading", children: _jsx(CollapsibleTrigger, { className: "kit-steps__trigger", children: _jsx("span", { className: "kit-steps__title", children: data.title }) }) }), _jsx(CollapsiblePanel, { children: body })] }) });
}
