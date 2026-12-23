# Gija: an AI-ready design system

A general-purpose React design system for product, content and commerce UI, built so that **AI agents can build on-brand UI with it, and so we can measure whether they do**.

Most design systems are made for people reading Figma. Agents read code, types and docs. Gija treats agents as first-class consumers:

- **One source of truth.** Component docs are generated from the TypeScript types plus a `.meta.ts` file that lives next to each component. CI fails if the docs drift from the code.
- **An MCP server** that agents query for components, tokens and patterns, and that **validates their code** against the real types and the design rules.
- **An eval harness** that answers the real question: *which way of giving agents the system produces the best UI, and at what cost?*

```
tokens.json ──► @gija/tokens ──► CSS variables
                     │
components/*.tsx ────┼──► @gija/docs ──► docs/ (llms.txt, llms-full.txt, per-component md)
components/*.meta.ts ┘         │
                               ├──► @gija/mcp-server ──► agents (Claude Code, Cursor, …)
@gija/lint (rules + typecheck)┘          ▲ validate_code
        │                                 │
        └──────────────► evals/ ──────────┘  tasks × conditions → graders → report
```

## Quick start

```bash
npm install                  # also builds tokens.css
npm test                     # unit tests: components, lint rules, tokens/contrast, docs, graders, agent loop
npm run docs:build           # regenerate docs/ after changing a component or its meta
npm run mcp:smoke            # spawn the MCP server and call every tool

# Evals
npm run eval -- --fixtures evals/fixtures --screenshots   # offline: grade saved outputs
export ANTHROPIC_API_KEY=...
npm run eval -- --trials 3                                # real run: llms-full + mcp (est. ~$1 with caching)
npm run eval -- --conditions all --trials 3 --judge       # + no-docs baseline + LLM visual judge
npm run eval -- --tasks upload-form --trials 5            # targeted experiment on one task
npm run eval -- --regrade <runId>                         # re-score saved outputs with current graders: $0
npm run eval:compare -- evals/baselines/v1-baseline.json latest   # did my change help?
```

Using it from Claude Code: the repo ships `.mcp.json` (registers the `gija` server) and a `build-with-gija` skill in `.claude/skills/`. Open the repo in Claude Code and ask for a screen.

## Packages

| Package | What it does |
| --- | --- |
| `packages/tokens` | W3C DTCG tokens → resolved token list + CSS variables. Primitives (`palette.*`) are for theming only; product code uses semantic tokens. |
| `packages/ui` | 23 React components (listed below). Each has a `.meta.ts`: when to use, when *not* to use (always with an alternative), composition, a11y, examples. `npm run package` builds an installable tarball; see [its README](packages/ui/README.md) for installing and theming. |
| `packages/docs` | Extracts props, types, defaults and JSDoc with the TypeScript compiler; renders `llms.txt`, `llms-full.txt`, markdown and `manifest.json`. `--check` mode for CI. |
| `packages/lint` | Design rules written as fix-it messages for agents (raw elements, hard-coded colour/spacing, hallucinated tokens with "did you mean", foreign UI libs, Tailwind, private classes) + an in-memory type-check against the real component types. |
| `packages/mcp-server` | `list_components`, `get_component`, `get_tokens`, `search_docs`, `validate_code`, plus an `llms.txt` resource. Docs are built from source at startup, so the server can't serve stale docs. |
| `evals` | Tasks, conditions, graders, runner, reports, comparisons. |

## Components

| | |
| --- | --- |
| Layout | Stack, Grid, Card |
| Type | Text |
| Actions and navigation | Button, Link, Tabs, Breadcrumbs |
| Forms | Input, Textarea, Select, Checkbox, RadioGroup, Switch |
| Feedback | Alert, Progress, Badge, Modal |
| Content | Table, Disclosure, Avatar, Figure |
| Commerce | ItemCard |

They're themeable through CSS variables: [ausiejus.lt](https://ausiejus.lt) runs on Gija with its own colours and type.

## The evals

The evals cover twelve screens in two briefs: seven for a second-hand marketplace, and five general ones for a software company, added with v0.3. **Latest result, 23 components: all 72 samples pass, with pasted docs and with MCP** ([details](#v03-23-components-and-general-screens)). The v1 to v3 results used only the marketplace screens and the 8 or 9 components that existed then.

**Tasks** (`evals/tasks/tasks.json`): seven marketplace screens (seller wardrobe, make-an-offer dialog, checkout summary, upload form, empty state, seller header, delete confirmation) and five general ones (workspace settings, invoice list, sign-up form, help page, import status). General tasks set `"brief": "general"`, which gives the agent a neutral persona, and their prompts describe the need without naming components. Each task lists the components and text it must contain, plus a visual rubric.

**Conditions**: what the agent gets.

| Condition | Agent receives | Trade-off it measures |
| --- | --- | --- |
| `exports-only` | Just the export names | Baseline: what happens with no investment in docs |
| `llms-full` | All generated docs in the prompt | Simple, but costs tokens on every call and grows with the system |
| `mcp` | Gija MCP tools, including `validate_code` | Pulls only what it needs and can correct itself, at the cost of more turns |

**Graders**: cheapest and most deterministic first.

| Grader | How | Notes |
| --- | --- | --- |
| `typecheck` | In-memory `tsc` against `@gija/ui` | Pass/fail. tsc reports only the first bad prop per element, so counting errors would undercount |
| `lint` | Gija design rules | Errors −0.15, warnings −0.05 |
| `render` | esbuild + `renderToStaticMarkup` | An empty render fails: it usually means a wrong prop (`<Modal isOpen>`) |
| `a11y` | axe-core in jsdom | Contrast is enforced at the token level in unit tests instead, since jsdom can't measure layout |
| `requirements` | Required components in the JSX, required text in the HTML | |
| `visual` (opt-in) | Playwright screenshot → LLM judge on hierarchy, spacing, consistency, task fit | Never the only signal; spot-check its scores by hand |

The report shows the pass rate (type-checks, renders, zero lint errors, all requirements met), per-grader scores, **tokens, tool calls and latency per condition**, scores by task, and the **most frequent rule violations**. That last list is the to-do list for the docs.

**Meta-eval**: `evals/test/graders.test.ts` checks that the graders score known-good fixtures well above known-bad ones. If they can't tell the two apart, no eval number means anything.

## Results

### v1 baseline (Sonnet 5.5, 7 tasks × 3 conditions × 3 trials, visual judge on)

Stored in [`evals/baselines/v1-baseline.json`](evals/baselines/v1-baseline.json); CI compares every eval run against it.

| Condition | Pass rate | Overall | typecheck | lint | a11y | visual | Tokens / sample | Seconds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| exports-only | **0%** | 66% | 19% | 63% | 92% | 48% | ~1.7k | 9.3 |
| llms-full | **95%** | 94% | 95% | 99% | 99% | 77% | ~9.8k | 7.5 |
| mcp | **100%** | 95% | 100% | 99% | 99% | 76% | ~20k | 11.4 |

What it showed:

- **Without docs, agents guess like CSS.** 48 of 66 type errors were `gap` passed as a string. The rest were `direction="horizontal"`, `justify="space-between"`, `variant="danger"` and an invented `size` prop on Text. Everything rendered, so a screenshot review would have missed most of it.
- **Pasted docs and MCP reached the same quality, but MCP cost about 2× the tokens.** With 8 components, pasting the docs is cheaper. MCP's edge was reliability: in all 3 seller-header runs `validate_code` caught an invalid `padding={5}` and the agent fixed it, while the one llms-full failure was a type error that loop would have caught.
- **Once agents used the system correctly, the remaining defects were in Gija itself.** Both docs conditions hit the same problems: ItemCard hard-coded `<h3>` (heading-order failures), no Grid (inline-style wrappers), `Stack as="form"` mistyped `onSubmit`, and judge notes about indistinct sold items, unreadable disabled buttons, a faint close icon and small error text.
- **Two grader bugs**: lint labelled `borderRadius` as a colour, and the a11y wrapper's `<main>` penalised agents that wrote their own `<main>`.

### v2: eval-driven fixes ([PR #1](https://github.com/IgnasA/gija/pull/1))

Changes: `ItemCard headingLevel` + `status`, a `Grid` component, `Badge emphasis="strong"`, explicit disabled colours, a distinct loading state with `loadingLabel`, a polymorphic `Stack`, both grader bugs, and a runner that survives API failures.

Final run vs the v1 baseline (same model, tasks and trials):

| Condition | Pass rate | typecheck | lint | a11y | visual | Tokens / sample |
| --- | --- | --- | --- | --- | --- | --- |
| llms-full | 95% (±0) | **100% (+5)** | **100% (+1)** | **100% (+1)** | 75% (−2) | ~11.1k |
| mcp | 100% (±0) | 100% (±0) | **100% (+1)** | **100% (+1)** | 77% (+1) | ~18.4k |

What it showed:

- **Agents adopted new APIs immediately.** Every docs/MCP run used `Grid`, `status`, `headingLevel` and `loadingLabel` correctly. Wardrobe visual rose **+8 (llms-full) and +10 (mcp)**, and every deterministic check is at 100%.
- **The visual judge can't settle fine-grained design questions.** Three loading-button designs got three contradictory verdicts:

  | Version | Loading button | Judge's main complaint |
  | --- | --- | --- |
  | v1 | opacity 0.5 | "low-contrast white on salmon" |
  | v2 | full colour | "doesn't look like it's loading" (6×) |
  | v2.1 | brand tint + "Uploading…" | "washed out" (the text is 5.4:1, which passes AA and is unit-tested) and "label should say Upload" |

  Deterministic graders were stable throughout. The judge needs anchoring (reference screenshots, measured facts, a hand-checked calibration set) before small visual deltas mean anything. With n=3, treat visual deltas under ~6 points as noise.
- **The docs contradicted a brief.** Button docs say "don't use Button for navigation"; one agent obeyed and made "Browse items" a link, failing a task that asked for a button. The gap is a button-styled link (Button `href`).
- **A full run costs about $2.30** (Sonnet 5.5: ~$2.00 generation, ~$0.33 judge). MCP is the most expensive condition (~$0.05/sample) because every tool turn re-sends the conversation. When the API credit ran out mid-run, the runner crashed and lost 36 completed samples; it now aborts cleanly and keeps partial results.

### v2.2: settling the loading button with targeted runs ([PR #3](https://github.com/IgnasA/gija/pull/3))

Three $0.15–0.23 runs of `upload-form` only (llms-full + mcp, 3 trials each), instead of $2.30 full runs:

| Run | Loading button | Visual (llms-full / mcp) | "Washed out / looks disabled" |
| --- | --- | --- | --- |
| A | brand tint + "Uploading…" | 77 / 79 | 6 of 6 notes |
| B (same code as A) | brand tint + "Uploading…" | 79 / 79 | 6 of 6 notes |
| C | **full colour + spinner + "Uploading…"** | 77 / **83** | **0 of 6 notes** |

- **Noise floor, measured:** runs A and B were identical code. The judge scores in ~6-point steps, and identical code moved up to 2 points. With n=3, only treat visual deltas of ≥4–6 points as signal.
- **The loading question is settled qualitatively.** Full colour plus spinner plus label removed the main complaint without bringing back v2's "doesn't look like it's loading". The score change is within noise; the judge's notes are the clearer signal.
- **What's left is the brief and the type scale.** 3/6 notes still want the label to say "Upload" (the judge reading the brief literally: a rubric fix), and 5/6 flag the small, low-contrast hint text.
- **Caching, measured:** warming the cache before running in parallel took llms-full from $0.030 to $0.015 per sample (0% → 66% cache hits) and mcp from $0.033 to $0.023. The whole run went from $0.228 to **$0.148 (−35%)**. A full PR run is now estimated at **~$0.95** (was $2.30).

### v3: larger, higher-contrast secondary text ([PR #4](https://github.com/IgnasA/gija/pull/4)): invisible to absolute judging, decisive under A/B

Caption 12→13px and secondary text 5.4:1→7.3:1 (AAA), aimed at the judge's most frequent complaint. Full run, $0.98:

| | v2 | v3 |
| --- | --- | --- |
| Mean visual (llms-full / mcp) | 76.2 / 76.5 | 76.2 / 77.1 |
| Notes flagging "small / low-contrast" text | 21 / 42 | **21 / 42** |

Text that now passes AAA is called "small and low-contrast" exactly as often as before, so that note is a stock remark, not a reading of the screenshot. The judge also claimed twice that a sold item "still shows an active favourite heart", which it doesn't. Merged on accessibility grounds while the absolute eval showed nothing.

**Then the pairwise A/B judge settled it.** The 42 saved outputs of the v3 run were re-rendered with the design before v3 (`7dfa882`) and after, and judged in both orders on "readability of small secondary text" ($0.47, no regeneration):

| | Absolute 1–5 judge | Pairwise A/B judge |
| --- | --- | --- |
| v3 vs before | no change (76→76; complaint rate 21/42 → 21/42) | **v3 wins 36–0, 0 ties** (sign test p ≈ 3×10⁻¹¹) |
| Position bias | – | Image A picked 36/72 (exactly 50%) |
| Pairs skipped as pixel-identical | – | 6 (screens without secondary text) |

Every judged pair was won by v3 in *both* orders. The judge's reasons cite real measurements: one hint is 179px wide before and 194px after, a 0.92 ratio that matches 12→13px exactly. **Lesson: use absolute scores for gates and regressions, and pairwise comparisons of the same agent code for design decisions.** Caveat: the question named the changed property, so this shows the change is visible and in the right direction; an overall-quality A/B is the follow-up.

Measured cost at full scale: cache hits 94% (llms-full) and 87% (mcp), generation $0.013 and $0.024 per sample, judge $0.20 per run, **$0.98 total** (was $2.30).

### v0.3: 23 components and general screens

Two runs with Sonnet 5.5, 3 trials per screen, no visual judge ($0.86 + $0.79):

| Screens | Condition | Samples | Pass rate | Input tokens / sample | $ / sample | Seconds |
| --- | --- | --- | --- | --- | --- | --- |
| 7 marketplace | llms-full | 21 | **100%** | ~18.2k | $0.015 | 6.1 |
| 7 marketplace | mcp | 21 | **100%** | ~21.2k | $0.026 | 11.0 |
| 5 general | llms-full | 15 | **100%** | ~18.3k | $0.019 | 8.9 |
| 5 general | mcp | 15 | **100%** | ~21.2k | $0.033 | 13.3 |

What it showed:

- **Twelve more components didn't confuse agents.** The marketplace screens held at 100% although the docs roughly doubled in length.
- **Agents pick the right new component from a description.** Together the general screens needed all 12, and every sample used the ones its task expects.
- **The suite is saturated.** At 100% it catches regressions but can't show improvement. The next tasks need to be harder: editing an existing screen, longer flows, or needs Gija doesn't cover.

Not measured: how the screens look (no visual judge), and the general screens without docs (`exports-only`).

### Offline fixtures

`npm run eval -- --fixtures evals/fixtures --screenshots` grades hand-written "good" vs "naive" outputs with no API key. The naive wardrobe passes `price="€24.50"` and renders **€NaN** on every card; the naive offer dialog uses `<Modal isOpen>` and renders **nothing**, which is why an empty render counts as a failure.

## Keeping eval cost down

| Lever | How | Why |
| --- | --- | --- |
| Prompt caching | Automatic: the system prompt (docs + tools) and, on MCP turns, the whole conversation so far are marked cacheable | Cache reads cost ~10% of normal input; llms-full re-sends ~10k identical tokens per task, MCP re-sends its history every turn |
| Skip the no-docs baseline | Default conditions are `llms-full,mcp`; use `--conditions all` only when the model changes | `exports-only` always passes 0%; re-running it tells you nothing new |
| Re-grade instead of regenerate | `--regrade <runId>` (or a downloaded CI `eval-results` artifact) | Grader/rubric changes don't need new generations; the visual grade is carried over unless you pass `--judge` |
| Targeted runs | `--tasks a,b` locally, or the *tasks* input on **Actions → CI → Run workflow** | One task × 5 trials gives a clearer answer than a full run at a fraction of the cost |

Every report shows **Spent by this run**, a per-condition **cache hit** rate and **generation $/sample**; `eval:compare` shows the cost change against the baseline (v1's costs were back-filled from its token counts). Prices live in `evals/src/pricing.ts`.

## A/B testing a design change

Absolute 1–5 judging couldn't see v3's text change at all (see the v3 result above). `eval:ab` asks a sharper question: take the **same saved agent code**, render it with the design **before** and **after** a change, and ask the judge which is better.

```bash
npm run eval:ab -- --run <runId> --base main~1 --focus "Readability of small secondary text" --dry-run   # free: count changed pairs, estimate cost
npm run eval:ab -- --run <runId> --base main~1 --focus "Readability of small secondary text" --both-orders
```

- **No generation cost, no generation noise.** The agent code is identical on both sides; only the design differs.
- **Pixel-identical pairs are skipped** (the change doesn't touch that screen), so you only pay for pairs that differ.
- **Position bias is controlled:** order is randomised, and `--both-orders` judges each pair twice and only counts a win when both orders agree. The report also shows how often "Image A" was picked.
- **Verdict with a sign test:** head wins vs base wins, with an exact two-sided p-value; ties are excluded.
- In CI: **Actions → A/B design judge → Run workflow**, giving the run ID of an earlier eval run (its `eval-results` artifact is reused), a base ref and a focus question.

## How to use this to improve the system

1. Run a baseline: `npm run eval -- --trials 3 --label "v1"`.
2. Read the "most frequent rule violations" and the failing samples' `.tsx` / `.answer.md`.
3. Change *one* thing: a meta rule, an example, a tool description, a component API.
4. Re-run and `npm run eval:compare -- evals/baselines/v1-baseline.json latest` (a run id or a results.json path both work). Keep the change only if it helps. Under 3 trials per condition, treat deltas below ~10 points as noise.

## Next steps

- [x] Run the real evals across all three conditions (v1 baseline)
- [x] `Grid` component and the other v1 findings (v2)
- [x] Pairwise A/B judging of design changes (`eval:ab`)
- [ ] Anchor the absolute judge: reference screenshots per task, measured contrast passed in as facts, ~10 hand-scored samples to check agreement
- [ ] Button `href` (button-styled link) so docs and briefs stop conflicting
- [ ] Caption size / secondary text contrast: still the judge's most frequent complaint (18 mentions per run)
- [x] Cut eval cost: prompt caching, default conditions, `--regrade`, targeted runs
- [ ] Batch API for single-turn conditions and the judge (another ~50% on those)
- [ ] Hybrid condition: `llms.txt` index in the prompt + `get_component` / `validate_code` tools, to get MCP's reliability at closer to pasted-docs cost
- [ ] Figma variables ↔ `tokens.json` sync; Style Dictionary outputs for iOS/Android
- [x] Visual regression on components (Playwright snapshots)
- [ ] Mine `GIJA-GAP` comments from real usage into a dashboard
- [ ] Multi-file tasks (agent edits an existing screen), not just greenfield screens
