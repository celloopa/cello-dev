# @cello-kit/tokens

The kit's semantic roles as CSS custom properties, one mode per app theme (decisions 7 and 18). Kit components bind only to these roles; an app picks its mode. The kit owns the role names; each app owns its values, which come from the app's own token source.

Everything here is generated. Don't edit it.

```text
app token sources ──pnpm tokens:sync──▶ design/kit-roles.json + design/token-sync.json ──pnpm build:tokens──▶ packages/tokens
                     (reads the apps,                (values, and synced or                    (tokens.css, tokens.json,
                      on a Mac with them)             unsynced with a reason)                   index.js, index.d.ts)
```

## Use

```css
@import "@cello-kit/tokens/tokens.css";

.card { background: var(--kit-surface-raised); border-radius: var(--kit-radius-card); color: var(--kit-text-primary); }
```

```html
<html data-kit-mode="ghosted-light">
```

```ts
import { cssVar, modeAttributes, valuesFor, modes } from "@cello-kit/tokens";

cssVar("action/primary");            // "var(--kit-action-primary)"
modeAttributes("ghosted-dark");      // { "data-kit-mode": "ghosted-dark" }: spread on a root element
valuesFor("Ghosted Dark")?.["scrim"]; // "#00000099"
```

## The selector scheme

- **One attribute, one mode per subtree.** `[data-kit-mode="<slug>"]` sets every role for that mode. The slug is the Figma mode name in lowercase with hyphens: `cello-dusk`, `cello-day`, `ghosted-light`, `ghosted-dark`, `ad-hub-light`, `ad-hub-dark`, `daybreak-paper`, `daybreak-ink`, `wildwood-dusk`, `wildwood-day`. (The last four keep the names their apps had when the modes were made: the planner and Plate.) Put it on `<html>`, or on any subtree to show another mode inside a page (a preview, the mode matrix), the way switching a frame's mode works in Figma.
- **No default mode.** Nothing is set on `:root` except the spacing steps, so a page that forgets the attribute shows unstyled roles rather than another app's theme.
- **Light and dark are two modes.** An app switches between its two slugs itself (from its theme setting or `prefers-color-scheme`), so the kit never guesses which theme an app is in.
- **Names:** a role `surface/canvas` is `--kit-surface-canvas` (the prefix and attribute live in `design/kit-roles.json` `css`). It's the same name Figma's code syntax shows for the variable.
- **Units:** colors are hex (8 digits = RGBA), radii and spacing are px, fonts are the family name with a generic fallback. An app loads its own font files.

## Synced and unsynced

Each value is either **synced** (read from the app's own token, named in `design/token-sync.json`) or **unsynced**: the app has no token with that meaning, its source couldn't be read, or the role is derived by the kit (the `*-text` roles and `ai/proposal-edge`, from `design/scripts/contrast.py --fix`). Unsynced values keep the kit's current value and are marked `/* unsynced */` in `tokens.css` and listed with their reason in each mode's `unsynced`. To change one, give the app the token and map it in `design/token-sources.json`, then sync.

## Usage lines and contrast pairs

Each role and space step has a usage line in `design/kit-roles.json` `use`: what it's for, and what to use instead where the wrong role is easy to pick. The manifest serves it with the role (`design_manifest`, section `roles`), and Figma shows the same line as the variable's description. Pick a role by its line, not by its name alone.

`pairs` lists the roles drawn on each other: `design/scripts/contrast.py` holds each pair to its ratio in every mode, and the manifest lists them on both roles as `pairsWith` (`text/on-action` has `action/primary` as its background). A new role needs a line, and a pair if text or an edge is drawn on it, or `pnpm design:manifest` fails. Lines stay one line of plain ASCII, at most 160 characters.

## Updating

1. On a machine with the app repos (they're only read): `pnpm tokens:sync` (`--dry-run` shows the diff first). Repos resolve under `KIT_SOURCES_ROOT` (default `~/Documents`); `KIT_SOURCE_<REPO>` points at one directly. If a source the last sync read can't be read, it stops rather than mark that app's values unsynced (`--allow-missing` overrides).
2. `pnpm build:tokens` and `pnpm design:manifest`.
3. `pnpm design:contrast` (part of `pnpm check`): 0 failures, or re-derive with `python3 design/scripts/contrast.py design/kit-roles.json --fix`, sync again and rebuild. A failure the kit can't fix, because both values are synced from an app's own tokens, goes in `design/contrast-known.json` with its reason: it's then reported without failing the check, and the check fails again once it stops failing, so the list can't go stale. It's empty today: Daybreak Ink's Danger label, the one entry it had, was fixed with `text/on-danger` in v0.13.0.
4. Figma follows, in the kit's file (`design/figma-ledger.json` has the key), through `use_figma`. Each command prints a script to pass as its `code`:
   1. **Apply:** `node design/scripts/roles-to-figma.mjs design/kit-roles.json`. It creates any missing mode or variable and sets every value, scope, code name and description. It never removes anything.
   2. **Check:** the same with `--check`. It's read-only: it returns the roles' `digest`, how many values it compared (`cells`) and only the differences, including a mode or variable Figma has that the roles don't. A description someone typed in Figma comes back in `descriptionsNow`, so the apply doesn't replace it unseen.
   3. **Stamp:** once the check returns `differences: 0`, run `node design/scripts/roles-to-figma.mjs design/kit-roles.json --stamp <digest> --cells <cells>` and commit `design/figma-sync.json` with the roles change. It refuses a digest that isn't the current roles' and a count short of every value.
5. Paper follows too, for screens designed there: `PAPER_MCP="<command that starts Paper's MCP>" python3 design/scripts/kit-to-paper.py` redraws Button and Field for every mode in the Paper file named in `design/paper-ledger.json` (a page per app, an artboard per mode, each mode's artboard replaced). Paper Desktop must be open. Nothing checks it yet, so redraw it whenever the values change.

`pnpm check` runs `pnpm build:tokens --check`: it fails when this package is out of date, and when `kit-roles.json` and the last sync disagree (a hand-edited value, or a role or mode not synced yet). It also runs `pnpm design:figma`, which fails when the roles Figma holds (the modes, the colour, radius, font and space values, and the usage lines; not the notes, sources or pairs) changed after the stamp. Figma's two Daybreak modes were 18 days behind before anything said so (audit D6).
