# @cello-kit/analytics

Page, click and onboarding analytics on the shared event names in [`contracts/analytics`](../../contracts/analytics). It sends only typed events, never clicked text, typed text or document content. PostHog is today's tool (US cloud), behind a small client interface so it can be swapped.

## Install

Pin `@cello-kit/analytics` and `@cello-kit/contracts` from the same tag. A Coolify build can't fetch the private repo, so deployed apps vendor both packages ([docs/consuming.md](../../docs/consuming.md)); keep `dist/` out of `.gitignore` and `.dockerignore`. `posthog-js` is the app's own dependency.

## Browser

```ts
import posthog from "posthog-js";
import { createTracker, posthogOptions, watchScrollDepth } from "@cello-kit/analytics";

const key = import.meta.env.VITE_POSTHOG_KEY;            // the project key, from the app's env
posthog.init(key, posthogOptions({ kind: "public" }));    // or "signed-in"; replay and heatmaps are off unless asked
const analytics = createTracker({ site: "ghosted", client: key ? posthog : null });

analytics.track("page_view", { path: location.pathname });
watchScrollDepth(analytics, location.pathname);
analytics.track("cta_click", { cta: "request-invite", path: "/" });
```

- **Public pages** run cookieless (`cookieless_mode: "always"`, which must also be switched on in the PostHog project settings).
- **Signed-in pages** keep the id in memory only. Call `analytics.identify(accountId)` (or `identify(accountId, { kind })`, below) after sign-in with the account's opaque id; it throws on anything that looks like an email, name or code. Call `analytics.reset()` on sign-out.
- **Replay** (`replay: true`) masks every text node and every input. One element's text shows only if it or an ancestor has `data-kit-unmask`; never put that on personal content. Unverified against a real recording yet: check the first replays.
- Autocapture and automatic pageviews are off, so send `page_view` yourself on each route change.
- `client: null` (no key, dev, opted out) makes every call a no-op.

## Where people get stuck

```ts
import { flowTimer, screenTimer, watchRageClicks } from "@cello-kit/analytics";

const screens = screenTimer(analytics);       // screen_time
screens.enter("first_resume");                // on each route change; the previous screen is sent

const flows = flowTimer(analytics);           // flow_abandoned
flows.start("tailoring", "pick_resume");
flows.step("review");
flows.finish();                               // or flows.abandon() when they close it unfinished

watchRageClicks(analytics, () => location.pathname);   // rage_click
analytics.track("error_shown", { area: "upload", code: "file_too_large" });
```

- `screenTimer` doesn't count time the tab was hidden, sends by beacon when the page is hidden or closed, and skips visits under a second.
- `flowTimer` sends an open flow as abandoned when another flow starts, on `abandon()`, and by beacon on `pagehide`. Switching tabs isn't leaving.
- `watchRageClicks` sends once per burst of 3 or more clicks, each within a second of the last and within 30 px of the first. Name a target with `data-kit-track="tailor-button"` (a slug, never page text); otherwise it's `button`, `link` or `other`.
- `analytics.trackOnLeave(event, props)` is `track` sent at once by beacon, for your own events on `pagehide`.
- Names (`screen`, `flow`, `step`, `area`, `code`, `target`) are slugs: lowercase letters, digits, `_` and `-`.

**Account kind.** `analytics.identify(accountId, { kind: "admin" })` sets the person property `account_kind` (`tester` or `admin`, from `contracts/analytics/person.schema.json`), so funnels can filter the owner's own use in or out. Don't identify or track demo accounts.

## Server

```ts
import { createServerSender } from "@cello-kit/analytics/server";
const send = createServerSender({ apiKey: process.env.POSTHOG_KEY!, site: "ghosted" });
await send("invite_sent", { distinctId: inviteId }, { source: "manual" });   // false on failure, never throws on the network
```

Use the same opaque id the browser identifies with, so server and browser events join one person. Before an account exists, use an opaque invite id.

## Adding an event

Add it to `contracts/analytics/event.schema.json`, run `pnpm gen`, then add the name to `EVENT_NAMES` (a test keeps the two equal). Add values to an enum rather than renaming one.
