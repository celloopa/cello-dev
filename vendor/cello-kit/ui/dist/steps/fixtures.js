/** Eight steps in every state: seen, seen, said, skip, stuck with a line and photo, waiting, eyes to do, to do. */
export const mixedCard = {
    ticket: "SAM-8", title: "Set up the review tool with your work account", card: "stuck", lead: "Operations lead", where: "PC · about 25 min", asked: false,
    steps: [
        { id: "s1", text: "Download the installer", kind: "observable", state: "seen", by: "lead", words: "Found on the PC at 2:10", open: false },
        { id: "s2", text: "Run it", kind: "observable", state: "seen", by: "lead", words: "Version 1.4 is installed", open: false },
        { id: "s3", text: "Sign in with your work account", kind: "eyes", state: "said", by: "owner", open: false },
        { id: "s4", text: "Turn off telemetry", kind: "observable", state: "skip", by: "lead", words: "It was already off", open: false },
        { id: "s5", text: "Paste the access code when it asks", kind: "observable", state: "stuck", by: "owner", words: "It never asks for a code.", photos: [{ id: "att-sample-photo", width: 120, height: 120 }], open: true, guards: true },
        { id: "s6", text: "Ask their support to approve the account", kind: "observable", state: "waiting", by: "lead", words: "Sent 2:40. They usually answer within a day", open: true },
        { id: "s7", text: "Open the app and check your list loads", kind: "eyes", state: "todo", open: true },
        { id: "s8", text: "Send one test message", kind: "observable", state: "todo", open: false },
    ],
};
/** Every step his to judge, every one confirmed: the card is checked on his last confirm. */
export const allEyesChecked = {
    ticket: "SAM-9", title: "Check the menu clears the clock", card: "checked", lead: "Kit lead", where: "Phone · about 2 min", asked: false,
    steps: [
        { id: "s1", text: "Open the menu on the phone", kind: "eyes", state: "said", by: "owner", open: false },
        { id: "s2", text: "Look that the clock stays clear", kind: "eyes", state: "said", by: "owner", open: false },
    ],
};
/** Nothing done yet: the first step is the next. */
export const freshCard = {
    ticket: "SAM-10", title: "Connect the shelf to your assistant", card: "in_progress", lead: null, where: "Desk · about 3 min", asked: false,
    steps: [
        { id: "s1", text: "Open Connectors and find the shelf", kind: "observable", state: "todo", open: true },
        { id: "s2", text: "Paste the address and save", kind: "observable", state: "todo", open: false },
    ],
};
/** The lead checking one step, and one his to judge next. */
export const checkingCard = {
    ticket: "SAM-11", title: "Install the code editor with your work account", card: "in_progress", lead: "Operations lead", where: "PC · about 10 min", asked: true,
    steps: [
        { id: "s1", text: "Download and run the installer", kind: "observable", state: "seen", by: "lead", words: "Found version 1.4 on the PC", open: false },
        { id: "s2", text: "Sign in with your work account", kind: "eyes", state: "said", by: "owner", open: false },
        { id: "s3", text: "Add the project folder", kind: "observable", state: "checking", by: "lead", words: "Looking for it now", open: true },
        { id: "s4", text: "Ask it one small thing", kind: "eyes", state: "todo", open: true },
    ],
};
