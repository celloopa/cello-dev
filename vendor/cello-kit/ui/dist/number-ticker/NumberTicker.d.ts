import "./NumberTicker.css";
export interface NumberTickerProps {
    /** The number to show. NaN or Infinity shows a dash. */
    value: number;
    /** Intl.NumberFormat options. */
    format?: Intl.NumberFormatOptions;
    locale?: string;
    /** Length of a roll in ms. */
    duration?: number;
    /** Wait before the first count-in, in ms. */
    delay?: number;
    /** false: no count-in from zero on first view, the first value shows as it is (later changes still roll). */
    countIn?: boolean;
    className?: string;
}
export declare function NumberTicker({ value, format, locale, duration, delay, countIn, className }: NumberTickerProps): import("react").JSX.Element;
