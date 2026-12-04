import { type ReactNode } from "react";
import "./Progress.css";
export interface ProgressProps {
    /** How far along, between 0 and max. */
    value: number;
    max?: number;
    /** Names the bar for a screen reader; shown above the bar when showLabel is set. */
    label: string;
    /** What a screen reader hears and what the value line shows, like "2 of 5 shipped". Defaults to a percent. */
    valueText?: string;
    /** Show the label and the value text above the bar. */
    showLabel?: boolean;
    /** The value text's place: a line above the bar (default), or none (the host writes its own). */
    valueSlot?: ReactNode;
    /** Fill from zero on first view. */
    fillIn?: boolean;
    /** A short figure beside the bar, like AffectUI's "2/5" (a screen reader hears valueText instead). */
    figure?: ReactNode;
    /** ink: the strongest ink, AffectUI's own fill · quiet: the muted ink, for a bar that mustn't outweigh what sits beside it. */
    tone?: "ink" | "quiet";
    className?: string;
}
export declare function Progress({ value, max, label, valueText, showLabel, valueSlot, fillIn, figure, tone, className }: ProgressProps): import("react").JSX.Element;
