/** Short reading paths, grounded in the corresponding MDX case studies. */
export const projectStories: Record<string, { problem: string; decision: string; outcome: string; mark: string; nowName?: string }> = {
  "asheville-dispensary": {
    nowName: "Asheville Dispensary",
    problem: "Running three brands, the team couldn't easily find the approved file, and the brands' guides and sites had drifted apart.",
    decision: "Build all three from one set of parts, and let each brand bring its own colors, type and imagery.",
    outcome: "One file library, with a portal in each brand's look, is in use. The weekly flower-drop story took seven tools and a few hours; since October 8 it arrives as a draft for review.",
    mark: "/images/project-marks/asheville-dispensary.svg",
  },
  ghosted: {
    nowName: "Ghosted",
    problem: "Tailoring a resume for every job is repetitive. An AI can do it faster, but only if you can see every change it made.",
    decision: "Make each edit a yellow proposal on the real resume, ready to keep, reject, or fix yourself.",
    outcome: "39 people have been invited to test it, and 22 have tailored at least one job (as of December 15). Their reports set what I build next. I haven’t measured hiring outcomes.",
    mark: "/images/project-marks/ghosted.svg",
  },
  vegavengers: {
    nowName: "VegAvengers",
    problem: "Festival dates kept going stale, and every fix had to wait for a developer: me.",
    decision: "Give the editors an admin of their own, and have an AI checker draft fixes, with evidence, for them to approve.",
    outcome: "168 festivals across 66 states and regions are listed (December 2026). Two editors run it every day; the checker suggests, and an editor decides what goes live.",
    mark: "/images/project-marks/vegavengers.svg",
  },
  daybreak: {
    problem: "My planner made me commit the day, and let unfinished work pile up as guilt.",
    decision: "Nothing is late, it just needs a place. The planner and the AI only propose.",
    outcome: "Rebuilt from the ground up and in daily use on Mac and iPhone since October 15. I haven’t tested it with other people yet.",
    mark: "/images/project-marks/daybreak.webp",
  },
};
