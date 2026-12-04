import "./PrototypeFrame.css";
export interface PrototypeFrameProps {
    /** Shelf origin (or a path prefix); leave empty when the shelf serves this page. */
    shelfUrl?: string;
    pageId: string;
    /** A descriptive title for the embedded prototype. */
    title: string;
    initialSize?: "phone" | "desk";
    height?: number;
    className?: string;
}
/** The shelf owns the frame document, kit CSS injection and CSP; this is its sandboxed viewer. */
export declare function PrototypeFrame({ shelfUrl, pageId, title, initialSize, height, className }: PrototypeFrameProps): import("react").JSX.Element;
