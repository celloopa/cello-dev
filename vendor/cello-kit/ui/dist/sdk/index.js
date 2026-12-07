// What sdk.css covers. The kit ships the look only: apps install @ui-sdk/<framework> and @ui-sdk/core themselves, at
// exactly UI_SDK_VERSION, and import the parts from there (docs/ui-sdk.md). No UI SDK type appears in the kit's API.
/** The UI SDK release sdk.css was written and checked against. Pin this exact version in the app. */
export const UI_SDK_VERSION = "0.1.0-beta.13";
/** UI SDK components sdk.css styles, by their entry name (`@ui-sdk/react/<name>`, `@ui-sdk/svelte/<name>`). */
export const UI_SDK_COMPONENTS = ["alert-dialog", "dialog", "menu", "select", "tabs", "tooltip"];
