import type { Proposal } from "@cello-kit/contracts";
import { type ProposalAdapter } from "./state.ts";
/** Binds the state core to React. A new id, revision or state from the host starts the card afresh. */
export declare function useProposal(proposal: Proposal, adapter: ProposalAdapter): {
    state: import("./state.ts").ProposalState;
    view: import("./state.ts").ProposalView;
    dispatch: (event: import("./state.ts").ProposalEvent) => void;
};
