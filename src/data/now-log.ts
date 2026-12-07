/** Public, dated changes, newest first. One plain sentence per entry. */
export interface NowLogEntry {
  date: `${number}-${number}-${number}`;
  project: string;
  text: string;
  href?: string;
}

export const nowLog: NowLogEntry[] = [
  { date: "2026-12-03", project: "Ghosted", text: "Ghosted checks that a job is still posted before you spend time tailoring for it.", href: "https://ghosted.cello.design" },
  { date: "2026-12-03", project: "cello.design", text: "I'm rebuilding this site as a walk up Mt Hood, one painted place per section." },
  { date: "2026-12-02", project: "Ghosted", text: "Ghosted tracks what happens after you apply: how you sent it, whether anyone replied, and which channels get answers.", href: "https://ghosted.cello.design" },
];

export const latestNowLog = [...nowLog].sort((a, b) => b.date.localeCompare(a.date));
/** The newest entry for one project, or undefined: a case study shows where its work is now (CDEV-115). */
export const latestFor = (project: string) => latestNowLog.find(entry => entry.project === project);
export const formatLogDate = (date: string, month: "short" | "long" = "short", year = false) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month, day: "numeric", ...(year ? { year: "numeric" } : {}), timeZone: "UTC",
  });
