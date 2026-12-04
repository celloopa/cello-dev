import type { StepsCardData } from "./state.ts";
/** Eight steps in every state: seen, seen, said, skip, stuck with a line and photo, waiting, eyes to do, to do. */
export declare const mixedCard: StepsCardData;
/** Every step his to judge, every one confirmed: the card is checked on his last confirm. */
export declare const allEyesChecked: StepsCardData;
/** Nothing done yet: the first step is the next. */
export declare const freshCard: StepsCardData;
/** The lead checking one step, and one his to judge next. */
export declare const checkingCard: StepsCardData;
