export const initialState = (proposal) => ({ proposal, phase: "idle" });
const start = (state, action) => ({ proposal: state.proposal, phase: "deciding", action });
/** Pure. An event the current state or capabilities don't allow returns the same state object. */
export function reduce(state, event, can) {
    switch (event.type) {
        case "keep":
        case "reject":
            if (state.phase !== "idle" || state.proposal.state !== "pending" || !can.canDecide)
                return state;
            return start(state, event.type);
        case "undo":
            if (state.phase !== "idle" || !can.canUndo)
                return state;
            if (state.proposal.state !== "kept" && state.proposal.state !== "rejected")
                return state;
            return start(state, "undo");
        case "retry":
            return state.phase === "failed" && state.action ? start(state, state.action) : state;
        case "resolved":
            if (state.phase !== "deciding" || event.proposal.id !== state.proposal.id)
                return state;
            return initialState(event.proposal);
        case "failed":
            if (state.phase !== "deciding")
                return state;
            return { ...state, phase: "failed", error: event.error };
        case "markStale":
            // In flight, the host's answer decides; a failed attempt can't be retried against an old revision.
            if (state.phase === "deciding" || state.proposal.state !== "pending")
                return state;
            return initialState({ ...state.proposal, state: "stale" });
    }
}
/** The one mapping from state to the Figma variants. */
export function viewOf({ proposal, phase }, can) {
    const showEvidence = proposal.state !== "rejected";
    if (phase === "failed")
        return { status: "failed", buttons: ["retry"], showEvidence };
    if (phase === "deciding") {
        return { status: "deciding", buttons: proposal.state === "pending" ? ["keep", "reject"] : ["undo"], showEvidence };
    }
    if (proposal.state === "pending") {
        return can.canDecide
            ? { status: "pending", buttons: ["keep", "reject"], showEvidence }
            : { status: "read-only", buttons: [], showEvidence };
    }
    const undoable = (proposal.state === "kept" || proposal.state === "rejected") && can.canUndo;
    return { status: proposal.state, buttons: undoable ? ["undo"] : [], showEvidence };
}
/** Runs the reducer and the adapter call each accepted action needs. `adapter` is a getter, so it can change. */
export function createProposalStore(proposal, adapter) {
    let state = initialState(proposal);
    const listeners = new Set();
    const request = async (action) => {
        const host = adapter();
        const id = state.proposal.id;
        try {
            const next = action === "undo" ? await requireUndo(host)(id) : await host.decide(id, action);
            dispatch({ type: "resolved", proposal: next });
        }
        catch (error) {
            dispatch({ type: "failed", error });
        }
    };
    function dispatch(event) {
        const next = reduce(state, event, adapter());
        if (next === state)
            return;
        const began = state.phase !== "deciding" && next.phase === "deciding";
        state = next;
        for (const listener of listeners)
            listener();
        if (began)
            void request(next.action);
    }
    return {
        getState: () => state,
        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        dispatch,
    };
}
function requireUndo(host) {
    if (!host.undo)
        throw new Error("this host has no undo");
    return host.undo.bind(host);
}
