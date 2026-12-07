import type { ClarifyRequest } from "@cello-kit/contracts";
import { type ClarifyAdapter } from "./state.ts";
import "../field/Field.css";
import "./ClarifyPrompt.css";
/** Every word on the prompt. Apps override any of these (decision 7). */
export interface ClarifyStrings {
    progress(step: number, total: number): string;
    recommended: string;
    other: string;
    otherLabel: string;
    skip: string;
    back: string;
    next: string;
    send: string;
    sending: string;
    retry: string;
    failed: string;
    answeredLabel: string;
    skipped: string;
}
export declare const defaultClarifyStrings: ClarifyStrings;
export interface ClarifyPromptProps {
    request: ClarifyRequest;
    adapter: ClarifyAdapter;
    strings?: Partial<ClarifyStrings>;
}
export declare function ClarifyPrompt({ request, adapter, strings }: ClarifyPromptProps): import("react").JSX.Element;
