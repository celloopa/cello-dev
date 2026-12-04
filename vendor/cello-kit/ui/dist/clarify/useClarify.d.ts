import type { ClarifyRequest } from "@cello-kit/contracts";
import { type ClarifyAdapter } from "./state.ts";
/** Binds the state core to React. A new request id starts the prompt afresh. */
export declare function useClarify(request: ClarifyRequest, adapter: ClarifyAdapter): {
    state: import("./state.ts").ClarifyState;
    view: import("./state.ts").ClarifyView;
    dispatch: (event: import("./state.ts").ClarifyEvent) => void;
};
