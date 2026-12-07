import type { AiFailure, AiStreamEvent } from "@cello-kit/contracts";
export type AIStatusPhase = "idle" | "waiting" | "streaming" | "done" | "failed";
export interface AIStatusState {
    phase: AIStatusPhase;
    /** The stream's latest `s` line, already in the app's words. */
    stage?: string;
    failure?: AiFailure;
}
export type AIStatusEvent = {
    type: "start";
} | {
    type: "stream";
    event: AiStreamEvent;
}
/** The stream ended. Without a `done` or `error` line, that's a reply cut off: `offline`. */
 | {
    type: "closed";
}
/** The call failed outside a stream. */
 | {
    type: "failed";
    failure: AiFailure;
} | {
    type: "stop";
};
export declare const initialAIStatus: AIStatusState;
/** Pure. Events that arrive after a call has ended return the same state object. */
export declare function reduceAIStatus(state: AIStatusState, event: AIStatusEvent): AIStatusState;
export type AIStatusKind = "idle" | "waiting" | "streaming" | "done" | "busy" | "ai-off" | "limit-reached" | "signed-out" | "failed";
export type AIStatusButton = "stop" | "retry" | "signIn";
export interface AIStatusView {
    status: AIStatusKind;
    button?: AIStatusButton;
}
/** The one mapping from state to the Figma variants, and to the one next step each failure allows. */
export declare function aiStatusView({ phase, failure }: AIStatusState): AIStatusView;
