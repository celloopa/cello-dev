import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import "./Button.css";
/** One action, on the kit's roles (design/briefs/button-and-field.md). Its class is `kit-button`; a host's own class
 * goes beside it, and `data-style` and `data-size` carry the variant and size for a host's overrides. */
export function Button({ variant = "secondary", size = "compact", disabled = false, loading = false, type = "button", className, onClick, children, ...rest }) {
    const inert = disabled || loading;
    const click = (event) => {
        if (inert) {
            event.preventDefault();
            return;
        }
        onClick?.(event);
    };
    return (_jsxs("button", { ...rest, type: type, className: className ? `kit-button ${className}` : "kit-button", "data-style": variant, "data-size": size, "aria-disabled": inert || undefined, "aria-busy": loading || undefined, onClick: click, children: [loading ? _jsx("span", { className: "kit-button__spinner", "aria-hidden": "true" }) : null, children] }));
}
