import type { TicketStepState } from "@cello-kit/contracts";
export type StepKind = "observable" | "eyes" | "lead";
export type StepReason = "sign-in" | "2fa" | "secret" | "payment" | "judgement";
export interface StepSlot {
    service: string;
    app: string;
    environment: string;
    name: string;
}
export type StepsCardState = "stuck" | "checked" | "parked" | "waiting" | "in_progress";
/** An image on a step: an uploaded attachment's id and size. */
export interface StepPhoto {
    id: string;
    width: number;
    height: number;
}
/** One step as the host hands it over: its words from the question, its latest state, and whether the rules open it. */
export interface StepItem {
    reason?: StepReason;
    slots?: StepSlot[];
    response?: {
        answered: boolean;
        differently?: boolean;
        words?: string;
    };
    id: string;
    text: string;
    kind: StepKind;
    state: TicketStepState;
    by?: "owner" | "lead";
    /** The latest state's words: what the lead saw, what is missing, his stuck line, who it waits on. */
    words?: string;
    waitingOn?: string;
    photos?: StepPhoto[];
    /** The rules open it (stuck, waiting, checking, missing, the next to do); the rest fold. */
    open: boolean;
    /** A later irreversible action depends on this step: the card marks it. */
    guards?: boolean;
    /** It moved a moment ago: its mark springs in once. */
    fresh?: boolean;
}
/** A steps card as the host hands it over. */
export interface StepsCardData {
    needsOwner?: boolean;
    askedAgain?: {
        stepId: string;
        words: string;
        at: string;
    };
    note?: string;
    /** The ticket's key: forms and anchors carry it. */
    ticket: string;
    title: string;
    card: StepsCardState;
    steps: StepItem[];
    /** The lead's name, for "Ask <lead> to check"; null says "the lead". */
    lead: string | null;
    /** Where and how long, in a few words ("PC · about 25 min"); the closed row's word when it isn't stuck or checked. */
    where: string | null;
    /** He asked the lead to check, and no step moved since. */
    asked: boolean;
}
/** Every word on the card. Apps override any of these (decision 7). */
export interface StepsStrings {
    done: Record<"seen" | "said" | "skip", string>;
    stateName: Record<TicketStepState, string>;
    eyesTodo: string;
    eyesSaid: string;
    onlyYou: string;
    notThere(words: string): string;
    leadReading(photo: boolean): string;
    looksRight: string;
    stuckHere: string;
    addLineOrPhoto: string;
    addToStep: string;
    lineLabel: string;
    linePlaceholder: string;
    moreLinePlaceholder: string;
    send: string;
    sending: string;
    cancel: string;
    ask(lead: string | null): string;
    asked(lead: string | null): string;
    notNow: string;
    parked: string;
    checked: string;
    closedWord: Record<"stuck" | "checked", string>;
    guards: string;
    yoursNext: string;
    photoOf: string;
}
export declare const defaultStepsStrings: StepsStrings;
export declare const ownerAnswered: (s: StepItem) => boolean;
export declare const ownerOpen: (s: StepItem) => boolean;
export declare const needsOwner: (d: StepsCardData) => boolean;
export declare const isDone: (s: Pick<StepItem, "state">) => boolean;
/** The one step open for him next: the stuck one if any, else the first not finished. */
export declare function currentStep(steps: readonly (Pick<StepItem, "id" | "state"> & Partial<Pick<StepItem, "kind" | "response">>)[]): string | null;
/** A step's state in words, for a screen reader and a fold's label. */
export declare const stateWords: (s: Pick<StepItem, "state" | "kind" | "response" | "waitingOn">, t?: StepsStrings) => string;
/**
 * The card's summary as sentences, not counts: "Stuck on step 5. 1 waiting on someone else. 4 of 8 done." What
 * matters most comes first: stuck, then checked, missing, the lead checking, waiting, and how far it is.
 */
export declare function summary(d: Pick<StepsCardData, "card" | "steps">): string;
/** The closed row's one word: Stuck, Checked, or where and how long. */
export declare function closedWord(d: Pick<StepsCardData, "card" | "where">, t?: StepsStrings): {
    word: string;
    tone: "danger" | "muted";
};
/** What a step row offers him. */
export type StepControl = "looks" | "stuck" | "add";
/** One row of the open card: folded to one line, or open with its note and his controls. */
export type StepRow = {
    kind: "fold";
    step: StepItem;
    index: number;
    done: string | null;
    current: boolean;
} | {
    kind: "open";
    step: StepItem;
    index: number;
    note: string | null;
    danger: boolean;
    reading: string | null;
    controls: StepControl[];
    current: boolean;
};
/** The rows of the open card. A step he unfolded (expanded) opens too, without controls when it's done. */
export declare function rows(d: Pick<StepsCardData, "steps">, expanded?: ReadonlySet<string>, t?: StepsStrings): StepRow[];
/** The card's own actions: ask the lead to check while a step the lead can see is open, Not now until it's checked. */
export declare function cardActions(d: Pick<StepsCardData, "card" | "steps">): {
    ask: boolean;
    notNow: boolean;
};
/** What a screen reader hears for the strip of marks: each step's state, and which is his next. */
export declare function spoken(d: Pick<StepsCardData, "steps">, t?: StepsStrings): string;
/** A write he can make from the card. */
export type StepsAction = {
    type: "said";
    step: string;
} | {
    type: "stuck";
    step: string;
} | {
    type: "ask";
} | {
    type: "park";
};
export interface StepsUiState {
    /** The step whose stuck form is open (a new stuck line, or more for a stuck step). */
    form: string | null;
    /** The write in flight; the card can't be tapped again until the host answers. */
    sending: StepsAction | null;
    /** Steps he unfolded to read. */
    expanded: ReadonlySet<string>;
}
export type StepsUiEvent = {
    type: "openForm";
    step: string;
} | {
    type: "closeForm";
} | {
    type: "send";
    action: StepsAction;
} | {
    type: "settled";
} | {
    type: "toggle";
    step: string;
};
export declare const initialUi: () => StepsUiState;
/**
 * Pure. An event the state doesn't allow returns the same object: nothing opens or sends while a write is in flight,
 * and a form opens only on a step that isn't done.
 */
export declare function reduceUi(s: StepsUiState, e: StepsUiEvent, d: Pick<StepsCardData, "steps">): StepsUiState;
/** Whether a live update may redraw the card now: not while a form is open or a write is in flight. */
export declare const holdsLive: (s: StepsUiState) => boolean;
export type WalkAnswer = "right" | "differently" | "stuck";
export declare function walkAnswer(s: StepItem): WalkAnswer | null;
export declare function resumeAt(steps: readonly StepItem[]): number;
export declare function walkStatus(s: StepItem): string;
export declare function walkSummary(d: StepsCardData): string;
