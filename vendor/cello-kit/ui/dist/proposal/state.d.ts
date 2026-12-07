import type { Proposal } from "@cello-kit/contracts";
export type ProposalDecision = "keep" | "reject";
export type ProposalPhase = "idle" | "deciding" | "failed";
export type ProposalAction = ProposalDecision | "undo";
export interface ProposalCapabilities {
    /** False renders the card read-only: only the owner keeps or rejects. */
    canDecide: boolean;
    /** Undo is a host capability, not a state. It also needs `undo`. */
    canUndo: boolean;
}
/** What the host passes in. Both calls resolve with the proposal as the host now holds it, receipt included. */
export interface ProposalAdapter extends ProposalCapabilities {
    decide(id: string, decision: ProposalDecision): Promise<Proposal>;
    undo?(id: string): Promise<Proposal>;
}
export interface ProposalState {
    proposal: Proposal;
    phase: ProposalPhase;
    /** The request in flight, or the one that failed and Retry repeats. */
    action?: ProposalAction;
    error?: unknown;
}
export type ProposalEvent = {
    type: "keep";
} | {
    type: "reject";
} | {
    type: "undo";
} | {
    type: "resolved";
    proposal: Proposal;
} | {
    type: "failed";
    error: unknown;
} | {
    type: "retry";
} | {
    type: "markStale";
};
export declare const initialState: (proposal: Proposal) => ProposalState;
/** Pure. An event the current state or capabilities don't allow returns the same state object. */
export declare function reduce(state: ProposalState, event: ProposalEvent, can: ProposalCapabilities): ProposalState;
export type ProposalStatus = "pending" | "kept" | "rejected" | "stale" | "deciding" | "failed" | "read-only";
export type ProposalButton = ProposalAction | "retry";
export interface ProposalView {
    status: ProposalStatus;
    /** What the card offers, in order. In `deciding` these stay in place but can't be pressed. */
    buttons: ProposalButton[];
    /** Evidence collapses once rejected: nothing was added. */
    showEvidence: boolean;
}
/** The one mapping from state to the Figma variants. */
export declare function viewOf({ proposal, phase }: ProposalState, can: ProposalCapabilities): ProposalView;
export interface ProposalStore {
    getState(): ProposalState;
    subscribe(listener: () => void): () => void;
    dispatch(event: ProposalEvent): void;
}
/** Runs the reducer and the adapter call each accepted action needs. `adapter` is a getter, so it can change. */
export declare function createProposalStore(proposal: Proposal, adapter: () => ProposalAdapter): ProposalStore;
