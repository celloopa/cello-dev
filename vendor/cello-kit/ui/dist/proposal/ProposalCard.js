import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useLayoutEffect, useRef } from "react";
import { useProposal } from "./useProposal.js";
import { Button } from "../button/Button.js";
import "./ProposalCard.css";
export const defaultProposalStrings = {
    status: {
        pending: "Proposed",
        kept: "Kept",
        rejected: "Rejected",
        stale: "Source changed",
        deciding: "Deciding",
        failed: "Failed",
        "read-only": "Read-only",
    },
    keep: "Keep",
    reject: "Reject",
    undo: "Undo",
    retry: "Retry",
    keeping: "Keeping…",
    rejecting: "Rejecting…",
    undoing: "Undoing…",
    evidenceLabel: "Evidence",
    willLand: (destination) => `Keep adds this to ${destination}`,
    kept: (destination) => `Kept · ${destination}`,
    nothingAdded: "Nothing was added.",
    stale: "Source changed. Review a fresh proposal before deciding.",
    waiting: "Waiting for the host to confirm. Nothing is kept yet.",
    failed: (action) => `Could not ${action} this proposal. Try again.`,
    readOnly: (destination) => `${destination}. Only the owner can decide.`,
};
export function ProposalCard({ proposal: given, adapter, strings, renderSummary, renderEvidence, renderDestination }) {
    const copy = { ...defaultProposalStrings, ...strings };
    const { state, view, dispatch } = useProposal(given, adapter);
    const { proposal, action } = state;
    const { status } = view;
    const card = useRef(null);
    // A resolved action removes the button that was pressed. Focus stays in the card rather than falling to <body>.
    const hadFocus = !!card.current?.contains(card.current.ownerDocument.activeElement);
    useLayoutEffect(() => {
        const el = card.current;
        if (!el || !hadFocus || el.contains(el.ownerDocument.activeElement))
            return;
        (el.querySelector("button") ?? el).focus();
    });
    const destination = proposal.destination.label;
    const line = {
        pending: copy.willLand(destination),
        kept: copy.kept(destination),
        rejected: copy.nothingAdded,
        stale: copy.stale,
        deciding: copy.waiting,
        failed: copy.failed(action ?? "keep"),
        "read-only": copy.readOnly(destination),
    }[status];
    const label = (button) => {
        if (status === "deciding" && button === action && action) {
            return { keep: copy.keeping, reject: copy.rejecting, undo: copy.undoing }[action];
        }
        return copy[button];
    };
    return (_jsxs("article", { ref: card, className: "kit-proposal", "data-status": status, tabIndex: -1, "aria-busy": status === "deciding", children: [_jsxs("header", { className: "kit-proposal__header", children: [_jsxs("span", { className: "kit-proposal__pill", children: [_jsx("span", { "aria-hidden": "true", className: "kit-proposal__dot" }), copy.status[status]] }), proposal.origin ? _jsx("span", { className: "kit-proposal__origin", children: proposal.origin }) : null] }), _jsx("div", { className: "kit-proposal__summary", children: renderSummary ? renderSummary(proposal) : proposal.summary }), view.showEvidence && proposal.evidence.length > 0 ? (_jsx("div", { className: "kit-proposal__evidence-list", role: "group", "aria-label": copy.evidenceLabel, children: proposal.evidence.map((item, index) => renderEvidence ? renderEvidence(item, index) : (_jsxs("blockquote", { className: "kit-proposal__evidence", children: [_jsxs("p", { children: ["\u201C", item.quote, "\u201D"] }), _jsx("footer", { children: item.source.label })] }, index))) })) : null, _jsx("div", { className: "kit-proposal__destination", role: "status", children: renderDestination ? renderDestination(proposal.destination, line) : line }), view.buttons.length > 0 ? (_jsx("div", { className: "kit-proposal__actions", children: view.buttons.map((button, index) => (_jsx(Button, { className: "kit-proposal__button", variant: button === "undo" ? "quiet" : index === 0 ? "primary" : "secondary", disabled: status === "deciding", onClick: () => dispatch({ type: button }), children: label(button) }, index))) })) : null] }));
}
