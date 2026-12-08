import type { ReactNode } from "react";
import { type StepItem, type StepsCardData } from "./state.ts";
export declare function StepReason({ step }: {
    step: StepItem;
}): import("react").JSX.Element | null;
export declare function StepProof({ step, renderPhotos }: {
    step: StepItem;
    renderPhotos?: (s: StepItem) => ReactNode;
}): import("react").JSX.Element;
/** The two records share PRIM-35's run line; proof and answers stay one tap away. */
export declare function StepRecords({ card, renderPhotos }: {
    card: StepsCardData;
    renderPhotos?: (s: StepItem) => ReactNode;
}): import("react").JSX.Element;
export declare function PendingSteps({ card, renderPhotos }: {
    card: StepsCardData;
    renderPhotos?: (s: StepItem) => ReactNode;
}): import("react").JSX.Element;
