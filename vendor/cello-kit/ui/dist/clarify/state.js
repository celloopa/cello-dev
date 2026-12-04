const empty = { optionIds: [], other: false, text: "", skipped: false };
export const initialClarifyState = (request) => ({ request, phase: "asking", index: 0, drafts: {} });
export const allowsOther = (question) => question.options.length === 0 || question.allowOther !== false;
const draftOf = (state, question) => state.drafts[question.id] ?? empty;
/** Recommended first; only the first one marked counts. */
export function orderedOptions(question) {
    const top = question.options.find((option) => option.recommended);
    return top ? [top, ...question.options.filter((option) => option !== top)] : question.options;
}
const hasAnswer = (question, draft) => draft.optionIds.length > 0 || ((draft.other || question.options.length === 0) && draft.text.trim() !== "");
function advance(state) {
    return state.index + 1 < state.request.questions.length ? { ...state, index: state.index + 1 } : { ...state, phase: "sending" };
}
/** Pure. An event the current state doesn't allow returns the same state object. */
export function reduceClarify(state, event) {
    if (event.type === "retry")
        return state.phase === "failed" ? { ...state, phase: "sending", error: undefined } : state;
    if (event.type === "resolved")
        return state.phase === "sending" ? { ...state, phase: "answered" } : state;
    if (event.type === "failed")
        return state.phase === "sending" ? { ...state, phase: "failed", error: event.error } : state;
    if (state.phase !== "asking")
        return state;
    const question = state.request.questions[state.index];
    const draft = draftOf(state, question);
    const put = (next) => ({
        ...state,
        drafts: { ...state.drafts, [question.id]: { ...draft, ...next, skipped: false } },
    });
    switch (event.type) {
        case "toggle": {
            if (!question.options.some((option) => option.id === event.optionId))
                return state;
            if (!question.multiple)
                return put({ optionIds: [event.optionId], other: false });
            const has = draft.optionIds.includes(event.optionId);
            return put({ optionIds: has ? draft.optionIds.filter((id) => id !== event.optionId) : [...draft.optionIds, event.optionId] });
        }
        case "toggleOther":
            if (!allowsOther(question))
                return state;
            if (!question.multiple)
                return put({ optionIds: [], other: true });
            return put({ other: !draft.other });
        case "text":
            return allowsOther(question) ? put({ text: event.text }) : state;
        case "next":
            return hasAnswer(question, draft) ? advance(state) : state;
        case "back":
            return state.index > 0 ? { ...state, index: state.index - 1 } : state;
        case "skip":
            return advance({ ...state, drafts: { ...state.drafts, [question.id]: { ...empty, skipped: true } } });
    }
}
/** One answer per question, in order. */
export function clarifyResponse(state) {
    const answers = state.request.questions.map((question) => {
        const draft = draftOf(state, question);
        if (draft.skipped || !hasAnswer(question, draft))
            return { questionId: question.id, kind: "skipped" };
        const text = draft.other || question.options.length === 0 ? draft.text.trim() : "";
        return {
            questionId: question.id,
            kind: "answered",
            ...(draft.optionIds.length > 0 ? { optionIds: draft.optionIds } : {}),
            ...(text ? { text } : {}),
        };
    });
    return { schemaVersion: 1, requestId: state.request.id, answers: answers };
}
export function clarifyView(state) {
    const { questions } = state.request;
    const question = questions[Math.min(state.index, questions.length - 1)];
    const draft = draftOf(state, question);
    return {
        question,
        options: orderedOptions(question),
        draft,
        showOther: allowsOther(question) && question.options.length > 0,
        showText: question.options.length === 0 || draft.other,
        canContinue: state.phase === "asking" && hasAnswer(question, draft),
        canBack: state.phase === "asking" && state.index > 0,
        isLast: state.index === questions.length - 1,
    };
}
/** Runs the reducer and sends the response when sending starts. `adapter` is a getter, so it can change. */
export function createClarifyStore(request, adapter) {
    let state = initialClarifyState(request);
    const listeners = new Set();
    const send = async () => {
        try {
            await adapter().submit(clarifyResponse(state));
            dispatch({ type: "resolved" });
        }
        catch (error) {
            dispatch({ type: "failed", error });
        }
    };
    function dispatch(event) {
        const next = reduceClarify(state, event);
        if (next === state)
            return;
        const began = state.phase !== "sending" && next.phase === "sending";
        state = next;
        for (const listener of listeners)
            listener();
        if (began)
            void send();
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
