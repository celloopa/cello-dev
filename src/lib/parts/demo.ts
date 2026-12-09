// Synthetic source: ghosted-app/web/src/landing/demo.ts. Portfolio variation: Rowan Ellis is renamed
// Maya Brennan from demo/personas.ts, with example-domain contact strings. Resume and letter text remain invented.
// The landing story's demo: Maya Brennan (sampleResume.ts), a design engineer, from two resumes to applying at Fernwood
// Commerce. Every name, company and link is made up (example domains), so the page never shows a tester's real data. The
// other jobs on the board are Rowan's demo seed (web/src/demo/seeds/jobs.ts): Brisk, Halcyon Maps, Quarry & Pine, Cobalt
// Atlas and Lumen Freight.
//
// The page is English only and reads no copy.* (it loads before the app, and copy follows the visitor's language), so the
// app's words it shows are written out in WORDS below. web/test/landingCopy.test.ts checks each one against copy/en, so
// when the app's wording changes, the landing's test fails until this file follows.

export const PERSON = { name: "Maya Brennan", contact: "Oakland, CA · maya@example.com · maya.example.com" };

export const JOB = {
  role: "Senior Design Engineer, Design Systems",
  company: "Fernwood Commerce",
  url: "jobs.fernwood.example/design-engineer",
  category: "Design Engineer",
};

const plural = (n: number, word: string) => `${n} ${n === 1 ? word : `${word}s`}`;

/** The app's words, as copy/en has them (checked by web/test/landingCopy.test.ts). */
export const WORDS = {
  // the first-resume screen's drop zone (copy.app.onboarding), drawn small in the landing's three steps (ThreeSteps.tsx)
  firstResume: { drop: "Drop your resume here", choose: "or choose a file" },
  // import: several resumes at once (copy.app.onboarding.several) and the sidebar's family (copy.app.sidebar)
  several: {
    title: (n: number) => `${n} resumes`,
    lede: "They become one base resume with everything in them, and a role resume for each kind of role.",
    cost: (files: number, requests: number) => `${files} files: ${requests === 0 ? "no AI needed" : requests === 1 ? "1 AI request" : `${requests} AI requests`}`,
    waiting: "Waiting",
    reading: "Reading…",
    read1: "Read",
    nameLabel: "Role resume name",
    newRole: "A new role resume",
    make: "Make my resumes",
    back: "Back to one file",
  },
  sidebar: {
    resumes: "Resumes",
    import: "Import",
    baseDetail: "Everything you've done",
    roleDetail: (jobs: number) => `Role resume · ${plural(jobs, "job")}`,
  },
  baseResume: "Base resume",
  // New job (copy.app.newJob, copy.app.later)
  newJob: {
    title: "New job",
    titleMuted: "Paste its link. Ghosted reads the posting.",
    read: "Read it",
    tailor: "Tailor my resume",
    words: (n: number) => `${n.toLocaleString("en-US")} words`,
    greenhouse: "Read via Greenhouse",
    lookRole: (category: string) => `Looks like a ${category} job: tailors from your ${category} role resume.`,
  },
  later: {
    save: "Save for later",
    bell: "Set a reminder",
    running: "Tailoring your resume",
    runningLine: "About a minute. Read the posting or jot notes while it works, or go anywhere in Ghosted: I'll tell you when it's ready. Keep Ghosted open until then.",
    stop: "Stop",
    titleFollowUp: "Remind me to follow up",
    inWeek: "In a week",
    emailSet: (when: string) => `Reminder set: ${when}`,
    emailSetDetail: "Ghosted will email you then.",
    cardLine: (when: string) => `Reminder: ${when}`,
  },
  // a job's page (copy.app.job, copy.common)
  status: "Status",
  statuses: { Saved: "Saved", Applied: "Applied", Interviewing: "Interviewing", Offer: "Offer", Rejected: "Rejected", Ghosted: "Ghosted" },
  resume: "Resume",
  coverLetter: "Cover letter",
  // the chat (copy.workspace.chat, copy.app.tailoredIntro, copy.workspace.notes)
  chat: {
    tab: "Chat",
    editDirectly: "Edit directly",
    placeholder: "Ask for a change, or paste an application question…",
    send: "Send",
    thinking: "Thinking",
    saveAnswer: "Save as answer",
    draftLetter: "Write a cover letter for this job from my tailored resume.",
  },
  tailoredIntro: (archetype?: string) => `Here's a tailored version${archetype ? `, starting from your ${archetype} role resume` : ""}. Yellow is what changed from your ${archetype ? "role resume" : "base resume"}.`,
  letterNote: (updated: boolean) => `✓ ${updated ? "Updated" : "Wrote"} your cover letter. It's under Cover letter, next to the resume.`,
  voiceOn: (n: number) => (n ? `Writing in your voice, from ${n} ${n === 1 ? "letter" : "letters"}` : "Writing in your voice"),
  // the review (copy.workspace.review, copy.workspace.toast, copy.workspace.changes)
  review: {
    proposal: "AI proposal",
    awaiting: " awaiting your decision. Highlighted text is what changed.",
    drafting: " being written. Keep and Reject come when it's done.",
    changes: (n: number, declined: number) => `${n} change${n === 1 ? "" : "s"}${declined ? ` · ${declined} declined` : ""}`,
    decline: "Decline",
    undoDecline: "Undo",
    was: "Before",
    declined: "Declined",
    editLine: "Edit this line",
    hint: { click: "Hover a yellow line to decline it, or click any line to edit it", tap: "Tap a yellow line to see what it said before, or to decline it" },
    reject: "Reject",
    keep: "Keep",
    newNumber: "New number",
  },
  kept: "Changes kept",
  changed: (list: string) => `Changed: ${list}`,
  // quick questions (copy.workspace.questions)
  questions: {
    title: (n: number) => n === 1 ? "One quick question could make it stronger." : `${n} quick questions could make it stronger.`,
    placeholder: "A few words",
    blankSkips: "Skip any you'd rather not answer.",
    empty: "Answer at least one first.",
    send: "Update my resume",
    notNow: "Not now",
    setAside: (n: number) => n === 1 ? "1 question set aside" : `${n} questions set aside`,
    answer: "Answer them",
    sent: "✓ Answers sent",
  },
  // Download PDF and its read-back (copy.workspace.toolbar, copy.workspace.toast, copy.workspace.readBack)
  download: "Download",
  pdfReady: "PDF ready",
  readBack: {
    title: "Read back like a hiring system:",
    clean: (headings: number, terms: { read: number; of: number } | null) =>
      `name and contact first, ${headings === 1 ? "the heading on its own line" : `all ${headings} headings on their own lines`}${terms ? `, ${terms.read} of ${terms.of} key terms` : ""}.`,
    see: "See what was read",
    dialogTitle: "What a hiring system reads",
    rows: { text: "Text", name: "Name", contact: "Contact", headings: "Headings", terms: "Key terms" },
    ok: {
      text: "Came out as text.",
      name: (name: string) => `“${name}” first.`,
      contact: "At the top, as written.",
      headings: (hs: string[]) => `${hs.join(", ")}: in that order, each on its own line.`,
      terms: (read: number, of: number) => `${read} of the posting's ${of} key terms.`,
    },
  },
  close: "Close",
  // Sent it? (copy.app.appliedAsk) and the board (copy.app.board)
  appliedAsk: {
    title: "Sent it?",
    lede: (job: string) => `If you applied to ${job}, move it to Applied so your board keeps up.`,
    move: "Move to Applied",
    notYet: "Not yet",
    hint: "Not yet? Move it on your board when you send it.",
  },
  board: {
    unfold: (status: string, n: number) => `Show ${status} (${n})`,
    when: { today: "today", yesterday: "yesterday", daysAgo: (d: number) => `${d} days ago`, added: "Added", ghosted: "Marked ghosted", line: (verb: string, ago: string) => `${verb} ${ago}` },
  },
  statusNamed: (status: string) => `Status: ${status}`,
};

/**
 * A resume line. `after` is what the tailoring writes (yellow until Keep); `noun` is how the Keep toast counts it
 * (copy.workspace.changes.nouns); `check` marks a line a check after the AI flags (checks.ts: a number that isn't in
 * the resume); `qq` is the line once the quick questions' answers are in.
 */
export type Line = { kind: "name" | "contact" | "head" | "role" | "bullet" | "text"; text: string; after?: string; noun?: "summary" | "bullet" | "skill"; check?: string; qq?: string };

export const RESUME: Line[] = [
  { kind: "name", text: PERSON.name },
  { kind: "contact", text: PERSON.contact },
  { kind: "head", text: "Summary" },
  { kind: "text", noun: "summary", text: "Design engineer who takes products from rough idea to shipped interface.", after: "Design engineer who owns design systems from Figma variables to shipped React components." },
  { kind: "head", text: "Experience" },
  { kind: "role", text: "Senior Design Engineer · Larkspur Labs · 2022–now" },
  { kind: "bullet", noun: "bullet", text: "Lead the Meadow design system: 60+ React components, tokens and docs for 5 teams.", after: "Lead the Meadow design system: 60+ React components, design tokens and Storybook docs for 5 teams." },
  { kind: "bullet", text: "Cut new-feature UI build time by about 40% by pairing Figma and code components." },
  // the line the checks mark ("3" isn't anywhere in Rowan's resume), and the one the story declines
  { kind: "bullet", noun: "bullet", text: "Built Tokenset, which turns Figma variables into CSS and TypeScript tokens.", after: "Built Tokenset, a token pipeline from Figma to CSS and TypeScript, adopted by 3 teams.", check: "3",
    qq: "Built Tokenset, which turns Figma variables into CSS and TypeScript tokens: design changes ship the same day, not in two weeks." },
  { kind: "bullet", noun: "bullet", text: "Raised the app to WCAG 2.2 AA across 80 screens.", after: "Led accessibility to WCAG 2.2 AA: keyboard paths, focus and screen-reader labels across 80 screens.",
    qq: "Led the move to WCAG 2.2 AA with two engineers: keyboard paths, focus and screen-reader labels across 80 screens." },
  { kind: "role", text: "UX Engineer · Tidewater Health · 2019–2022" },
  { kind: "bullet", text: "Built the patient scheduling flow in React and TypeScript, cutting drop-off by 22%." },
  { kind: "bullet", noun: "bullet", text: "Created the first shared component library, replacing three inconsistent styles.", after: "Created the first shared component library and token set, replacing three inconsistent styles." },
  { kind: "head", text: "Skills" },
  { kind: "text", noun: "skill", text: "Figma, design systems, React, TypeScript, Storybook, accessibility (WCAG)", after: "Design systems, design tokens, Figma, React, TypeScript, Storybook, accessibility (WCAG)" },
];
/** The line the story declines (the line with the new number). */
export const DECLINE = RESUME.findIndex((l) => l.check);

/** The cover letter, from the tailored resume, in Rowan's voice (two letters of theirs in Memory). */
export const LETTER = [
  "Dear Fernwood hiring team,",
  "Canopy's next chapter is the work I've been doing at Larkspur Labs for three years. I lead Meadow, our design system: 60 React components, the tokens behind them and the docs five product teams build from.",
  "I built Tokenset because I wanted one source of truth from Figma to production. Design changes now ship the same day instead of in two weeks, and I'd love to build that pipeline for Canopy.",
  "Accessibility is part of how I build, not a final pass: I led our move to WCAG 2.2 AA across 80 screens with two engineers.",
  "I'd be glad to walk you through Meadow and Tokenset.",
  "Maya Brennan",
];
