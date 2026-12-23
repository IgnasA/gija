import { renderToStaticMarkup as html } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button, Figure, Link, Stack, Text } from "../src/index.ts";

describe("Link", () => {
  it("renders an anchor and passes attributes through", () => {
    expect(html(<Link href="/a" aria-label="Go">A</Link>)).toBe('<a class="gija-link gija-link--brand" href="/a" aria-label="Go">A</a>');
  });
  it("renders as a router link with that component's props", () => {
    const Router = ({ to, children, className }: { to: string; children?: React.ReactNode; className?: string }) => (
      <a data-router className={className} href={to}>{children}</a>
    );
    expect(html(<Link as={Router} to="/b" tone="inherit">B</Link>)).toContain('data-router="true" class="gija-link gija-link--inherit" href="/b"');
  });
  it("hides the external arrow from assistive tech", () => {
    expect(html(<Link href="https://x.test" external>X</Link>)).toMatch(/<span class="gija-link__arrow" aria-hidden="true">.↗<\/span>/);
  });
});

describe("Stack divided", () => {
  it("moves the gap onto the dividers", () => {
    const out = html(<Stack divided gap={6} />);
    expect(out).toContain("gija-stack--divided-6");
    expect(out).toContain("gap:var(--gija-space-0)");
  });
  it("is ignored in rows", () => {
    expect(html(<Stack divided direction="row" gap={2} />)).not.toContain("divided");
  });
});

it("Figure reserves space and loads lazily unless eager", () => {
  const props = { src: "/s.png", alt: "Chart", width: 10, height: 5 };
  expect(html(<Figure {...props} caption="C" />)).toMatch(/width="10" height="5" loading="lazy".*<figcaption/);
  expect(html(<Figure {...props} eager />)).toContain('loading="eager"');
});

it("new Text and Button variants render their class", () => {
  expect(html(<Text as="h1" variant="display">D</Text>)).toContain("gija-text--display");
  expect(html(<Button variant="inline">B</Button>)).toContain("gija-button--inline");
});
