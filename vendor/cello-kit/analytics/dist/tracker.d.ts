import { type AccountKind, type EventName, type EventProps } from "./events.ts";
/** Options a client may honour on one capture; posthog-js takes these as they are. */
export interface CaptureOptions {
    send_instantly?: boolean;
    transport?: "XHR" | "fetch" | "sendBeacon";
}
/** What the tracker needs from a vendor SDK. posthog-js fits it as is. */
export interface AnalyticsClient {
    capture(event: string, properties?: Record<string, unknown>, options?: CaptureOptions): void;
    /** `set` holds person properties (PostHog's $set), from contracts/analytics/person.schema.json. */
    identify(distinctId: string, set?: Record<string, unknown>): void;
    reset(): void;
}
export interface TrackerOptions {
    /** The site's stable id ("ghosted", "cello-design"); sent on every event as `site`. */
    site: string;
    /** null while analytics is off (no key, a dev build, a visitor who opted out): every call is then a no-op. */
    client: AnalyticsClient | null;
}
export interface IdentifyOptions {
    /** Sets the person property `account_kind`, so the owner's own use can be told apart from testers'. */
    kind?: AccountKind;
}
type PropsArg<N extends EventName> = EventProps<N> extends never ? [] : [EventProps<N>?];
export interface Tracker {
    track<N extends EventName>(event: N, ...props: PropsArg<N>): void;
    /** Like track, but sent at once by beacon, for a page that is being hidden or closed. */
    trackOnLeave<N extends EventName>(event: N, ...props: PropsArg<N>): void;
    /** After sign-in, with the account's opaque id. */
    identify(accountId: string, options?: IdentifyOptions): void;
    /** On sign-out, so the next person on this browser starts fresh. */
    reset(): void;
}
export declare function createTracker({ site, client }: TrackerOptions): Tracker;
/** Sends scroll_depth once each at 25, 50, 75 and 100 percent. Returns a function that stops watching. */
export declare function watchScrollDepth(tracker: Tracker, path: string, win?: Window): () => void;
/** The attribute that names a click target for rage_click. Its value must be a slug; never put text from the page in it. */
export declare const TRACK_ATTRIBUTE = "data-kit-track";
/** rage_click's target: the nearest data-kit-track slug, else a coarse kind. Never the element's text. */
export declare function clickTarget(target: EventTarget | null): string;
/**
 * Sends rage_click once per burst: 3 or more clicks, each within a second of the last, all within
 * 30 px of the first. `path` may be a function for apps whose route changes. Returns a stop function.
 */
export declare function watchRageClicks(tracker: Tracker, path?: string | (() => string), win?: Window): () => void;
export interface TimerOptions {
    win?: Window;
    /** Milliseconds; defaults to performance.now. */
    now?: () => number;
}
export interface ScreenTimer {
    /** A screen came into view; the one before it, if any, is sent first. */
    enter(screen: string): void;
    /** The current screen was left without another taking its place. */
    leave(): void;
    /** Stops listening for the page being hidden. Sends nothing. */
    stop(): void;
}
/**
 * Sends screen_time for each screen: on enter of the next, on leave, and by beacon when the page is
 * hidden or closed. Hidden time isn't counted, and visits under a second aren't sent.
 */
export declare function screenTimer(tracker: Tracker, { win, now }?: TimerOptions): ScreenTimer;
export interface FlowTimer {
    /** A flow began. One already open is sent as abandoned first. */
    start(flow: string, step?: string): void;
    /** The open flow reached a step; an abandon reports the last one. */
    step(step: string): void;
    /** The flow was finished. Sends nothing. */
    finish(): void;
    /** The person left the flow unfinished (closed it, went elsewhere). */
    abandon(): void;
    /** Stops listening for the page closing. Sends nothing. */
    stop(): void;
}
/**
 * Sends flow_abandoned for a flow left unfinished: on abandon(), on start() of another flow, and by
 * beacon on pagehide. Switching tabs doesn't count as leaving.
 */
export declare function flowTimer(tracker: Tracker, { win, now }?: TimerOptions): FlowTimer;
export {};
