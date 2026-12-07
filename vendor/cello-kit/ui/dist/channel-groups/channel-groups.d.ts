/** Shared by the server fallback, rail and phone drawer. Unknown channels are projects. */
export declare const CHANNEL_GROUPS: readonly ["Work system", "Projects", "Life"];
export declare function channelGroup(value: string): typeof CHANNEL_GROUPS[number];
