import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Children, isValidElement } from "react";
import "./Card.css";
/** One card on the kit's roles. Its class is `kit-card`; data-selected and data-muted carry the states. */
export function Card({ as = "div", interactive, selected, muted, className, children, ...rest }) {
    const Tag = (["div", "section", "article", "li"].includes(as) ? as : "div");
    // The footer sits on the tray under the card; everything else goes inside it.
    const items = Children.toArray(children);
    const isFoot = (c) => isValidElement(c) && c.type === CardFooter;
    const main = items.filter((c) => !isFoot(c));
    const foot = items.filter(isFoot);
    return (_jsxs(Tag, { ...rest, className: className ? `kit-card ${className}` : "kit-card", "data-interactive": interactive ? "" : undefined, "data-selected": selected ? "" : undefined, "data-muted": muted ? "" : undefined, children: [main.length > 0 && _jsx("div", { className: "kit-card__card", children: main }), foot] }));
}
export function CardHeader({ title, description, icon, action, titleAs = "h3", className, children, ...rest }) {
    const Title = (["h2", "h3", "h4", "p"].includes(titleAs) ? titleAs : "h3");
    const has = (n) => n != null && n !== false && n !== "";
    return (_jsxs("div", { ...rest, className: className ? `kit-card__head ${className}` : "kit-card__head", children: [has(icon) && _jsx("span", { className: "kit-card__icon", children: icon }), _jsxs("div", { className: "kit-card__titles", children: [has(title) && _jsx(Title, { className: "kit-card__title", children: title }), has(description) && _jsx("p", { className: "kit-card__desc", children: description }), children] }), has(action) && _jsx("div", { className: "kit-card__action", children: action })] }));
}
export function CardContent({ className, ...rest }) {
    return _jsx("div", { ...rest, className: className ? `kit-card__body ${className}` : "kit-card__body" });
}
/** A row on the tray under the card: a status or meta at the start, actions at the end. Put it directly inside Card. */
export function CardFooter({ className, ...rest }) {
    return _jsx("div", { ...rest, className: className ? `kit-card__foot ${className}` : "kit-card__foot" });
}
