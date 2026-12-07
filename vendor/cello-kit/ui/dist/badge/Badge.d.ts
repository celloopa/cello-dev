import type { ComponentPropsWithRef, ReactNode } from "react";
import "./Badge.css";
export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger" | "decision";
export declare const BADGE_TONES: readonly BadgeTone[];
export interface BadgeProps extends ComponentPropsWithRef<"span"> {
    /** neutral: quiet, the default · info: running · success: done · warning: needs a look · danger: failed · decision: waits on the owner. */
    tone?: BadgeTone;
    /** sm: 20 px high, 11 px text · md: 22 px high, 12 px text. */
    size?: "sm" | "md";
    /** A small dot in the tone's colour before the text. */
    dot?: boolean;
    /** The dot pulses softly, for running and live states. Still under prefers-reduced-motion. */
    live?: boolean;
    /** An element before the text (an inline SVG). */
    icon?: ReactNode;
    /** Makes it a round count: the number in place of the text, "max+" above max. */
    count?: number;
    /** The highest count shown in full. */
    max?: number;
}
/** 7 · 1,234 · 99+: whole numbers, never below zero. */
export declare const formatCount: (count: number, max?: number) => string;
/** One status pill on the kit's roles. Its class is `kit-badge`; data-tone, data-size and data-count carry the look. */
export declare function Badge({ tone, size, dot, live, icon, count, max, className, children, ...rest }: BadgeProps): import("react").JSX.Element | null;
