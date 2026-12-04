import { jsx as _jsx } from "react/jsx-runtime";
import "./ProjectStatus.css";
import { projectStatusHtml } from "./project-status.js";
/**
 * The project status (KIT-392) for a React host. It draws the very markup the ticket service's pages draw
 * (project-status.ts), so a chat, a ticket and a channel show one object: every value is escaped there, and the lead's
 * avatar is the host's own trusted drawing. Its root is `.kit-pstatus` with data-size="strip", "full", "docked" or "fold".
 */
export function ProjectStatus({ data, size = "full", id, level, strings }) {
    const html = projectStatusHtml(data, { size, ...(id ? { id } : {}), ...(level ? { level } : {}), ...(strings ? { strings } : {}) });
    return _jsx("div", { className: "kit-pstatus-host", style: { display: "contents" }, dangerouslySetInnerHTML: { __html: html } });
}
