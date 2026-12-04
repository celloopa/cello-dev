import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { Radio, RadioGroup } from "@ui-sdk/react/radio";
import "./PrototypeFrame.css";
/** The shelf owns the frame document, kit CSS injection and CSP; this is its sandboxed viewer. */
export function PrototypeFrame({ shelfUrl = "", pageId, title, initialSize = "phone", height = 608, className }) {
    const [size, setSize] = useState(initialSize);
    const footId = useId();
    const width = size === "phone" ? 390 : 1440;
    return (_jsxs("div", { className: className ? `kit-prototype ${className}` : "kit-prototype", children: [_jsxs("div", { className: "kit-prototype__frame", children: [_jsxs("div", { className: "kit-prototype__bar", children: [_jsx("span", { children: "Sandboxed \u00B7 kit look" }), _jsxs(RadioGroup, { value: size, onValueChange: (value) => { if (value)
                                    setSize(value); }, "aria-label": "Prototype width", className: "kit-prototype__sizes", children: [_jsx(Radio, { value: "phone", className: "kit-prototype__size", children: "Phone" }), _jsx(Radio, { value: "desk", className: "kit-prototype__size", children: "Desk" })] })] }), _jsx("div", { className: "kit-prototype__stage", role: "region", "aria-label": `${title} viewport`, tabIndex: 0, children: _jsx("iframe", { src: `${shelfUrl.replace(/\/+$/, "")}/p/${encodeURIComponent(pageId)}/frame`, title: title, sandbox: "allow-scripts", referrerPolicy: "no-referrer", width: width, height: height, "aria-describedby": footId }) })] }), _jsxs("div", { className: "kit-prototype__foot", id: footId, children: [_jsx("span", { children: "2 MB cap" }), _jsxs("span", { role: "status", children: [size === "phone" ? "Phone" : "Desk", " \u00B7 ", width, " px"] })] })] }));
}
