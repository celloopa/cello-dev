import "./ProjectStatus.css";
import { type ProjectStatusData, type ProjectStatusSize, type ProjectStatusStrings } from "./project-status.ts";
export interface ProjectStatusProps {
    /** The one read, as the ticket service's projectStatus(space) gives it. */
    data: ProjectStatusData;
    /** strip (the collapsed form anywhere), full, docked (full on a page's side) or fold (strip and Next, the rest on tap). */
    size?: ProjectStatusSize;
    /** Prefix for the ids inside, so two copies on one page stay apart. */
    id?: string;
    /** The project name's heading level. */
    level?: 2 | 3;
    strings?: Partial<ProjectStatusStrings>;
}
/**
 * The project status (KIT-392) for a React host. It draws the very markup the ticket service's pages draw
 * (project-status.ts), so a chat, a ticket and a channel show one object: every value is escaped there, and the lead's
 * avatar is the host's own trusted drawing. Its root is `.kit-pstatus` with data-size="strip", "full", "docked" or "fold".
 */
export declare function ProjectStatus({ data, size, id, level, strings }: ProjectStatusProps): import("react").JSX.Element;
