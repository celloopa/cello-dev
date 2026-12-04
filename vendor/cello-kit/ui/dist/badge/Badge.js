import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import "./Badge.css";
export const BADGE_TONES = ["neutral", "info", "success", "warning", "danger", "decision"];
/** 7 · 1,234 · 99+: whole numbers, never below zero. */
export const formatCount = (count, max = 99) => {
    const n = Math.max(0, Math.floor(count));
    const top = Math.max(0, Math.floor(Number.isFinite(max) ? max : 99));
    const format = (v) => new Intl.NumberFormat("en").format(v);
    return n > top ? `${format(top)}+` : format(n);
};
/** One status pill on the kit's roles. Its class is `kit-badge`; data-tone, data-size and data-count carry the look. */
export function Badge({ tone = "neutral", size = "sm", dot, live, icon, count, max = 99, className, children, ...rest }) {
    const hue = BADGE_TONES.includes(tone) ? tone : "neutral";
    const isCount = typeof count === "number" && Number.isFinite(count);
    const lead = isCount ? null : live || dot ? "dot" : icon != null && icon !== false ? "icon" : null;
    // Nothing to say (no text, no count, no mark): no empty pill either.
    if (!isCount && !lead && (children == null || children === false || children === ""))
        return null;
    return (_jsxs("span", { ...rest, className: className ? `kit-badge ${className}` : "kit-badge", "data-tone": hue, "data-size": size === "md" ? "md" : "sm", "data-count": isCount ? "" : undefined, "data-lead": lead ?? undefined, children: [lead === "dot" && _jsx("span", { className: "kit-badge__dot", "data-live": live ? "" : undefined, "aria-hidden": "true" }), lead === "icon" && _jsx("span", { className: "kit-badge__icon", "aria-hidden": "true", children: icon }), isCount ? formatCount(count, max) : _jsx("span", { className: "kit-badge__label", children: children })] }));
}
