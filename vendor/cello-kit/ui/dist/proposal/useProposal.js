import { useCallback, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { createProposalStore, viewOf } from "./state.js";
/** Binds the state core to React. A new id, revision or state from the host starts the card afresh. */
export function useProposal(proposal, adapter) {
    const latest = useRef(adapter);
    useLayoutEffect(() => {
        latest.current = adapter;
    });
    // eslint-disable-next-line -- the fields below are what makes it a different proposal
    const store = useMemo(() => createProposalStore(proposal, () => latest.current), [proposal.id, proposal.revision, proposal.state]);
    const state = useSyncExternalStore(store.subscribe, store.getState, store.getState);
    const can = { canDecide: adapter.canDecide, canUndo: adapter.canUndo && !!adapter.undo };
    return { state, view: viewOf(state, can), dispatch: useCallback(store.dispatch, [store]) };
}
