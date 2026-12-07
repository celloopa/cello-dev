import { type ReactNode } from "react";
import type { AiFailure, AiFailureKind } from "@cello-kit/contracts";
import { type AIStatusKind, type AIStatusState } from "./state.ts";
import "./AIStatus.css";
/** Every word on the line. One message per failure kind, in the app's own words (decision 15). */
export interface AIStatusStrings {
    waiting: string;
    streaming: string;
    done: string;
    failure: Record<AiFailureKind, (failure: AiFailure) => string>;
    stop: string;
    retry: string;
    signIn: string;
}
export declare const defaultAIStatusStrings: AIStatusStrings;
export interface AIStatusProps {
    state: AIStatusState;
    /** A button shows only when the state allows it and its handler is here. */
    onStop?: () => void;
    onRetry?: () => void;
    onSignIn?: () => void;
    strings?: Partial<AIStatusStrings>;
    /** Replaces the words while a call is in flight, for an app's own voice. `line` is what would show. */
    renderWorking?: (context: {
        status: AIStatusKind;
        stage?: string;
        line: string;
    }) => ReactNode;
}
export declare function AIStatus({ state, onStop, onRetry, onSignIn, strings, renderWorking }: AIStatusProps): import("react").JSX.Element;
