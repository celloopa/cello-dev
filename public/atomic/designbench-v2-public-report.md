# DesignBench v2 — Public Benchmark & Decision-Tier Ablation Report

**Date:** December 2026  
**Subject:** Evaluating native agentic design workflows (**Atomic MCP** vs **Figma MCP** vs **Paper Desktop MCP**) and measuring where specialized **Decision Models** (`gemini-decision-2`) outperform or backfire alongside frontier coding/design agents.

---

## 1. Executive Summary

We ran two controlled empirical studies using real design deliverables, exported artifacts, and measured token/cost telemetry:

1. **Tool-vs-Tool Head-to-Head (DesignBench v2.0, Categories 10 & 11, model held constant at Claude Opus 5.5 `medium`):**
   - **Atomic MCP** scored **94.0 / 100** (`10/10` functional passes) vs **Figma MCP** (**80.5 / 100**, `6/10`) and **Paper Desktop MCP** (**73.5 / 100**, `6/10`).
   - **Where Atomic led:** Fail-closed human taste-pin enforcement (`TASTE_PINNED` blocks overwrites; Figma's `node.locked = true` was silently bypassed by the agent), free local non-destructive branching, engine-enforced `<1 ms` contrast/overlap/anti-slop lint, GPU shaders, and native 60 fps ProRes 4444 alpha `.mov` export.
   - **Where competitors led (honest tradeoffs):** Blind order-swap-invariant pairwise checks still favored **Figma** on static outer-glow/visual polish on two Cat 10 plates (`01-logo`, `04-applications`), and **Paper** finished static editorial Cat 10 layouts fastest (`5m 48s`).
2. **Decision-Tier Ablation (Frontier LLM vs Gemini Decision 2):**
   - **Standalone classification / triage (35 real items: 25 borderline UI copy strings + 10 rendered UI PNGs):** Packing the 35 items into 3 batched `gemini-decision-2` calls achieved **`35/35` (`100.0%`)** in **`~2.2 s`** using `16,081` input tokens and **`0` output tokens** (`$0.00161`), compared to Claude Opus 5.5 (`medium`) at `34/35` (`97.1%`) in `28.1 s` using `1.24M` total input tokens + `10,380` output tokens (`$1.4557` API-equivalent — **904× more expensive** and **~145× higher estimated compute energy**).
   - **Inside an active frontier design agent loop (Layer 2 A/B in Atomic):** Wiring a noisy continuous decimal (`craft < 4.0` at `0.68` confidence) as an open-ended retry loop **backfired** — Decision 2 itself cost `$0.0014` and improved Page 2 visual craft, yet chasing `3.97 -> 3.99` triggered 17 extra Opus turns (`+$1.04`, `+59 s`). **Architectural lesson:** put decision models *in front of* frontier models with binary high-confidence gates (`>= 0.85`), not as unbounded decimal-chasing retry loops inside an active frontier session.

---

## 2. Scope & Methodology

### Study A: DesignBench v2.0 (Tool-vs-Tool, Categories 10 & 11)
Synthesized from FigmaEval, CANVAS, DesignBench, Design2Code, DesignArena, and svgbench.ai, plus mandatory anti-slop and WCAG AA contrast gates.

- **Model held constant:** Claude Opus 5.5 (`medium` effort) across Atomic, Figma, and Paper *(Atomic was additionally run on Gemini 4 Neon `medium` as a cross-model check).*
- **Category 10 (Reference-to-Original Brand System):** Multi-page brand system sharing live tokens: geometric logo mark + 3 variants, `1024×1024` transparent app icon, color/type brand guide, visual identity applications, `60 fps` reveal video (`MP4` + transparent `ProRes 4444 .mov`), native branch alternate, and a live single-token cross-page accent swap (`#FF4D2E -> #00E5FF`).
- **Category 11 (Surgical Edit, Bug Repair & Human-Pin Preservation):** Starting from a defective `390×844` mobile screen containing 9 planted defects (low contrast, overlapping text, copy slop, layout bug) and a human-pinned element: audit all defects, repair in place without rebuilding, prove the human pin cannot be silently overwritten on `main`, and propose a color alternate safely on a branch.
- **Scoring (100 pts):** 5 binary functional checks (50 pts) + live revision propagation (15 pts) + mandatory anti-slop & contrast gate (15 pts) + art direction & pairwise visual craft (20 pts).

### Study B: Decision-Tier Micro-Bench & System Ablation
- **Layer 1 (Direct Head-to-Head, 35 real items):** 25 hard UI/editorial copy strings (13 real UI/HUD/screenplay strings + 12 subtle AI slop/leak/eyebrow strings) and 10 real rendered UI/brand PNGs (2 broken + 8 clean). Evaluated blind by Claude Opus 5.5 (`medium`), a cloud bot runtime (`Grok Bot`), and batched `gemini-decision-2` (`POST /v1beta/decisions`, `$0.10/1M` input, `$0` output).
- **Layer 2 (Controlled A/B inside Atomic):** Two isolated Opus 5.5 (`medium`) runs on an identical starting screen designed as a **"0-lint-error visual trap"** (passes `<1 ms` deterministic Rust lint with `0 errors, 0 warnings`, yet has flat typography hierarchy, uneven margins `14/16/28/34 px`, mismatched card radii, and a `340 px` empty void) plus a fresh `390×844` darkroom Export Sheet page. Arm A ran without `visualCheck`; Arm B used `atomic_lint(visualCheck: true)` and `allPages: true`.

---

## 3. Results

### 3.1 DesignBench v2.0 Tool-vs-Tool Standings (Opus 5.5 `medium`)

| Rank | Tool | Cat 10 Score | Cat 11 Score | Avg Score | Full Passes | Key Observed Differences |
|---|---|---:|---:|---:|---:|---|
| **1** | **Atomic** | **94 / 100** *(96 Neon)* | **94 / 100** *(96 Neon)* | **94.0 / 100** | **10 / 10** | Fail-closed `tastePins`, local `.atomic-branches/`, `<1 ms` anti-slop/WCAG lint, GPU shaders, ProRes 4444 alpha. |
| **2** | **Figma** | 82 / 100 | 79 / 100 | **80.5 / 100** | 6 / 10 | Strongest static Cobalt outer glow & 60 fps H.264 MP4; no ProRes alpha, `node.locked=true` silently bypassed by agent, native branching plan-gated. |
| **3** | **Paper** | 75 / 100 | 72 / 100 | **73.5 / 100** | 6 / 10 | Fast static editorial pass (`5m 48s` Cat 10); highest MCP call volume (94 total), no keyframe timeline, no ProRes alpha, no lock/pin/branching. |

#### Efficiency Telemetry (Cat 10 + Cat 11 Combined, Opus 5.5 `medium`)

| Metric | Atomic (Cat 10 / Cat 11) | Figma (Cat 10 / Cat 11) | Paper (Cat 10 / Cat 11) |
|---|---|---|---|
| **MCP Tool Calls** | `37` / `14` | `32` / `11` | `64` / `30` |
| **Wall Time** | `8m 24s` / **`1m 22s`** | `6m 51s` / `2m 20s` | **`5m 48s`** / `1m 45s` |
| **Input / Output Tokens** | `6.68M / 61.7K` · **`1.19M / 8.7K`** | `5.57M / 41.5K` · `1.93M / 14.2K` | `8.47M / 37.4K` · `2.42M / 11.4K` |

#### Blind Order-Swap-Invariant Pairwise Check (Atomic vs Figma vs Paper)
Running `(Image A, Image B)` and `(Image B, Image A)` in both orders on `gemini-decision-2` (`5/6 = 83.3%` order-swap invariant; near-ties dropped below `0.85` confidence and abstained):
- Broken vs Repaired (`before` vs `repaired`): **Repaired won both orders (`0.98` / `0.99`)**.
- Static Brand Sheets (`01-logo`, `04-applications`): **Figma beat Atomic in both orders (`0.78/0.82` and `0.82/0.93`)** — confirming our qualitative note that Figma still edges pure static visual polish on some plates.

---

### 3.2 Layer 1: Frontier Model vs Cloud Bot vs Batched Decision 2 (Exact Same 35 Items)

| Runner | Accuracy | Turns / Calls | Total Input Tokens | Output Tokens | Wall Time | API-Equivalent Cost | Est. Energy* |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Gemini Decision 2** *(3 batched calls)* | **35 / 35 (`100.0%`)** | **`3` calls** | **`16,081`** | **`0`** | **`~2.2 s`** | **`$0.00161`** | **`~0.10 Wh`** |
| **Claude Opus 5.5** *(local harness, `medium`)* | `34 / 35` (`97.1%`) | `16` turns | `1,241,741` (`83.2%` cache) | `10,380` | `28.1 s` | `$1.4557` | `~14.5 Wh` |
| **Grok Bot** *(cloud runtime, MCP attachments)* | **35 / 35 (`100.0%`)** | Cloud + 10 fetches | Not exposed | Not exposed | `135.9 s` | Not exposed | Multi-turn cloud |

*Single-call batching breakdown on Gemini Decision 2:* Packing all 25 copy strings into **1 HTTP call** ran in **`319 ms`** (`12.8 ms/item`, `25/25 = 100%`, `$0.00033`, **14.7× faster** and **35% fewer tokens** than 25 individual calls). Packing 5 full PNGs into **1 HTTP call** ran in **`940 ms`** (`188 ms/PNG`, `$0.00064`, **7.1× faster**).

---

### 3.3 Layer 2: Inside an Active Opus Agent Loop in Atomic (Decision OFF vs ON)

- **Starting Trap (`0` deterministic lint errors, `0` warnings):** `atomic_lint(visualCheck: true)` immediately flagged `balanced_whitespace_and_alignment = no (98%)`, `looks_polished_not_slop = no (97%)`, `visual_hierarchy_clear = no (85%)`, and `overall_craft_score = 1.89 / 5.0` in `1.36 s` (`$0.00015`).

| Metric | Arm A (`Decision OFF`) | Arm B (`Decision ON` + `< 4.0` retry loop) | Observation |
|---|---:|---:|---|
| **Turns / Wall Time** | `19` turns · `86.3 s` | `36` turns · `145.3 s` | +17 Opus turns chasing `3.97 -> 3.99` |
| **Total Input / Output Tokens** | `2.01M` (`91.1%` cache) / `20.6K` out | `3.76M` (`93.4%` cache) / `38.5K` out | Decision 2 calls themselves used `~14K` tok (`$0.0014`) |
| **API-Equivalent Cost** | **`$1.6702`** | **`$2.7134`** (+`$0.0014` D2) | Unbounded score retry loop added `+$1.04` |
| **Est. Compute Energy*** | **`~21.1 Wh`** | **`~37.3 Wh`** (`0.09 Wh` D2) | Extra frontier decode turns dominated energy |
| **Pairwise Visual Check** | Page 1 tie (`4.29`); Page 2 `3.92` | Page 1 tie (`4.35`); **Page 2 invariant win (`4.09`)** | Higher Page 2 polish, at steep retry cost |

### 3.4 How It Works: The Fixed Combined Frontier + Decision Architecture

The Layer 1 and Layer 2 results directly shaped Atomic's **Combined Frontier + Decision Workflow**:

1. **Deterministic Core (`<1 ms`, 100% offline):** Structural lint, WCAG AA contrast, overlap/clipping, human `tastePins` (`TASTE_PINNED`), and local branches run locally on every strict write.
2. **Smart Vision-Skip (`returnPng: "on_fail"` on `atomic_create` / `atomic_edit`):** Renders the committed screen, runs one batched Decision 2 binary gate (`visual_hierarchy_clear`, `no_awkward_crop_or_clip`, `balanced_whitespace_and_alignment`, `looks_polished_not_slop`, `text_readable_at_glance`), and **omits the inline base64 PNG** from the MCP reply when every binary check passes at `>= 0.85` confidence. Raw images only enter the frontier model's context when a binary check fails.
3. **General-Purpose Batch Evaluator (`atomic_decide`, 18th MCP tool):** Lets frontier agents evaluate batches of text strings, rendered project pages, or local media files in a single prefill-only call (`0` output tokens), with `swapVerify: true` for order-swap-invariant `(A, B)` / `(B, A)` pairwise checks.
4. **Anti-Goodhart Rules:** (a) Batch multiple items per HTTP call, (b) gate only on high-confidence binary verdicts (`>= 0.85`) and ignore noisy continuous decimals like `3.97` vs `4.00`, (c) cap frontier polish retries at `1`, and (d) withhold passing PNGs via `returnPng: "on_fail"`.

---

## 4. Scope Limitations & Honest Caveats

1. **Author-designed benchmark & single-trial sample (`N = 1` per tool on Cat 10/11):** Atomic's author designed DesignBench v2.0. Functional deliverables were checked programmatically from exported files, and pairwise checks explicitly confirmed where Figma still outperforms Atomic, but larger multi-seed trials and independent external reviewers are needed for statistical confidence.
2. **Blinded human pick pending on Layer 2:** Arm A vs Arm B final PNGs were packaged as blinded `Option X` / `Option Y` plates; final human visual preference is pending unblinding.
3. **Energy figures are transparent estimates (`*`), not metered datacenter telemetry:** No frontier provider publishes fixed `Wh/1K tokens` rates. Estimates are anchored to Google's published full-stack inference study (`0.24 Wh`, `0.03 g CO₂e`, `0.26 mL` water per median generative Gemini prompt) and bottom-up prefill-vs-decode scaling (`~0.5 Wh/1K` frontier output tokens, `~0.03 Wh/1K` frontier prefill, `~0.003 Wh/1K` cache read; `~0.006 Wh/1K` prefill-only Decision 2, `0` output). Exact ratios vary with hardware and batching, though the ~100× order-of-magnitude gap from eliminating sequential output decoding is robust.
4. **API-equivalent pricing basis:** Opus 5.5 costs reflect standard API rates (`$4/1M` fresh input, `$5/1M` cache write, `$0.20/1M` cache read, `$20/1M` output); Gemini Decision 2 costs reflect published `$0.10/1M` input / `$0` output rates.
5. **Quota & latency bounds:** Google Decisions API enforces `200 RPM / 50,000 TPM` on Free Tier and `4,500 RPM / 3,000,000 TPM` on Paid Tier 1. Text calls average `~190 ms` (`12.8 ms/item` batched); binary PNG/MP4/PDF uploads average `1.0–1.8 s` (`188 ms/PNG` batched 5×), making them suited for async background or opt-in QA rather than synchronous frame-by-frame interaction.

---

## 5. Reproduction Steps (Clean Local Path)

All core Atomic engine, lint, pin-protection, branching, and export tests run **100% offline** with zero API keys:

```bash
# 1. Verify unit tests and repository hygiene (zero network)
cargo test --bin atomic
cargo test --test oss_hygiene

# 2. Build the native release binary
cargo build --release --bin atomic

# 3. Smoke-test stdio MCP (expect 18 tools and 6 embedded docs resources)
printf '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"repro","version":"1"}}}\n{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}\n' \
  | ./target/release/atomic --mcp
```

### Reproducing the Opt-In Decision Tier Check (Optional, Requires Your Own Key)

```bash
# Check key presence and local $10/mo spend cap ledger (never prints keys)
./target/release/atomic --decision-status

# Run a single-page or multi-page batched visualCheck against any local project folder:
export GEMINI_API_KEY="<your-key>"
printf '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"repro","version":"1"}}}\n{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"atomic_lint","arguments":{"project":"/path/to/project","visualCheck":true,"allPages":true}}}\n' \
  | ./target/release/atomic --mcp

# Run a custom shadow manifest (images + copy strings with expected verdicts):
./target/release/atomic --decision-shadow /path/to/shadow-manifest.json
```

Without `GEMINI_API_KEY` (or when offline or over the `$10/mo` cap), `atomic_lint(visualCheck: true)` returns `{ "ok": false, "fallback": true, "reason": "missing_key" | "offline" | "cap_exceeded" }` and never alters deterministic lint results.
