// Synthetic projects for the stories and tests (KIT-392): invented names and tickets, never real work.
/** A busy project: two things wait on him, two are building, some are built, shipped, not started and scheduled. */
export const busyProject = {
    space: "sample",
    name: "Sample",
    lead: { name: "Sample lead", state: "coding" },
    waitsOnHim: [
        { key: "SMP-901", title: "Walk the new sample onboarding, four screens", age: "4 days", href: "#SMP-901" },
        { key: "SMP-877", title: "Pick a name for the saved-search alert", age: "9 hours", href: "#SMP-877" },
    ],
    building: [
        { key: "SMP-910", title: "A calmer empty state for the sample queue", who: "Sample lead", age: "2 hours", href: "#SMP-910" },
        { key: "SMP-905", title: "Keyboard shortcuts sheet", who: "Sample worker", age: "1 day", href: "#SMP-905" },
    ],
    builtWaiting: 3,
    builtWaitingOn: [
        { who: "Kit lead", owner: false, reason: "merge", count: 2, href: "#SMP-921" },
        { who: "Ghosted lead", owner: false, reason: "review", count: 1, href: "#SMP-920" },
    ],
    shipped7d: 12,
    notStarted: 4,
    runsByItself: 2,
    next: { line: "Walk the new sample onboarding, about 20 minutes on your phone", href: "#SMP-901" },
    lastActivity: { at: "2026-12-01T10:00:00.000Z", age: "12 minutes" },
};
/** A quiet project: nothing building, none shipped this week, one thing still waiting on him. */
export const quietProject = {
    space: "quiet",
    name: "Quiet sample",
    lead: null,
    waitsOnHim: [{ key: "QUI-90", title: "Put the sample test build on your phone", age: "8 days", href: "#QUI-90" }],
    building: [],
    builtWaiting: 0,
    shipped7d: 0,
    notStarted: 3,
    runsByItself: 0,
    next: { line: "Put the sample test build on your phone", href: "#QUI-90" },
    lastActivity: { at: "2026-11-23T10:00:00.000Z", age: "8 days" },
};
/** A project with only a schedule: it shows under runs by itself, never as building. */
export const scheduleProject = {
    space: "sched",
    name: "Scheduled sample",
    lead: { name: "Sample lead", state: "asleep, idle" },
    waitsOnHim: [],
    building: [],
    builtWaiting: 0,
    shipped7d: 0,
    notStarted: 0,
    runsByItself: 1,
    next: null,
    lastActivity: { at: "2026-11-30T10:00:00.000Z", age: "1 day" },
};
