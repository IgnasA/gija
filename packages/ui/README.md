# @gija/ui

React components from the [Gija design system](https://github.com/IgnasA/gija).

## Install in another project

It isn't on npm. Build the package here, copy it into your project and install the file:

```bash
npm run package                      # in this repo: writes dist/gija-ui-<version>.tgz
npm install ./vendor/gija-ui-0.3.0.tgz   # in yours, after copying the file to vendor/
```

```tsx
import "@gija/ui/styles.css"; // tokens and component styles, once at the app root
import { Link, Stack, Text } from "@gija/ui";
```

Components work in React Server Components; only `Modal`, `Tabs` and `ItemCard` are client components.
With a router, pass its link: `<Link as={NextLink} href="/projects">Projects</Link>`.

## Theming

Every colour, size and typeface is a CSS variable. Override the semantic ones on any element and
everything inside it follows, including while they animate:

```css
body {
  --gija-color-bg-canvas: #14110c;
  --gija-color-text-primary: #ece7dd;
  --gija-color-text-secondary: #93897a;
  --gija-color-text-brand: #ece7dd;
  --gija-color-border-default: #2f2b25;
  --gija-font-family-base: "Newsreader", serif;
  --gija-font-family-display: "Newsreader", serif;
}
```

- Override `font-family-display` as well as `font-family-base`: it only follows the base at `:root`.
- Leave `--gija-palette-*` alone; components read the semantic tokens.
- Check contrast yourself: Gija's own tests only cover its default theme.
- [`docs/tokens.md`](https://github.com/IgnasA/gija/blob/main/docs/tokens.md) lists every token.

[ausiejus.lt](https://ausiejus.lt) is themed this way.
