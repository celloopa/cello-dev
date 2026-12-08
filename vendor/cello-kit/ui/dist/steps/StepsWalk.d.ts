import { type ReactNode } from "react";
import { type StepItem, type StepsCardData } from "./state.ts";
export interface StepsWalkProps {
    data: StepsCardData;
    onProgress?: (data: StepsCardData) => void;
    saveStep: (fields: FormData) => Promise<StepsCardData>;
    saveNote?: (words: string) => Promise<StepsCardData>;
    renderPhotoPicker?: (step: StepItem) => ReactNode;
    renderPhotos?: (step: StepItem) => ReactNode;
    titleAs?: "h2" | "h3" | "h4";
    id?: string;
    className?: string;
}
export declare function StepsWalk({ data, onProgress, saveStep, saveNote, renderPhotoPicker, renderPhotos, titleAs: Title, id, className }: StepsWalkProps): import("react").JSX.Element | null;
