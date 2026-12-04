import type { ReactNode } from "react";
import "./ChangeSummary.css";
export type MetricChange = {
    label: string;
    /** What happened, in words, like "2 shipped". */
    change: string;
    /** good: green arrow · bad: red arrow · neutral: a flat dash. */
    tone?: "good" | "bad" | "neutral";
    /** The arrow's direction; up for good and down for bad by default. */
    direction?: "up" | "down";
};
export interface ChangeSummaryProps {
    title?: string;
    /** Small text at the end of the heading, like "21 days". */
    period?: string;
    icon?: ReactNode;
    changes: readonly MetricChange[];
    /** The heading's element. */
    titleAs?: "h3" | "h4" | "p";
    className?: string;
}
export declare function ChangeSummary({ title, period, icon, changes, titleAs, className }: ChangeSummaryProps): import("react").JSX.Element;
