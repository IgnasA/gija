# Gija: an AI-ready design system

*Gija* is Lithuanian for a single strand of thread: the thing every piece of fabric is woven from.

A small design system for a second-hand marketplace, built so that **AI agents can build on-brand UI with it, and so we can measure whether they do**.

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
npm test                     # 33 tests: lint rules, tokens/contrast, docs, graders, agent loop
npm run docs:build           # regenerate docs/ after changing a component or its meta
npm run mcp:smoke            # spawn the MCP server and call every tool

# Evals
npm run eval -- --fixtures evals/fixtures --screenshots   # offline: grade saved outputs
export ANTHROPIC_API_KEY=...
npm run eval -- --trials 3                                # real run, all conditions
npm run eval -- --conditions mcp --judge                  # + screenshot + LLM visual judge
npm run eval:compare -- <baselineRunId> latest            # did my change help?
```

Using it from Claude Code: the repo ships `.mcp.json` (registers the `gija` server) and a `build-with-gija` skill in `.claude/skills/`. Open the repo in Claude Code and ask for a screen.

## Packages

| Package | What it does |
| --- | --- |
| `packages/tokens` | W3C DTCG tokens → resolved token list + CSS variables. Primitives (`palette.*`) are for theming only; product code uses semantic tokens. |
| `packages/ui` | 8 React components: Stack, Text, Button, Badge, Card, Input, ItemCard, Modal. Each has a `.meta.ts`: when to use, when *not* to use (always with an alternative), composition, a11y, examples. |
| `packages/docs` | Extracts props, types, defaults and JSDoc with the TypeScript compiler; renders `llms.txt`, `llms-full.txt`, markdown and `manifest.json`. `--check` mode for CI. |
| `packages/lint` | Design rules written as fix-it messages for agents (raw elements, hard-coded colour/spacing, hallucinated tokens with "did you mean", foreign UI libs, Tailwind, private classes) + an in-memory type-check against the real component types. |
| `packages/mcp-server` | `list_components`, `get_component`, `get_tokens`, `search_docs`, `validate_code`, plus an `llms.txt` resource. Docs are built from source at startup, so the server can't serve stale docs. |
| `evals` | Tasks, conditions, graders, runner, reports, comparisons. |

## The evals

**Tasks** (`evals/tasks/tasks.json`): seven realistic marketplace screens (seller wardrobe, make-an-offer dialog, checkout summary, upload form, empty state, seller header, delete confirmation). Each one lists the components and text it must contain, plus a visual rubric.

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

### What the offline fixtures already show

`npm run eval -- --fixtures evals/fixtures --screenshots`: hand-written "good" vs "naive" outputs.

| Condition | Pass rate | Overall | typecheck | lint | render | a11y | requirements |
| --- | --- | --- | --- | --- | --- | --- | --- |
| good | 100% | 100% | 100% | 98% | 100% | 100% | 100% |
| naive | 0% | 34% | 33% | 5% | 67% | 42% | 52% |

- The naive wardrobe passes `price="€24.50"` to `ItemCard`. It renders, but every price shows **€NaN**. The type-check catches it; a screenshot-only review might not.
- The naive offer dialog uses `<Modal isOpen>` and renders **nothing**. Hence "empty render = fail".
- Even the good wardrobe takes a lint warning: the ItemCard docs recommend a fixed-width wrapper, which needs an inline style. **The eval found a gap in the system (no Grid component)**, recorded with a `// GIJA-GAP:` comment. That's the loop: evals → gaps → roadmap.

## How to use this to improve the system

1. Run a baseline: `npm run eval -- --trials 3 --label "v1"`.
2. Read the "most frequent rule violations" and the failing samples' `.tsx` / `.answer.md`.
3. Change *one* thing: a meta rule, an example, a tool description, a component API.
4. Re-run and `npm run eval:compare -- <v1-run> latest`. Keep the change only if it helps. Under 3 trials per condition, treat deltas below ~10 points as noise.

## Next steps

- [ ] Run the real evals across all three conditions and record v1 → v2 deltas from doc changes
- [ ] `Grid` component (closes the GIJA-GAP above)
- [ ] Figma variables ↔ `tokens.json` sync; Style Dictionary outputs for iOS/Android
- [ ] Visual regression on components (Playwright snapshots)
- [ ] Mine `GIJA-GAP` comments from real usage into a dashboard
- [ ] Multi-file tasks (agent edits an existing screen), not just greenfield screens
