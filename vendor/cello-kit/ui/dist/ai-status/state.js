export const initialAIStatus = { phase: "idle" };
const inFlight = (state) => state.phase === "waiting" || state.phase === "streaming";
const failed = (failure) => ({ phase: "failed", failure });
function onStream(state, event) {
    if ("reset" in event)
        return { phase: "waiting" };
    if ("s" in event)
        return { ...state, stage: event.s };
    if ("t" in event)
        return event.t === "" || state.phase === "streaming" ? state : { ...state, phase: "streaming" };
    if ("error" in event)
        return failed({ kind: event.kind ?? "failed", message: event.error });
    return { phase: "done" };
}
/** Pure. Events that arrive after a call has ended return the same state object. */
export function reduceAIStatus(state, event) {
    switch (event.type) {
        case "start":
            return { phase: "waiting" };
        case "stream":
            return inFlight(state) ? onStream(state, event.event) : state;
        case "closed":
            return inFlight(state) ? failed({ kind: "offline", message: "The reply was cut off." }) : state;
        case "failed":
            return inFlight(state) ? failed(event.failure) : state;
        case "stop":
            return inFlight(state) ? initialAIStatus : state;
    }
}
const byKind = {
    notSignedIn: { status: "signed-out", button: "signIn" },
    signInExpired: { status: "signed-out", button: "signIn" },
    limitReached: { status: "limit-reached" },
    overCap: { status: "limit-reached" },
    aiOff: { status: "ai-off" },
    busy: { status: "busy", button: "retry" },
    offline: { status: "failed", button: "retry" },
    timeout: { status: "failed", button: "retry" },
    badShape: { status: "failed", button: "retry" },
    failed: { status: "failed" },
};
/** The one mapping from state to the Figma variants, and to the one next step each failure allows. */
export function aiStatusView({ phase, failure }) {
    if (phase === "failed" && failure)
        return byKind[failure.kind];
    if (phase === "streaming")
        return { status: "streaming", button: "stop" };
    return { status: phase === "failed" ? "failed" : phase };
}
