import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import "./Field.css";
/** A labelled text field on the kit's roles (design/briefs/button-and-field.md), with helper or error text. The
 * control's class is `kit-field__input`, which a host can also put on its own input to match. */
export function Field(props) {
    const { label, hint, error, required = false, requiredLabel = "Required", className, id: given, kind = "single", ...control } = props;
    const auto = useId();
    const id = given ?? `kit-field${auto.replace(/:/g, "")}`;
    const helpId = `${id}-help`;
    const help = error ?? hint;
    const shared = {
        id,
        className: "kit-field__input",
        required,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": help ? helpId : undefined,
    };
    return (_jsxs("div", { className: className ? `kit-field ${className}` : "kit-field", "data-kind": kind, children: [_jsxs("label", { className: "kit-field__label", htmlFor: id, children: [label, required ? _jsx("span", { className: "kit-field__required", "aria-hidden": "true", children: requiredLabel }) : null] }), kind === "multi"
                ? _jsx("textarea", { ...control, ...shared })
                : _jsx("input", { ...control, ...shared }), _jsx("p", { className: "kit-field__help", id: helpId, "data-error": error ? "" : undefined, children: help })] }));
}
