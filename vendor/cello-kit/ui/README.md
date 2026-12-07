Storybook is the test run for shared components: clicks and accessibility. It is not hosted.
Changed states reach tickets as pictures with `pnpm ui:post-states`.

# Shared UI workshop

Local React/Vite Storybook plus the kit's three shared components: `ProposalCard` (`src/proposal/`),
`AIStatus` (`src/ai-status/`) and `ClarifyPrompt` (`src/clarify/`), each with a framework-neutral state core.
They're built from two primitives, `Button` (`src/button/`) and `Field` (`src/field/`), which hosts can use on their
own with `./button.css` and `./field.css` (plan: [design/briefs/button-and-field.md](../../design/briefs/button-and-field.md)).
Each component's CSS imports the primitives' CSS it needs, so loading `./proposal.css` alone still styles its buttons.
`Field` also styles native `type="checkbox"` inputs through `./field.css`; server-rendered hosts can use the same Field markup and styles without hydration.
ProposalCard's stories are in `src/proposal/ProposalCard.stories.tsx` (Cello waived the first-story step for this component, 2026-10-31). Fixtures are in
`src/proposal/fixtures.ts` and the mock adapter (latency, failures, no-undo, read-only) in
`src/proposal/mockAdapter.ts`. Hosts import `./proposal.css`, `./ai-status.css` or `./clarify.css` beside the component.
The package installs from a tag since v0.7.1 (pin `@cello-kit/contracts` from the same tag; see the
[changelog](../../CHANGELOG.md)). It stays `private` in `package.json`: apps take it as a git dependency, never from a registry.

From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm --dir packages/ui exec playwright install chromium
```

Node 24 and pnpm 11 are the repository baseline.
Chromium installs once per machine into Playwright's cache, outside Git. Linux CI
may also need Playwright's OS dependencies.

```sh
pnpm check:ui         # TypeScript, browser interactions + a11y, static build
pnpm check            # existing contracts/packages/service checks
pnpm build:storybook  # only the static site, packages/ui/storybook-static/
```

Storybook, browser tests and static output are development tools, not runtime service
dependencies. Accessibility violations fail the browser tests. This is not a full
accessibility audit or visual regression suite. Build/test output and browser binaries
are not committed. The only allowed dependency install script is esbuild's binary setup.

## First accepted component

1. Read the agreed Figma component, its semantic roles and required states.
2. Implement it in `src/<Component>/` with colocated `.stories.tsx` files importing
   the real implementation. Export the component from `src/index.ts`.
3. Use synthetic data and mock adapters for state transitions. Add meaningful
   interaction assertions, run `pnpm check:ui`, and review keyboard/visual behavior.
4. Integrate a reviewed tagged package in one app, then prove reuse in a second.
   The current packages commit built artifacts for git-subdirectory consumption;
   establish equivalent UI exports/build checks before publishing a UI tag.
5. Reconcile accepted implementation changes with Figma; synchronization is not automatic.

## Tokens and manifest integration

The token sync, generated `@cello-kit/tokens`, `design/manifest.json` and its
service/MCP/CLI access landed with decision 18. This package depends on
`@cello-kit/tokens` (`workspace:*`) and does not introduce a second generator, copied
palette or manifest schema.

## Themes

`.storybook/preview.tsx` imports `@cello-kit/tokens/tokens.css` and adds a **Theme**
toolbar built from the package's `tokens.modes` (all ten, no hardcoded list). The
default is `cello-dusk`. A decorator spreads `modeAttributes(slug)` on the story root
and sets the same attribute on `document.body`, so portals (menus, dialogs, popovers
mount under `<body>`) are themed too. The canvas background and text come from
`surface/canvas` and `text/primary`.

The sync record in `design/token-sync.json` lists each mode's unsynced roles and reasons.
Every mode is partly unsynced: a role is synced only where the app has a token with the
same meaning. Daybreak Paper and Daybreak Ink are synced from the planner app's
`design/tokens.json` since 2026-10-22, and re-synced on 2026-10-29 (surfaces, text, hairline, a blue
primary action, a neutral proposal tint and text, problem, card and pill radius, UI face).

The setup fixture is themed with role variables only. Its `EveryMode` story renders the
fixture in all ten modes so the a11y check (contrast included) covers each, and
`PortalIsThemed` proves a portal outside the story root inherits the mode.

The kit owns semantic role names, structure and shared primitives. Apps own palette,
fonts and brand values.

See [consumer connections](../../docs/consumer-connections.md) for separate package,
service and native integration boundaries.

## Documentation checked

Setup follows the official [React/Vite](https://storybook.js.org/docs/get-started/frameworks/react-vite),
[Vitest addon](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon)
and [accessibility](https://storybook.js.org/docs/writing-tests/accessibility-testing)
guides. Resolved Storybook 10.6.3 and Vitest 4.1.12 satisfy the installed addon's peer
dependencies. The React 19 peer matches both inspected web apps. Recheck peer ranges
when upgrading these tools.

## Initial verification (Windows, 2026-10-22)

- Frozen install, UI typechecking, both Chromium story tests and static build passed.
- Temporary unnamed-button probe failed on axe's `button-name` rule as expected;
  it was removed and the two real stories passed again.
- Existing `pnpm check` passed all 124 tests, codegen, package checks and typechecks.
- A clean install of the Dockerfile's filtered production dependency set passed
  with the new lockfile and contained no Storybook, Vitest or Playwright packages.
  Docker itself and Mac/Swift builds were not run here.
- Welcome docs rendered correctly in the browser. Static build emits a nonblocking
  chunk-size warning for the development tooling bundle.
- `rig` is unavailable on Windows, as recorded in `docs/windows-development.md`.

Worktree: `C:\Users\rondo\Documents\cello-kit-wt\storybook`, branch
`codex/storybook-foundation`, based on the pushed Windows fixes `fa4ac14`.
No service source, decision entries, token generators or consuming app files changed.

## Agents (MCP)

The workshop pins `@storybook/addon-mcp` to **10.6.3**, matching Storybook, following
[Storybook AI docs](https://storybook.js.org/docs/ai). The component manifest is
enabled in `.storybook/main.ts`. Telemetry stays off; the server binds `127.0.0.1`.

From the worktree root, run `pnpm install --frozen-lockfile`, then `pnpm storybook`.
Open <http://127.0.0.1:6006/mcp> for the tool splash page and
<http://127.0.0.1:6006/manifests/components.html> for the manifest debugger.
The HTTP MCP endpoint is **http://127.0.0.1:6006/mcp**. Stop with Ctrl+C when done;
the endpoint exists only while the dev server runs, not in the static build.

### Connect a client on the same OS as the server

Run from this worktree for Claude Code's private, local project scope:

```sh
claude mcp add --transport http --scope local cello-kit-storybook http://127.0.0.1:6006/mcp
claude mcp get cello-kit-storybook
```

For Codex (that OS user's local config, globally available):

```sh
codex mcp add cello-kit-storybook --url http://127.0.0.1:6006/mcp
codex mcp get cello-kit-storybook
```

Reconnect/restart the client after adding it. No service token or OAuth login is
needed for this loopback workshop. Do not commit agent settings or expose the server.
On this PC the Windows Codex binary is
`C:\Users\rondo\.codex\plugins\.plugin-appserver\codex.exe`; use the absolute path
if `codex` is not on PATH. It was registered with the commands above.

**Windows/WSL:** WSL Claude could not reach the Windows server's loopback URL
(`ECONNREFUSED`); its trial local registration was removed. Use a native Windows
client for the Windows server. Alternatively install/run both Storybook and the
client within WSL, with a separate Linux dependency install. Keep the host binding
unchanged. `rig` is Mac-only and unavailable here.

### Advertised tools (verified 2026-10-22)

| Tool | Purpose | Observed workshop result |
|---|---|---|
| `docs-list` | Discover components, docs and optionally story IDs. | One WorkshopCheck fixture with four story IDs, plus Start here and Themes docs (since removed). |
| `docs-show` | Read a component/docs entry, props and available examples. | Themes returned MDX source (since removed); WorkshopCheck returned two snippets and remaining story IDs, no usable prop API. |
| `docs-show-story` | Read one variant's documentation/snippet. | Keyboard Review is found, but no code snippet was extracted. |
| `get-storybook-story-instructions` | Fetch this setup's story-writing and testing guidance. | Framework/test imports, story patterns, mocking and a11y guidance; some headings still refer to Storybook 9. |
| `stories-changed` | Find new/modified/related stories from the working-tree diff. | No changed stories; flags main.ts as unreachable from story imports. |
| `stories-find-by-component` | Map absolute component/story paths to live story IDs. | Workshop.stories.tsx resolves all four fixture stories at distance 0 on Windows. |
| `stories-preview` | Return preview links for selected stories. | Keyboard Review returns http://localhost:6006/?path=/story/workshop-setup-check--keyboard-review (addon uses localhost despite the 127.0.0.1 bind). |
| `test-run` | Execute story tests, with accessibility enabled by default. | All four fixture stories pass. |

Verification used a native Windows Node HTTP MCP client: initialize (protocol
2025-03-26), tools/list, then tools/call for every advertised tool. Codex's Windows
HTTP server config was added and inspected separately; this does not mean an
already-running agent session hot-reloaded its tools. `/mcp` returned HTTP 200
with HTML Accept and the debugger rendered in the browser. `review-create` appears
in the splash explanation but is **not advertised** to this direct client; its
experimental review feature was not enabled.

### Fixture-only manifest boundaries

`/manifests/components.json` contains one component entry (`workshop-setup-check`)
and four stories. This is the internal WorkshopCheck, **not a released component**.
The debugger reports one API extraction error (`No component import found`),
one informational docgen notice, two story snippet errors (Keyboard Review and
Disabled: `Could not generate snippet without component name`), and two healthy
unattached docs entries. The fixture is defined inline in its story file, so there
is no imported component module to extract. Explicit render stories Every Mode
and Portal Is Themed have snippets. These are metadata limitations, not test failures.

The generated `import { WorkshopCheck } from '@cello-kit/ui'` suggestion is invalid:
`src/index.ts` exports the three components, their hooks and state cores, and not that
fixture. Never use that fixture import in an app. No fixture or component stories were
changed to hide the limitation. Check a real exported component's props and snippets
against its source.

Storybook's runtime content manifest is distinct from the kit's durable
`design/manifest.json` (roles, modes, planned primitives, contracts and Figma ledger),
served by cello-services' `design_manifest`. This addon neither replaces nor updates
that manifest, and does not promote planned components to implemented. Future accepted
components should link their real stories in `design/components.json` and regenerate
the kit manifest through the existing pipeline.

### Story pictures

CI captures each story at 390 and 1440 pixels. Pull requests compare those pictures
with the latest available successful main baseline and attach `ui-story-diff`; the
comparison reports changes without failing the job. Main keeps `ui-story-shots` for
30 days. Until a baseline exists, the job reports that instead.

To compare locally, build Storybook with `pnpm build:storybook`, then capture each
build into a fresh folder with `node --experimental-strip-types packages/ui/scripts/story-shots.ts packages/ui/storybook-static <folder>`.
Run `node --experimental-strip-types packages/ui/scripts/story-diff.ts <before> <after> <output>`
to make the summaries and labelled comparisons. Preview ticket comments with
`pnpm ui:post-states KEY --from <output> --dry-run`; omit `--dry-run` to post using
the caller's configured kit credentials.

### Checks for this addon slice (Windows)

- Full frozen workspace install passed. The initial filtered add alone left meetings'
  AI package link missing; the full install fixed it.
- Playwright Chromium install passed.
- `pnpm check`: passed, 144 tests, codegen/package checks and TypeScript.
- `pnpm check:ui`: passed, TypeScript, four browser tests including eight-mode a11y,
  and static build. Existing tooling chunk-size warning remains nonblocking.
- MCP `test-run`: four passing stories. No new stories, component source, consuming
  apps, service source, agent-skills, releases or deployments.
- Dev server stopped after verification. Start it again before connecting a client.

The nightly cleanup can run `pnpm ui:coverage --json`.
