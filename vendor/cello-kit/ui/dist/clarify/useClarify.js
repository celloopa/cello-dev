import { useCallback, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { clarifyView, createClarifyStore } from "./state.js";
/** Binds the state core to React. A new request id starts the prompt afresh. */
export function useClarify(request, adapter) {
    const latest = useRef(adapter);
    useLayoutEffect(() => {
        latest.current = adapter;
    });
    // eslint-disable-next-line -- the id is what makes it a different request
    const store = useMemo(() => createClarifyStore(request, () => latest.current), [request.id]);
    const state = useSyncExternalStore(store.subscribe, store.getState, store.getState);
    return { state, view: clarifyView(state), dispatch: useCallback(store.dispatch, [store]) };
}
