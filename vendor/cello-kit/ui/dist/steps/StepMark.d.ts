import type { TicketStepState } from "@cello-kit/contracts";
import type { StepKind } from "./state.ts";
export interface StepMarkProps {
    differently?: boolean;
    words?: string;
    state: TicketStepState;
    kind: StepKind;
    /** 18 in rows and the strip, 14 on folded rows. */
    size?: 14 | 18;
    /** The current step: a short underline under the mark. */
    current?: boolean;
    /** It just moved: the mark springs in once (none under reduced motion). */
    fresh?: boolean;
}
/** One step's mark. Its class is `kit-steps__mark`, with data-state and data-kind for the colour. */
export declare function StepMark({ state, kind, differently, size, current, fresh, words }: StepMarkProps): import("react").JSX.Element;
