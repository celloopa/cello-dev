import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useLayoutEffect, useRef } from "react";
import { clarifyResponse } from "./state.js";
import { useClarify } from "./useClarify.js";
import { Button } from "../button/Button.js";
import "../field/Field.css";
import "./ClarifyPrompt.css";
export const defaultClarifyStrings = {
    progress: (step, total) => `${step} of ${total}`,
    recommended: "Recommended",
    other: "Something else",
    otherLabel: "Your answer",
    skip: "Skip",
    back: "Back",
    next: "Next",
    send: "Send",
    sending: "Sending…",
    retry: "Retry",
    failed: "Could not send your answers. Try again.",
    answeredLabel: "Your answers",
    skipped: "Skipped",
};
export function ClarifyPrompt({ request, adapter, strings }) {
    const copy = { ...defaultClarifyStrings, ...strings };
    const { state, view, dispatch } = useClarify(request, adapter);
    const { question, options, draft } = view;
    const { phase, index } = state;
    const root = useRef(null);
    const group = useRef(null);
    const total = request.questions.length;
    const busy = phase === "sending";
    // A new question replaces what had focus, so focus moves to it, and to the prompt once the record shows.
    const hadFocus = !!root.current?.contains(root.current.ownerDocument.activeElement);
    const shown = useRef(index);
    useLayoutEffect(() => {
        const moved = shown.current !== index;
        shown.current = index;
        if (!hadFocus)
            return;
        if (moved)
            group.current?.focus();
        else if (!root.current?.contains(root.current.ownerDocument.activeElement))
            root.current?.focus();
    });
    const onKeyDown = (event) => {
        if (phase !== "asking" || event.altKey || event.ctrlKey || event.metaKey)
            return;
        if (event.target.matches("input[type=text], textarea"))
            return;
        const option = options[Number(event.key) - 1];
        if (!option)
            return;
        event.preventDefault();
        dispatch({ type: "toggle", optionId: option.id });
    };
    const onSubmit = (event) => {
        event.preventDefault();
        if (phase === "failed")
            dispatch({ type: "retry" });
        else
            dispatch({ type: "next" });
    };
    if (phase === "answered") {
        const { answers } = clarifyResponse(state);
        return (_jsx("section", { ref: root, className: "kit-clarify", "data-phase": phase, tabIndex: -1, "aria-label": copy.answeredLabel, children: _jsx("dl", { className: "kit-clarify__record", children: request.questions.map((item, at) => {
                    const answer = answers[at];
                    const picked = item.options.filter((option) => answer.optionIds?.includes(option.id)).map((option) => option.label);
                    const words = [...picked, ...(answer.text ? [answer.text] : [])].join(", ");
                    return (_jsxs("div", { children: [_jsx("dt", { children: item.text }), _jsx("dd", { children: answer.kind === "skipped" ? copy.skipped : words })] }, item.id));
                }) }) }));
    }
    const inputType = question.multiple ? "checkbox" : "radio";
    return (_jsx("section", { ref: root, className: "kit-clarify", "data-phase": phase, tabIndex: -1, "aria-busy": busy, onKeyDown: onKeyDown, children: _jsxs("form", { onSubmit: onSubmit, children: [_jsxs("fieldset", { ref: group, className: "kit-clarify__group", tabIndex: -1, children: [_jsxs("legend", { className: "kit-clarify__question", children: [total > 1 ? _jsx("span", { className: "kit-clarify__progress", children: copy.progress(index + 1, total) }) : null, question.text] }), options.map((option, at) => (_jsxs("label", { className: "kit-clarify__option", children: [_jsx("input", { type: inputType, name: question.id, checked: draft.optionIds.includes(option.id), onChange: () => dispatch({ type: "toggle", optionId: option.id }) }), _jsx("span", { className: "kit-clarify__key", "aria-hidden": "true", children: at + 1 }), _jsxs("span", { className: "kit-clarify__text", children: [option.label, at === 0 && option.recommended ? _jsxs("span", { className: "kit-clarify__mark", children: [" \u00B7 ", copy.recommended] }) : null, option.description ? _jsx("small", { children: option.description }) : null] })] }, option.id))), view.showOther ? (_jsxs("label", { className: "kit-clarify__option", children: [_jsx("input", { type: inputType, name: question.id, checked: draft.other, onChange: () => dispatch({ type: "toggleOther" }) }), _jsx("span", { className: "kit-clarify__text", children: copy.other })] })) : null, view.showText ? (_jsx("input", { type: "text", className: "kit-field__input kit-clarify__input", "aria-label": question.options.length === 0 ? question.text : copy.otherLabel, maxLength: 2000, value: draft.text, onChange: (event) => dispatch({ type: "text", text: event.target.value }) })) : null] }, question.id), _jsx("div", { className: "kit-clarify__status", role: "status", children: phase === "failed" ? copy.failed : busy ? copy.sending : "" }), _jsxs("div", { className: "kit-clarify__actions", children: [phase === "failed" ? (_jsx(Button, { type: "submit", variant: "primary", className: "kit-clarify__button", children: copy.retry })) : (_jsx(Button, { type: "submit", variant: "primary", className: "kit-clarify__button", disabled: !view.canContinue, children: busy ? copy.sending : view.isLast ? copy.send : copy.next })), view.canBack ? _jsx(Button, { variant: "secondary", className: "kit-clarify__button", onClick: () => dispatch({ type: "back" }), children: copy.back }) : null, _jsx(Button, { variant: "quiet", className: "kit-clarify__button", disabled: phase !== "asking", onClick: () => dispatch({ type: "skip" }), children: copy.skip })] })] }) }));
}
