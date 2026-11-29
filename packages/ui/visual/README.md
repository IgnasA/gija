# Visual regression tests

Playwright screenshot tests for every `@gija/ui` component. Each test renders components with
`react-dom/server` into a page that loads the real `packages/tokens/dist/tokens.css` and
`packages/ui/src/styles.css` (the same approach as the eval harness), then compares against a
committed PNG with `toHaveScreenshot`.

```bash
npm run test:visual          # compare against baselines for your OS
npm run test:visual:update   # rewrite baselines for your OS after an intended change
```

## Determinism

- Fixed 800×600 viewport, device scale factor 1, light scheme, `en-IE` locale, UTC.
- Animations and transitions disabled; caret hidden.
- Inter (`@fontsource-variable/inter`, OFL) is embedded via `@font-face`, so every machine renders the same font with real weights. Glyphs Inter lacks (e.g. ♥) still fall back to a system font.
- Images are inline SVG data URIs (`placeholder()` in `render.tsx`); every network request is aborted.
- Zero pixel tolerance. If a test flakes, fix the fixture rather than loosening the threshold.

## Per-platform baselines

Font rasterisation differs between macOS and Linux, so baselines are stored per platform:
`__screenshots__/darwin/…` for local runs on a Mac, `__screenshots__/linux/…` for CI. CI runs the
`visual` job inside `mcr.microsoft.com/playwright:v1.65.1-noble`; Linux baselines must come from that
same image. Two ways to (re)generate them:

- **GitHub Actions:** `gh workflow run visual-baselines.yml --ref <branch>` runs the update in the
  container and commits `__screenshots__/linux` back to the branch. Until the workflow is on `main`,
  dispatch isn't available: push a commit whose message contains `[update-visual-baselines]`
  (e.g. `git commit --allow-empty -m "Regenerate baselines [update-visual-baselines]"`).
- **Locally with Docker:** `npm run test:visual:update:linux` (node_modules stays in a container volume
  so your macOS install is untouched).

The Docker image tag, the `@playwright/test` version in `package.json` and both workflow files must
move together.

When CI fails, download the `visual-diff-report` artifact and open `playwright-report/index.html` for
expected / actual / diff images.
