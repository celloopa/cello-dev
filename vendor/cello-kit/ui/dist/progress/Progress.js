import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Progress as SdkProgress, ProgressIndicator, ProgressLabel, ProgressTrack } from "@ui-sdk/react/progress";
import "./Progress.css";
export function Progress({ value, max = 100, label, valueText, showLabel = false, valueSlot, fillIn = true, figure, tone = "ink", className }) {
    const safeMax = max > 0 ? max : 1;
    const target = Math.min(safeMax, Math.max(0, Number.isFinite(value) ? value : 0));
    const [shown, setShown] = useState(fillIn ? 0 : target);
    const [grew, setGrew] = useState(0);
    useEffect(() => {
        // One frame at zero, so the first fill transitions rather than jumps.
        const id = requestAnimationFrame(() => {
            setShown((was) => {
                if (target > was)
                    setGrew((n) => n + 1);
                return target;
            });
        });
        return () => cancelAnimationFrame(id);
    }, [target]);
    const text = valueText ?? `${Math.round((target / safeMax) * 100)}%`;
    return (_jsxs(SdkProgress, { value: shown, min: 0, max: safeMax, "aria-label": showLabel ? undefined : label, getValueLabel: () => text, className: className ? `kit-progress ${className}` : "kit-progress", "data-complete": target >= safeMax ? "" : undefined, "data-tone": tone, children: [showLabel ? (_jsxs("div", { className: "kit-progress__head", children: [_jsx(ProgressLabel, { className: "kit-progress__label", children: label }), valueSlot ?? _jsx("span", { className: "kit-progress__value", "aria-hidden": "true", children: text })] })) : null, _jsxs("div", { className: "kit-progress__row", children: [_jsx(ProgressTrack, { className: "kit-progress__track", children: _jsx(ProgressIndicator, { className: "kit-progress__fill", children: grew > 0 ? _jsx("span", { className: "kit-progress__shine" }, grew) : null }) }), figure != null ? _jsx("span", { className: "kit-progress__figure", "aria-hidden": "true", children: figure }) : null] })] }));
}
