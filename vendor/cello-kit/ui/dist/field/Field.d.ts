import { type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import "./Field.css";
interface FieldBase {
    /** The visible label. */
    label: ReactNode;
    /** Helper text under the field, read with it. */
    hint?: ReactNode;
    /** Replaces the hint while it's set, and marks the field invalid. */
    error?: ReactNode;
    required?: boolean;
    /** The word shown beside a required field's label. Apps override it (decision 7). */
    requiredLabel?: string;
    /** Goes on the wrapper, beside `kit-field`. */
    className?: string;
    id?: string;
}
/** Single is an input; multi is a textarea. Every other prop goes on the control. */
export type FieldProps = (FieldBase & {
    kind?: "single";
} & Omit<InputHTMLAttributes<HTMLInputElement>, keyof FieldBase>) | (FieldBase & {
    kind: "multi";
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, keyof FieldBase>);
/** A labelled text field on the kit's roles (design/briefs/button-and-field.md), with helper or error text. The
 * control's class is `kit-field__input`, which a host can also put on its own input to match. */
export declare function Field(props: FieldProps): import("react").JSX.Element;
export {};
