import type { ClarifyOption, ClarifyQuestion, ClarifyRequest, ClarifyResponse } from "@cello-kit/contracts";
export type ClarifyPhase = "asking" | "sending" | "failed" | "answered";
export interface ClarifyDraft {
    optionIds: string[];
    /** "Other" is chosen. */
    other: boolean;
    text: string;
    skipped: boolean;
}
export interface ClarifyAdapter {
    submit(response: ClarifyResponse): Promise<void>;
}
export interface ClarifyState {
    request: ClarifyRequest;
    phase: ClarifyPhase;
    index: number;
    drafts: Record<string, ClarifyDraft>;
    error?: unknown;
}
export type ClarifyEvent = {
    type: "toggle";
    optionId: string;
} | {
    type: "toggleOther";
} | {
    type: "text";
    text: string;
} | {
    type: "next";
} | {
    type: "back";
} | {
    type: "skip";
} | {
    type: "retry";
} | {
    type: "resolved";
} | {
    type: "failed";
    error: unknown;
};
export declare const initialClarifyState: (request: ClarifyRequest) => ClarifyState;
export declare const allowsOther: (question: ClarifyQuestion) => boolean;
/** Recommended first; only the first one marked counts. */
export declare function orderedOptions(question: ClarifyQuestion): ClarifyOption[];
/** Pure. An event the current state doesn't allow returns the same state object. */
export declare function reduceClarify(state: ClarifyState, event: ClarifyEvent): ClarifyState;
/** One answer per question, in order. */
export declare function clarifyResponse(state: ClarifyState): ClarifyResponse;
export interface ClarifyView {
    question: ClarifyQuestion;
    options: ClarifyOption[];
    draft: ClarifyDraft;
    showOther: boolean;
    /** The free-text box is open. */
    showText: boolean;
    canContinue: boolean;
    canBack: boolean;
    isLast: boolean;
}
export declare function clarifyView(state: ClarifyState): ClarifyView;
export interface ClarifyStore {
    getState(): ClarifyState;
    subscribe(listener: () => void): () => void;
    dispatch(event: ClarifyEvent): void;
}
/** Runs the reducer and sends the response when sending starts. `adapter` is a getter, so it can change. */
export declare function createClarifyStore(request: ClarifyRequest, adapter: () => ClarifyAdapter): ClarifyStore;
