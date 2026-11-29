# Gija design system repo

- UI work: use the `build-with-gija` skill and the `gija` MCP server (configured in `.mcp.json`).
- After changing a component or its `.meta.ts`, run `npm run docs:build`. CI runs `npm run docs:check`.
- After changing prompts, docs or tools, run the evals (`npm run eval -- --help`) and compare against the last baseline with `npm run eval:compare`.
- Changed only graders or rubrics? Use `npm run eval -- --regrade <runId>` instead of a new run (no generation cost).
- Changed only the design (tokens/CSS)? A/B it on saved outputs: `npm run eval:ab -- --run <runId> --base <ref> --both-orders`.
- Tests: `npm test`. Types: `npm run typecheck`.
- Changed a component, `styles.css` or tokens? Run `npm run test:visual`; if the change is intended, update baselines (`packages/ui/visual/README.md`).
