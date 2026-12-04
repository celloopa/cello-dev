import { type ComponentPropsWithRef, type ReactNode } from "react";
import "./Card.css";
type CardElement = "div" | "section" | "article" | "li";
export interface CardProps extends ComponentPropsWithRef<"div"> {
    /** The element it renders as: section or article for a landmark-like card, li inside a list of cards. */
    as?: CardElement;
    /** The whole card is a click target: a link or button in the header's title covers it; other controls stay their own. */
    interactive?: boolean;
    /** Shown as picked: a darker tray and a firmer edge. Put aria-current or aria-pressed on the title's link or button. */
    selected?: boolean;
    /** Something that can wait: a dashed, lighter tray and muted text, so it never outweighs the cards around it. */
    muted?: boolean;
}
/** One card on the kit's roles. Its class is `kit-card`; data-selected and data-muted carry the states. */
export declare function Card({ as, interactive, selected, muted, className, children, ...rest }: CardProps): import("react").JSX.Element;
export interface CardHeaderProps extends Omit<ComponentPropsWithRef<"div">, "title"> {
    /** Text, or a link or button that makes the whole card a click target when the Card is interactive. */
    title?: ReactNode;
    /** A quiet line under the title. */
    description?: ReactNode;
    /** Something small before the title: an icon or a mark. */
    icon?: ReactNode;
    /** Something at the end of the title line: a badge, a button. */
    action?: ReactNode;
    /** The title's element: h3 by default; pick the level that fits the page's outline. */
    titleAs?: "h2" | "h3" | "h4" | "p";
}
export declare function CardHeader({ title, description, icon, action, titleAs, className, children, ...rest }: CardHeaderProps): import("react").JSX.Element;
export type CardContentProps = ComponentPropsWithRef<"div">;
export declare function CardContent({ className, ...rest }: CardContentProps): import("react").JSX.Element;
export type CardFooterProps = ComponentPropsWithRef<"div">;
/** A row on the tray under the card: a status or meta at the start, actions at the end. Put it directly inside Card. */
export declare function CardFooter({ className, ...rest }: CardFooterProps): import("react").JSX.Element;
export {};
