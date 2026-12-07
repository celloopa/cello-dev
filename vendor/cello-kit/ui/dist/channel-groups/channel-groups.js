/** Shared by the server fallback, rail and phone drawer. Unknown channels are projects. */
export const CHANNEL_GROUPS = ["Work system", "Projects", "Life"];
export function channelGroup(value) {
    return ["core", "all", "hive", "kit", "prim", "ops"].includes(value) ? "Work system" : ["music", "studio", "memos"].includes(value) ? "Life" : "Projects";
}
