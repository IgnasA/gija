---
name: build-with-gija
description: Build or change React UI with the Gija design system. Use whenever writing screens, components or prototypes in this repo, or when asked to make UI "on-brand" or "with Gija".
---

# Building UI with Gija

Gija (`@gija/ui`) is the only UI library in this codebase. The `gija` MCP server is the source of truth: its docs are generated from the component code, so trust it over memory or older examples.

## Workflow

1. **Plan the screen in components first.** Call `list_components`, then write a one-line plan: which components, nested how. If no component fits a need, say so in your answer. Don't build a custom one.
2. **Read before you use.** Call `get_component` for every component in the plan, including ones you think you know. Props change.
3. **Write the code** following the rules below.
4. **Validate.** Call `validate_code` with the complete file. Fix every error and re-validate until it passes. Treat warnings as errors unless you can say why the warning is unavoidable.
5. **Report** what you built, any gaps in the system you hit, and any warnings you left in.

## Rules that matter most

- Spacing only through `Stack` (`gap`, `padding`) and `Card` (`padding`). No margins, no inline style.
- Colour only through component props (`tone`, `variant`). If you must use a raw value, use a semantic `var(--gija-color-…)` from `get_tokens`, never hex and never `--gija-palette-*`.
- Product tiles are always `ItemCard`. Prices are numbers, never pre-formatted strings.
- One primary `Button` per view; in a group the primary goes last.
- Headings use `Text as="h1…h6"` without skipping levels. Every form field has a `label`, every image has descriptive alt text.

## When the system is missing something

Don't work around it silently. Use the closest component, leave a `// GIJA-GAP: <what's missing>` comment, and list it in your answer. Those comments are how the Gija team decides what to build next.
