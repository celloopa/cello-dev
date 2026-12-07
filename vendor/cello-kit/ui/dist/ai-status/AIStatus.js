import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useLayoutEffect, useRef } from "react";
import { aiStatusView } from "./state.js";
import { Button } from "../button/Button.js";
import "./AIStatus.css";
const couldNotFinish = () => "Couldn't finish. Nothing was changed.";
export const defaultAIStatusStrings = {
    waiting: "Thinking…",
    streaming: "Writing…",
    done: "Done",
    failure: {
        notSignedIn: () => "AI isn't signed in.",
        signInExpired: () => "AI's sign-in expired.",
        limitReached: () => "The AI limit is used up.",
        overCap: () => "This app's AI limit is used up.",
        busy: () => "AI is busy right now.",
        offline: () => "Couldn't reach AI. Nothing was changed.",
        timeout: () => "That took too long. Nothing was changed.",
        badShape: couldNotFinish,
        aiOff: () => "AI is off. You can still do this by hand.",
        failed: couldNotFinish,
    },
    stop: "Stop",
    retry: "Retry",
    signIn: "Sign in",
};
export function AIStatus({ state, onStop, onRetry, onSignIn, strings, renderWorking }) {
    const copy = { ...defaultAIStatusStrings, ...strings };
    const { status, button } = aiStatusView(state);
    const root = useRef(null);
    const handlers = { stop: onStop, retry: onRetry, signIn: onSignIn };
    const handler = button && handlers[button];
    // The pressed button can go away. Focus stays here rather than falling to <body>.
    const hadFocus = !!root.current?.contains(root.current.ownerDocument.activeElement);
    useLayoutEffect(() => {
        const el = root.current;
        if (el && hadFocus && !el.contains(el.ownerDocument.activeElement))
            el.focus();
    });
    const working = status === "waiting" || status === "streaming";
    const line = state.failure
        ? copy.failure[state.failure.kind](state.failure)
        : working
            ? state.stage ?? copy[status]
            : status === "done" ? copy.done : "";
    return (_jsxs("div", { ref: root, className: "kit-ai-status", "data-status": status, tabIndex: -1, "aria-busy": working, children: [_jsx("span", { "aria-hidden": "true", className: "kit-ai-status__dot" }), _jsx("span", { className: "kit-ai-status__line", role: "status", children: working && renderWorking ? renderWorking({ status, stage: state.stage, line }) : line }), button && handler ? _jsx(Button, { variant: "quiet", className: "kit-ai-status__button", onClick: handler, children: copy[button] }) : null] }));
}
