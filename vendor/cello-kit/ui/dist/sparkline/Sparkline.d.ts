import "./Sparkline.css";
export interface SparklineProps {
    /** One count per step, oldest first (like 14 days of events). */
    values: readonly number[];
    /** What the line shows, for a screen reader: like "Activity, 14 days: 32 events, busiest 7". */
    label: string;
    /** Height in px; the width follows its container. */
    height?: number;
    className?: string;
}
export declare function Sparkline({ values, label, height, className }: SparklineProps): import("react").JSX.Element;
