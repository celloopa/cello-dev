import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import "./ChangeSummary.css";
export function ChangeSummary({ title = "What's changed", period, icon, changes, titleAs = "p", className }) {
    const Title = titleAs;
    return (_jsxs("section", { className: className ? `kit-changes ${className}` : "kit-changes", "aria-label": title, children: [_jsxs("header", { className: "kit-changes__head", children: [_jsxs(Title, { className: "kit-changes__title", children: [_jsx("span", { className: "kit-changes__icon", "aria-hidden": "true", children: icon ?? _jsx(ChangesIcon, {}) }), _jsx("span", { className: "kit-changes__title-text", children: title })] }), period ? _jsx("span", { className: "kit-changes__period", children: period }) : null] }), changes.length > 0 && (_jsx("dl", { className: "kit-changes__card", children: changes.map((c, i) => {
                    const tone = c.tone === "good" || c.tone === "bad" ? c.tone : "neutral";
                    const direction = c.direction ?? (tone === "bad" ? "down" : "up");
                    return (_jsxs("div", { className: "kit-changes__row", style: { animationDelay: `${120 + Math.min(i, 12) * 70}ms` }, children: [_jsx("dt", { className: "kit-changes__label", children: c.label }), _jsxs("dd", { className: "kit-changes__change", children: [_jsx("span", { className: "kit-changes__trend", "data-tone": tone, "aria-hidden": "true", children: tone === "neutral" ? _jsx(DashIcon, {}) : _jsx(ArrowIcon, { down: direction === "down" }) }), _jsx("span", { className: "kit-changes__text", children: c.change })] })] }, `${i}-${c.label}`));
                }) }))] }));
}
const ChangesIcon = () => (_jsx("svg", { viewBox: "0 0 16 16", width: "16", height: "16", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", children: _jsx("path", { d: "M2.5 4h4M2.5 8h8M6.5 12h7M9.5 4h1" }) }));
const ArrowIcon = ({ down }) => (_jsx("svg", { viewBox: "0 0 12 12", width: "12", height: "12", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", children: down ? _jsx("path", { d: "M6 2.5v7M3 6.5l3 3 3-3" }) : _jsx("path", { d: "M6 9.5v-7M3 5.5l3-3 3 3" }) }));
const DashIcon = () => (_jsx("svg", { viewBox: "0 0 12 12", width: "12", height: "12", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", children: _jsx("path", { d: "M3 6h6" }) }));
