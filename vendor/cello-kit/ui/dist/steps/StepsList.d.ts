import { type ReactNode } from "react";
import { type StepItem, type StepPhoto, type StepsCardData, type StepsStrings } from "./state.ts";
import "./StepsList.css";
/** Where his writes go: each a form post. Left out, the card is read-only. */
export interface StepsForms {
    note?: string;
    /** A step's said or stuck: fields step, state, words and the picker's own (attachments). */
    step: string;
    /** Ask the lead to check. */
    ask?: string;
    /** Not now: park the card until it comes back. */
    park?: string;
    /** Hidden fields every form carries (a return address, say). */
    hidden?: Record<string, string>;
}
export interface StepsListProps {
    onProgress?: (data: StepsCardData) => void;
    saveStep?: (fields: FormData) => Promise<StepsCardData>;
    saveNote?: (words: string) => Promise<StepsCardData>;
    data: StepsCardData;
    forms?: StepsForms;
    /** Starts open. Closed, the card is one row (marks, title, one word) that opens in place. */
    defaultOpen?: boolean;
    /** False: always open, no closed row (a thread's own card). */
    collapsible?: boolean;
    strings?: Partial<StepsStrings>;
    /** The title's element; h3 by default. */
    titleAs?: "h2" | "h3" | "h4";
    /** Draws a step's photos (a host's image viewer); without it, nothing is drawn for them. */
    renderPhotos?: (photos: StepPhoto[], step: StepItem) => ReactNode;
    /** A photo control inside the stuck form: it adds its own fields (attachments) and marks itself data-uploading while busy. */
    renderPhotoPicker?: (step: StepItem) => ReactNode;
    id?: string;
    className?: string;
}
/** The single steps card. Its class is `kit-steps`; data-card carries the card's state, data-open whether it's open. */
export declare function StepsList({ data, onProgress, forms, saveStep, saveNote, defaultOpen, collapsible, strings, titleAs, renderPhotos, renderPhotoPicker, id, className }: StepsListProps): import("react").JSX.Element;
