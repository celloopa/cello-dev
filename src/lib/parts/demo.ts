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

/** The two files Rowan drops in, and the role resume each becomes. */
export const FILES = [
  { file: "Design engineer.pdf", role: "Design Engineer" },
  { file: "Product designer.pdf", role: "Product Designer" },
];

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

/** The ghost's gloat on Keep (voice.ts GLOATS). */
export const GLOAT = "Not bad for a ghost.";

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
/** The lines the tailoring changes, and the one the story declines (the line with the new number). */
export const CHANGED = RESUME.flatMap((l, i) => (l.after ? [i] : []));
export const DECLINE = RESUME.findIndex((l) => l.check);
/** The changed line after it: its before card is open once the story has declined the first. */
export const PEEK_NEXT = CHANGED[CHANGED.indexOf(DECLINE) + 1]!;
export const HEADINGS = RESUME.filter((l) => l.kind === "head").map((l) => l.text);

/** What the Keep toast says it kept, as the app's summarize() does: "Changed: summary, 3 bullets, 1 skill". */
export function keptSummary(declined: number[]) {
  const n = { summary: 0, bullet: 0, skill: 0 };
  for (const i of CHANGED) if (!declined.includes(i)) n[RESUME[i]!.noun!]++;
  const parts = [n.summary ? "summary" : "", n.bullet ? plural(n.bullet, "bullet") : "", n.skill ? plural(n.skill, "skill") : ""].filter(Boolean);
  return parts.length ? `${WORDS.changed(parts.join(", "))}. ${GLOAT}` : GLOAT;
}

/** Quick questions (proposal 0020) the tailoring asks, and what Rowan answers; the third is skipped. */
export const QUESTIONS = [
  { q: "Your Tokenset line doesn't say what it changed. How much faster did a design change reach production?", a: "From about two weeks to the same day" },
  { q: "Did you lead the WCAG 2.2 AA work, or do it with others?", a: "I led it, with two engineers" },
  { q: "The posting asks for React Native. Have you built anything with it, even on the side?", a: "" },
];
export const QQ_REPLY = "Added the speed to the Tokenset line and that you led the accessibility work. React Native stays off: it's in Fit as a gap to prepare.";

/** The cover letter, from the tailored resume, in Rowan's voice (two letters of theirs in Memory). */
export const LETTER = [
  "Dear Fernwood hiring team,",
  "Canopy's next chapter is the work I've been doing at Larkspur Labs for three years. I lead Meadow, our design system: 60 React components, the tokens behind them and the docs five product teams build from.",
  "I built Tokenset because I wanted one source of truth from Figma to production. Design changes now ship the same day instead of in two weeks, and I'd love to build that pipeline for Canopy.",
  "Accessibility is part of how I build, not a final pass: I led our move to WCAG 2.2 AA across 80 screens with two engineers.",
  "I'd be glad to walk you through Meadow and Tokenset.",
  "Maya Brennan",
];
export const VOICE_LETTERS = 2;
/** An application question pasted into the chat, and the answer the ghost drafts. */
export const QUESTION = "Why do you want to work at Fernwood?";
export const ANSWER = "Canopy is at the point Meadow was three years ago: good components, and a token pipeline still to build. That's the part I like most, and the part I've done.";

/** The read-back of Rowan's PDF: the posting's key terms the text came out with. */
export const TERMS = { read: 9, of: 11 };

// As the app's Fit tab is now ("the best few first"): gaps ordered by bang for the time, each tagged with how long it
// takes (voice.ts FIT.efforts), "Start here" on the first, and one or two is enough before applying.
export const FIT = {
  line: "A strong match on design systems. Lead with Meadow.",
  enough: "You don't need every gap closed. Start with the quick ones, then apply while the posting is fresh.",
  items: [
    { text: "Style Dictionary", effort: "Quick", proof: "Tokenset already does the same job: skim the docs and say so" },
    { text: "Leading a team", effort: "An evening", proof: "Prepare the mentoring story: two junior designers" },
    { text: "React Native", effort: "Long game", proof: "How to talk about it: the same tokens, one more platform" },
  ],
};
/** Ticked as the chapter plays: two is enough to send it. */
export const TICKED = [0, 1];

// Research links come from a web search, never typed by the AI (these are real pages on those sites).
// The top three, each with its best link (the rest wait behind "+N more"); topics 4–5 fold under "If you have time".
export const RESEARCH = [
  { topic: "Design tokens", title: "Design Tokens Format Module", host: "w3.org", more: 2 },
  { topic: "Token pipeline", title: "Style Dictionary documentation", host: "styledictionary.com", more: 0 },
  { topic: "Component docs", title: "Storybook: why Storybook?", host: "storybook.js.org", more: 1 },
];
export const RESEARCH_LATER = 2;

// The board Rowan's Fernwood card lands on: Rowan's demo seed, in the app's six columns. Rejected and Ghosted start
// folded into strips (the app's board, Cello 2026-10-27). Lines as the app's card writes them (App.tsx CardWhen).
export const STATUSES = ["Saved", "Applied", "Interviewing", "Offer", "Rejected", "Ghosted"] as const;
export type Status = (typeof STATUSES)[number];
export const FOLDED: Status[] = ["Rejected", "Ghosted"];
export const BOARD: { role: string; company: string; status: Status; days: number; meta: string }[] = [
  { role: "Design Engineer — Talent Community", company: "Brisk Analytics", status: "Saved", days: 2, meta: "Design Engineer · Location flexible" },
  { role: "Design Technologist, Maps Platform", company: "Halcyon Maps", status: "Applied", days: 9, meta: "Design Engineer · Remote (US)" },
  { role: "Staff Product Designer, Design Systems", company: "Quarry & Pine", status: "Interviewing", days: 3, meta: "Product Designer · Seattle, WA" },
  { role: "Senior UI Engineer", company: "Cobalt Atlas", status: "Offer", days: 1, meta: "Design Engineer · Oakland, CA" },
  { role: "Product Design Engineer", company: "Lumen Freight", status: "Ghosted", days: 6, meta: "Design Engineer · San Francisco, CA" },
];
/** "Added 2 days ago", "Applied today", "Marked ghosted 6 days ago": the card's line. */
export function cardWhen(status: Status, days: number) {
  const w = WORDS.board.when;
  const verb = status === "Saved" ? w.added : status === "Ghosted" ? w.ghosted : WORDS.statuses[status];
  return w.line(verb, days <= 0 ? w.today : days === 1 ? w.yesterday : w.daysAgo(days));
}

/** A follow-up a week from now at 10 AM, as the reminder's line says it ("Wed, Nov 4, 10 AM"; RemindMe.tsx whenLabel). */
export function inAWeek(now = new Date()) {
  const at = new Date(now);
  at.setDate(at.getDate() + 7);
  at.setHours(10, 0, 0, 0);
  return `${at.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}, ${at.toLocaleTimeString("en-US", { hour: "numeric" })}`;
}

// The ghost check on Rowan's Fernwood posting (the app's ghostCheck() scores it): up 72 days, reposted once, pay listed,
// which comes to 44%, "Some cobwebs". Wording from GHOST_CHECK in web/src/voice.ts.
const DAY = 86_400_000;
export const GHOST = {
  job: () => ({ status: "Saved" as const, posting: "Senior Design Engineer, Design Systems · Fernwood Commerce · $165,000–$195,000", info: { pay: "$165,000–$195,000" } as never,
    dates: { posted: new Date(Date.now() - 72 * DAY).toISOString(), reposted: true } as never }),
  bands: { low: "Looks alive", mid: "Some cobwebs", high: "Pretty spooky" },
  chip: { low: "Posting: looks alive", mid: "Posting: some cobwebs", high: "Posting: pretty spooky" },
  joke: "Ghost to ghost: I see a few cobwebs.",
  signs: {
    old: (d: number) => `Up ${d} days`,
    posted: (d: number) => `Posted ${d} days ago`,
    fresh: (d: number) => `Posted ${d} days ago`,
    reposted: () => "Reposted",
    pay: () => "Pay range listed",
    noPay: () => "No pay range",
    noDate: () => "No posting date found",
  },
};
