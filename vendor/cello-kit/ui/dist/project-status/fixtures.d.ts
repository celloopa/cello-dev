import type { ProjectStatusData } from "./project-status.ts";
/** A busy project: two things wait on him, two are building, some are built, shipped, not started and scheduled. */
export declare const busyProject: ProjectStatusData;
/** A quiet project: nothing building, none shipped this week, one thing still waiting on him. */
export declare const quietProject: ProjectStatusData;
/** A project with only a schedule: it shows under runs by itself, never as building. */
export declare const scheduleProject: ProjectStatusData;
