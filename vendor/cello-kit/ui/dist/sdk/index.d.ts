/** The UI SDK release sdk.css was written and checked against. Pin this exact version in the app. */
export declare const UI_SDK_VERSION = "0.1.0-beta.13";
/** UI SDK components sdk.css styles, by their entry name (`@ui-sdk/react/<name>`, `@ui-sdk/svelte/<name>`). */
export declare const UI_SDK_COMPONENTS: readonly ["alert-dialog", "dialog", "menu", "select", "tabs", "tooltip"];
export type UiSdkComponent = (typeof UI_SDK_COMPONENTS)[number];
