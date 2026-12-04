/** Prim's HIVE-54 drawing. Host supplies already-scoped data and decorative avatar markup. */
export interface StatusTilesData {
    shipped: {
        count: number;
        summary: string;
    };
    building: {
        count: number;
        building: number;
        review: number;
        needsYou: number;
        summary: string;
    };
    agents: {
        awake: number;
        total: number;
        faces: Array<{
            name: string;
            avatar: string;
            asleep: boolean;
        }>;
        stuck: string[];
        needsYou: number;
        asleep: number;
    };
    usage: {
        accounts: Array<{
            name: string;
            left: number;
            even: number | null;
            reset: string;
            stale: boolean;
        }>;
        unavailable?: boolean;
    };
    hrefs?: Partial<Record<"shipped" | "building" | "agents" | "usage", string>>;
}
/** Same HTML in server pages and Status tab hosts; all meaningful text wraps. */
export declare function statusTilesHtml(d: StatusTilesData): string;
