import { type ReactNode } from "react";
import type { Proposal, ProposalDestination, ProposalEvidence } from "@cello-kit/contracts";
import type { ProposalAction, ProposalAdapter, ProposalStatus } from "./state.ts";
import "./ProposalCard.css";
/** Every word on the card. Apps override any of these (decision 7). */
export interface ProposalStrings {
    status: Record<ProposalStatus, string>;
    keep: string;
    reject: string;
    undo: string;
    retry: string;
    keeping: string;
    rejecting: string;
    undoing: string;
    evidenceLabel: string;
    willLand(destination: string): string;
    kept(destination: string): string;
    nothingAdded: string;
    stale: string;
    waiting: string;
    failed(action: ProposalAction): string;
    readOnly(destination: string): string;
}
export declare const defaultProposalStrings: ProposalStrings;
export interface ProposalCardProps {
    proposal: Proposal;
    adapter: ProposalAdapter;
    strings?: Partial<ProposalStrings>;
    renderSummary?: (proposal: Proposal) => ReactNode;
    renderEvidence?: (evidence: ProposalEvidence, index: number) => ReactNode;
    renderDestination?: (destination: ProposalDestination, line: string) => ReactNode;
}
export declare function ProposalCard({ proposal: given, adapter, strings, renderSummary, renderEvidence, renderDestination }: ProposalCardProps): import("react").JSX.Element;
