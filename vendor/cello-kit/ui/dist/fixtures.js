import { mixedCard } from "./steps/fixtures.js";
import { busyProject } from "./project-status/fixtures.js";
// Synthetic default story props, shared with consumers.
export const eyeDefault = { size: 16 };
export const badgeDefault = { children: "Building", tone: "neutral", size: "sm" };
export const buttonDefault = { children: "Keep", variant: "primary", size: "compact" };
export const fieldDefault = { label: "Title", hint: "Shown on the card." };
export const numberTickerDefault = { value: 29, duration: 900 };
export const progressDefault = { value: 2, max: 5, label: "Shipped this week", valueText: "2 of 5 shipped", showLabel: true };
export const sparklineDefault = { values: [0, 2, 1, 4, 3, 0, 0, 5, 7, 2, 1, 3, 6, 4], label: "Activity, 14 days: 38 events, busiest 7" };
export const changeSummaryDefault = {
    title: "Since you were here",
    period: "21 days",
    changes: [
        { label: "Shipped", change: "3 shipped", tone: "good" },
        { label: "New work", change: "2 filed", tone: "neutral" },
        { label: "Building", change: "Down from 4 to 1", tone: "bad", direction: "down" },
        { label: "Comments", change: "11 from the lead", tone: "neutral" },
    ],
};
export const projectStatusDefault = { data: busyProject, size: "full" };
export const aiStatusDefault = { state: { phase: "waiting" } };
export const stepsListDefault = { data: mixedCard, forms: { step: "#step", ask: "#ask", park: "#park" }, defaultOpen: true };
export const prototypeFrameDefault = { pageId: "sample", title: "Synthetic step trial" };
// The site supplies adapter.decide and optional adapter.undo; these no-ops render the pending story's look without services.
export const proposalCardDefault = { proposal: {
        "schemaVersion": 1,
        "id": "prop-demo-1",
        "revision": 1,
        "summary": "Send Riley the revised deck by Friday",
        "origin": "From meeting \u00b7 10:42",
        "evidence": [
            {
                "quote": "I can get you the revised deck by Friday.",
                "source": {
                    "kind": "transcript",
                    "label": "You \u00b7 12:04 in the transcript",
                    "ref": "trn-demo-1"
                }
            }
        ],
        "destination": {
            "kind": "daybreak-task",
            "label": "Planner \u00b7 Today"
        },
        "author": {
            "kind": "model",
            "ref": "demo-model"
        },
        "state": "pending"
    } };
export const proposalCardAdapterNoop = {
    canDecide: true, canUndo: true,
    async decide() { return proposalCardDefault.proposal; },
    async undo() { return proposalCardDefault.proposal; },
};
// The site supplies adapter.submit; this no-op renders the open story's look without services.
export const clarifyPromptDefault = { request: {
        "schemaVersion": 1,
        "id": "clarify-demo-1",
        "questions": [
            {
                "id": "tone",
                "text": "Which tone should the cover letter use?",
                "options": [
                    {
                        "id": "plain",
                        "label": "Plain"
                    },
                    {
                        "id": "warm",
                        "label": "Warm",
                        "description": "Friendly, a little personal",
                        "recommended": true
                    },
                    {
                        "id": "formal",
                        "label": "Formal"
                    }
                ]
            }
        ]
    } };
export const clarifyPromptAdapterNoop = { async submit() { } };
// statusTilesHtml takes data only; the host renders its HTML and supplies links via hrefs. No function props are needed.
export const statusTilesDefault = {
    shipped: { count: 34, summary: "Sample report, Draft walkthrough and 32 more" },
    building: { count: 34, building: 22, review: 8, needsYou: 4, summary: "18 live sessions" },
    agents: {
        awake: 4, total: 5, asleep: 1, stuck: [], needsYou: 1,
        faces: [
            { name: "Build lead", avatar: "B", asleep: false },
            { name: "Design lead", avatar: "D", asleep: false },
            { name: "Ops lead", avatar: "O", asleep: false },
            { name: "Review worker", avatar: "R", asleep: false },
            { name: "Docs worker", avatar: "W", asleep: true },
        ],
    },
    usage: { accounts: [{ name: "Claude", left: 18, even: 84, reset: "Resets Wed 10:00", stale: false }, { name: "ChatGPT", left: 61, even: 84, reset: "Resets Wed 10:00", stale: false }] }
};
// Synthetic stress content for story layouts.
export const longContent = {
    name: "Alexandra Winterbourne Montgomery-Santos",
    title: "A detailed proposal for coordinating the next release across every project team",
    number: 1234567,
    label: "Benachrichtigungseinstellungen verwalten",
};
