import type { ComponentPropsWithRef } from "react";
import "./Button.css";
/** Figma's Style axis. Primary is the one main action on a screen; danger is destructive and wants a confirm step. */
export type ButtonVariant = "primary" | "secondary" | "quiet" | "danger";
/** compact is 36 px tall; touch is 44 px, for phone screens. */
export type ButtonSize = "compact" | "touch";
export interface ButtonProps extends Omit<ComponentPropsWithRef<"button">, "disabled"> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Rendered as aria-disabled, so the button keeps focus. A click does nothing, and doesn't submit a form. */
    disabled?: boolean;
    /** A request is in flight: a spinner beside the label, aria-busy, and clicks do nothing. */
    loading?: boolean;
}
/** One action, on the kit's roles (design/briefs/button-and-field.md). Its class is `kit-button`; a host's own class
 * goes beside it, and `data-style` and `data-size` carry the variant and size for a host's overrides. */
export declare function Button({ variant, size, disabled, loading, type, className, onClick, children, ...rest }: ButtonProps): import("react").JSX.Element;
