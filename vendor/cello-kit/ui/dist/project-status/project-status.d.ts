/** Something that waits on him: a question or a walkthrough, with how long it has waited and where it opens. */
export interface ProjectStatusItem {
    key: string;
    title: string;
    /** How long, in words ("4 days"). */
    age: string;
    href: string;
}
/** A ticket being built: who has it, never a raw key name. */
export interface ProjectStatusBuilding extends ProjectStatusItem {
    who: string;
}
/** Built work grouped by whose turn it is; optional so existing hosts can adopt it additively. */
export interface ProjectStatusWaiter {
    who: string | null;
    owner: boolean;
    reason: string;
    count: number;
    href: string;
}
export interface ProjectStatusLead {
    name: string;
    /** The session state in words ("coding", "asleep, thinking"). */
    state: string;
    /** The host's own avatar markup, decorative (the words beside it name the lead). Trusted: the host draws it. */
    avatar?: string;
}
/** The one read, as projectStatus(space) gives it. */
export interface ProjectStatusData {
    space: string;
    /** The project's name as the page shows it. */
    name: string;
    lead: ProjectStatusLead | null;
    /** Oldest first. */
    waitsOnHim: ProjectStatusItem[];
    /** Newest first. */
    building: ProjectStatusBuilding[];
    builtWaiting: number;
    builtWaitingOn?: ProjectStatusWaiter[];
    shipped7d: number;
    notStarted: number;
    runsByItself: number;
    /** One line, and the thing it opens. */
    next: {
        line: string;
        href: string;
    } | null;
    /** The newest event in the space. */
    lastActivity: {
        at: string;
        age: string;
    } | null;
}
export type ProjectStatusSize = "strip" | "full" | "docked" | "fold";
/** Every word it shows. Apps override any of these (decision 7). */
export interface ProjectStatusStrings {
    waits: string;
    building: string;
    built: string;
    shipped: string;
    none: string;
    notStarted: string;
    runs: string;
    next: string;
    nothingNext: string;
    open: string;
    noLead: string;
    quiet: string;
    nothingOpen: string;
    lastActivity(age: string): string;
    stripSaid(name: string, parts: string[]): string;
    more: string;
    less: string;
    needsYou: string;
    needYou: string;
    waiting: string;
    waitingOn(who: string): string;
    on(who: string): string;
    moreWaiters(n: number): string;
    you: string;
    unnamed: string;
    review: string;
}
export declare const defaultProjectStatusStrings: ProjectStatusStrings;
export interface ProjectStatusOptions {
    size?: ProjectStatusSize;
    /** Prefix for the ids inside, so two copies on one page stay apart. */
    id?: string;
    /** The project name's heading level; the group labels sit one below. */
    level?: 2 | 3;
    strings?: Partial<ProjectStatusStrings>;
}
/** The loop: what runs by itself (the PRIM status sheet's drawing), in the marks' 20 box. */
export declare function loopMark(size?: number): string;
/** What the strip says aloud: the same counts, in its order, with the zeros left out. */
export declare function projectStatusStripWords(d: ProjectStatusData, strings?: Partial<ProjectStatusStrings>): string;
/**
 * The status's short line, for a title's second line (the phone's top bar, HIVE-2): the strip's counts without the
 * project's name, most pressing first, or "Nothing open".
 */
export declare function projectStatusShortWords(d: ProjectStatusData, strings?: Partial<ProjectStatusStrings>): string;
/** Closed words, in reading order; omit zeros and keep the full backlog in the open body. */
export declare function projectStatusClosedWords(d: ProjectStatusData, strings?: Partial<ProjectStatusStrings>, compact?: boolean): string;
/** The compact summary: worded counts and named waiters, with zeros omitted. */
export declare function projectStatusStrip(d: ProjectStatusData, o?: {
    size?: number;
    strings?: Partial<ProjectStatusStrings>;
}): string;
/**
 * The project status as markup, in one of its sizes. Every value is escaped except the lead's avatar, which is the
 * host's own drawing.
 */
export declare function projectStatusHtml(d: ProjectStatusData, o?: ProjectStatusOptions): string;
