import type { Proposal, ClarifyRequest } from "@cello-kit/contracts";
import type { ProposalAdapter } from "./proposal/state.ts";
import type { ClarifyAdapter } from "./clarify/state.ts";
import type { StatusTilesData } from "./status-tiles/status-tiles.ts";
export declare const eyeDefault: {
    readonly size: 16;
};
export declare const badgeDefault: {
    readonly children: "Building";
    readonly tone: "neutral";
    readonly size: "sm";
};
export declare const buttonDefault: {
    readonly children: "Keep";
    readonly variant: "primary";
    readonly size: "compact";
};
export declare const fieldDefault: {
    readonly label: "Title";
    readonly hint: "Shown on the card.";
};
export declare const numberTickerDefault: {
    readonly value: 29;
    readonly duration: 900;
};
export declare const progressDefault: {
    readonly value: 2;
    readonly max: 5;
    readonly label: "Shipped this week";
    readonly valueText: "2 of 5 shipped";
    readonly showLabel: true;
};
export declare const sparklineDefault: {
    readonly values: readonly [0, 2, 1, 4, 3, 0, 0, 5, 7, 2, 1, 3, 6, 4];
    readonly label: "Activity, 14 days: 38 events, busiest 7";
};
export declare const changeSummaryDefault: {
    readonly title: "Since you were here";
    readonly period: "21 days";
    readonly changes: readonly [{
        readonly label: "Shipped";
        readonly change: "3 shipped";
        readonly tone: "good";
    }, {
        readonly label: "New work";
        readonly change: "2 filed";
        readonly tone: "neutral";
    }, {
        readonly label: "Building";
        readonly change: "Down from 4 to 1";
        readonly tone: "bad";
        readonly direction: "down";
    }, {
        readonly label: "Comments";
        readonly change: "11 from the lead";
        readonly tone: "neutral";
    }];
};
export declare const projectStatusDefault: {
    readonly data: import("./index.ts").ProjectStatusData;
    readonly size: "full";
};
export declare const aiStatusDefault: {
    readonly state: {
        readonly phase: "waiting";
    };
};
export declare const stepsListDefault: {
    data: import("./index.ts").StepsCardData;
    forms: {
        step: string;
        ask: string;
        park: string;
    };
    defaultOpen: boolean;
};
export declare const prototypeFrameDefault: {
    readonly pageId: "sample";
    readonly title: "Synthetic step trial";
};
export declare const proposalCardDefault: {
    proposal: Proposal;
};
export declare const proposalCardAdapterNoop: ProposalAdapter;
export declare const clarifyPromptDefault: {
    request: ClarifyRequest;
};
export declare const clarifyPromptAdapterNoop: ClarifyAdapter;
export declare const statusTilesDefault: StatusTilesData;
export declare const longContent: {
    readonly name: "Alexandra Winterbourne Montgomery-Santos";
    readonly title: "A detailed proposal for coordinating the next release across every project team";
    readonly number: 1234567;
    readonly label: "Benachrichtigungseinstellungen verwalten";
};
