import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import "./Sparkline.css";
export function Sparkline({ values, label, height = 20, className }) {
    const n = values.length;
    const max = Math.max(1, ...values.map((v) => (Number.isFinite(v) ? v : 0)));
    const y = (v) => 1 + (1 - (Number.isFinite(v) ? Math.max(0, v) : 0) / max) * (height - 2);
    const x = (i) => (n <= 1 ? 50 : (i / (n - 1)) * 100);
    const points = values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
    const last = n ? { x: x(n - 1), y: y(values[n - 1]) } : null;
    return (_jsxs("svg", { className: className ? `kit-sparkline ${className}` : "kit-sparkline", viewBox: `0 0 100 ${height}`, preserveAspectRatio: "none", style: { blockSize: `${height}px` }, role: "img", "aria-label": label, children: [n > 1 ? _jsx("polyline", { className: "kit-sparkline__line", points: points }) : null, last ? _jsx("line", { className: "kit-sparkline__end", x1: last.x, x2: last.x, y1: last.y, y2: last.y }) : null] }));
}
