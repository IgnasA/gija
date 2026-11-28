import { StrictMode, useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Badge, Button, Card, Grid, Input, ItemCard, Modal, Stack, Text } from "@gija/ui";
import data from "../.gen/data.json";
import { garment } from "./garments.ts";

type Prop = { name: string; type: string; required: boolean; default?: string; description?: string };
type Comp = {
  name: string; summary: string; category: string;
  whenNotToUse: { rule: string; instead?: string }[];
  props: Prop[];
};
type Token = { path: string; cssVar: string; type: string; value: string | number; description?: string };
const components = data.components as Comp[];
const tokens = data.tokens as Token[];

/* ---------- sample content (illustrative) ---------- */
const items = [
  { id: 1, title: "Wool overshirt", brand: "COS", size: "M", condition: "Very good", price: 24.5, status: "sold" as const, img: garment("shirt", "#5E7A55", "#3F5639", "#E9EEE4") },
  { id: 2, title: "Linen midi dress", brand: "Arket", size: "S", condition: "Good", price: 18, status: "reserved" as const, img: garment("dress", "#D9B48F", "#A9845F", "#F6EDE3") },
  { id: 3, title: "501 Original jeans", brand: "Levi's", size: "W30", condition: "Very good", price: 28, img: garment("jeans", "#3E5C86", "#26405F", "#E6ECF3") },
  { id: 4, title: "Chunky knit cardigan", brand: "& Other Stories", size: "M", condition: "New with tags", price: 22, img: garment("knit", "#C9572E", "#863418", "#FBF1EC") },
  { id: 5, title: "Classic trench coat", brand: "Mango", size: "L", condition: "Good", price: 35, img: garment("coat", "#B89B6E", "#7E6744", "#F4EFE6") },
  { id: 6, title: "Leather loafers", brand: "Zara", size: "39", condition: "Very good", price: 20, img: garment("shoes", "#5B3A29", "#2E1D14", "#EFE9E4") },
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ---------- the live screen ---------- */
function useNarrow() {
  const q = "(max-width: 600px)";
  const [narrow, setNarrow] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return narrow;
}

function WardrobeScreen() {
  const narrow = useNarrow();
  const [fav, setFav] = useState<Set<number>>(new Set([3]));
  const [following, setFollowing] = useState(false);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState<string>();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const toggle = (id: number, next: boolean) =>
    setFav((p) => { const c = new Set(p); next ? c.add(id) : c.delete(id); return c; });
  const send = async () => {
    if (msg.trim().length < 3) return setErr("Write at least a few words.");
    setErr(undefined); setSending(true); await wait(1200); setSending(false); setOpen(false); setSent(true); setMsg("");
  };
  return (
    <Stack gap={6} padding={6}>
      <Stack direction="row" gap={4} align="center" justify="between" wrap>
        <Stack direction="row" gap={4} align="center">
          <div className="avatar" aria-hidden="true">A</div>
          <Stack gap={1}>
            <Text as="h3" variant="heading">Anna's wardrobe</Text>
            <Stack direction="row" gap={2} align="center" wrap>
              <Text as="span" variant="caption" tone="secondary">Vilnius · 34 items · 4.9 from 212 reviews</Text>
              <Badge tone="success">Ships in 1 day</Badge>
            </Stack>
          </Stack>
        </Stack>
        <Stack direction="row" gap={2}>
          <Button variant="secondary" onClick={() => { setOpen(true); setSent(false); }}>Message</Button>
          <Button variant={following ? "secondary" : "primary"} onClick={() => setFollowing((f) => !f)}>
            {following ? "Following" : "Follow"}
          </Button>
        </Stack>
      </Stack>
      {sent && (
        <Card surface="subtle" padding={3}>
          <Text variant="caption">Message sent to Anna. (Nothing actually leaves this page.)</Text>
        </Card>
      )}
      <Grid minColumnWidth={narrow ? 128 : 160} gap={4}>
        {items.map((it) => (
          <ItemCard
            key={it.id}
            title={it.title}
            price={it.price}
            imageSrc={it.img}
            imageAlt={`${it.title} by ${it.brand}, illustration`}
            brand={it.brand}
            size={it.size}
            condition={it.condition}
            status={it.status}
            headingLevel={4}
            favourited={fav.has(it.id)}
            onFavouriteToggle={(n) => toggle(it.id, n)}
          />
        ))}
      </Grid>
      <Modal
        open={open}
        onClose={() => !sending && setOpen(false)}
        title="Message Anna"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)} disabled={sending}>Cancel</Button>
            <Button loading={sending} loadingLabel="Sending" onClick={send}>Send</Button>
          </>
        }
      >
        <Input label="Your message" hint="Ask about fit, condition or a bundle price." value={msg} error={err} onChange={(e) => setMsg(e.target.value)} />
      </Modal>
    </Stack>
  );
}

/* ---------- component demos ---------- */
function LoadingButton() {
  const [busy, setBusy] = useState(false);
  return (
    <Button loading={busy} loadingLabel="Saving" onClick={async () => { setBusy(true); await wait(1500); setBusy(false); }}>
      Save changes
    </Button>
  );
}
function ModalDemo() {
  const [open, setOpen] = useState(false);
  const [offer, setOffer] = useState("20");
  const n = Number(offer);
  const err = offer && (Number.isNaN(n) || n <= 0) ? "Enter an amount above zero." : n > 28 ? "That's above the asking price of €28." : undefined;
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Make an offer</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Make an offer"
        footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button disabled={!!err || !offer} onClick={() => setOpen(false)}>Send offer</Button></>}>
        <Stack gap={4}>
          <Text tone="secondary">501 Original jeans · asking €28.00</Text>
          <Input label="Your offer" prefix="€" inputMode="decimal" value={offer} error={err} onChange={(e) => setOffer(e.target.value)} />
        </Stack>
      </Modal>
    </>
  );
}
function Ticks({ s }: { s: string }) {
  return <>{s.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}</>;
}
function Chip({ children }: { children: ReactNode }) { return <span className="chip">{children}</span>; }

const demos: Record<string, () => ReactNode> = {
  Button: () => (
    <Stack gap={4}>
      <Stack direction="row" gap={2} wrap align="center">
        <Button>Buy now</Button><Button variant="secondary">Make an offer</Button><Button variant="ghost">Ask seller</Button><Button variant="critical">Delete listing</Button>
      </Stack>
      <Stack direction="row" gap={2} wrap align="center">
        <Button size="sm">Small</Button><Button size="md">Medium</Button><Button size="lg">Large</Button><Button disabled>Disabled</Button><LoadingButton />
      </Stack>
    </Stack>
  ),
  Badge: () => (
    <Stack gap={3}>
      {(["subtle", "strong"] as const).map((e) => (
        <Stack key={e} direction="row" gap={2} wrap align="center">
          <Badge emphasis={e}>Neutral</Badge><Badge tone="success" emphasis={e}>Shipped</Badge><Badge tone="warning" emphasis={e}>Awaiting payment</Badge><Badge tone="critical" emphasis={e}>Disputed</Badge><Badge tone="brand" emphasis={e}>New</Badge>
        </Stack>
      ))}
    </Stack>
  ),
  Text: () => (
    <Stack gap={2}>
      <Text as="span" variant="heading">Heading · 28</Text>
      <Text as="span" variant="title">Title · 20</Text>
      <Text as="span" variant="body-lg">Body large · 16</Text>
      <Text as="span">Body · 14, the default for product copy</Text>
      <Text as="span" variant="caption" tone="secondary">Caption · 13, secondary at 7.3:1 contrast</Text>
      <Stack direction="row" gap={4} wrap><Text as="span" tone="brand" weight="medium">Brand</Text><Text as="span" tone="critical" weight="medium">Critical</Text><Text as="span" weight="bold">Bold</Text></Stack>
    </Stack>
  ),
  Card: () => (
    <Grid minColumnWidth={170} gap={3}>
      <Card><Stack gap={1}><Text weight="bold">Canvas</Text><Text variant="caption" tone="secondary">Default surface</Text></Stack></Card>
      <Card surface="subtle"><Stack gap={1}><Text weight="bold">Subtle</Text><Text variant="caption" tone="secondary">Grouped content</Text></Stack></Card>
      <Card interactive tabIndex={0}><Stack gap={1}><Text weight="bold">Interactive</Text><Text variant="caption" tone="secondary">Hover or focus me</Text></Stack></Card>
    </Grid>
  ),
  Input: () => (
    <Grid minColumnWidth={200} gap={4}>
      <Input label="Title" placeholder="e.g. Wool overshirt" hint="Brand and item type work best." />
      <Input label="Price" prefix="€" defaultValue="24.50" inputMode="decimal" />
      <Input label="Size" defaultValue="XXXL-ish" error="Pick a size from the list." />
    </Grid>
  ),
  ItemCard: () => (
    <Grid minColumnWidth={150} gap={4}>
      {[items[2], items[1], items[0]].map((it) => (
        <ItemCard key={it.id} title={it.title} price={it.price} imageSrc={it.img} imageAlt={`${it.title}, illustration`} brand={it.brand} size={it.size} status={it.status} headingLevel={4} favourited={false} onFavouriteToggle={() => {}} />
      ))}
    </Grid>
  ),
  Grid: () => (
    <Stack gap={4}>
      <Grid columns={4} gap={2}>{[1, 2, 3, 4].map((n) => <Chip key={n}>columns=4</Chip>)}</Grid>
      <Grid minColumnWidth={120} gap={2}>{[1, 2, 3, 4, 5, 6].map((n) => <Chip key={n}>min 120px</Chip>)}</Grid>
    </Stack>
  ),
  Stack: () => (
    <Stack gap={4}>
      <Stack direction="row" gap={2}><Chip>row</Chip><Chip>gap 2</Chip><Chip>8px</Chip></Stack>
      <Stack direction="row" gap={6} justify="between"><Chip>justify</Chip><Chip>between</Chip></Stack>
      <Stack gap={1}><Chip>column, gap 1</Chip><Chip>spacing comes from the scale</Chip></Stack>
    </Stack>
  ),
  Modal: () => <ModalDemo />,
};

/* ---------- page sections ---------- */
function ComponentSection({ c }: { c: Comp }) {
  const Demo = demos[c.name];
  return (
    <article className="comp" id={`c-${c.name}`}>
      <header className="comp-head">
        <h3>{c.name}</h3>
        <span className="cat">{c.category}</span>
        <p>{c.summary}</p>
      </header>
      <div className="comp-body">
        <div className="stage">{Demo ? <Demo /> : null}</div>
        <div className="rules">
          <h4>What agents are told not to do</h4>
          <ul>
            {c.whenNotToUse.map((r, i) => (
              <li key={i}><span className="no"><Ticks s={r.rule} /></span>{r.instead && <span className="yes"><Ticks s={r.instead} /></span>}</li>
            ))}
          </ul>
          <details>
            <summary>{c.props.length} props, extracted from the TypeScript types</summary>
            <table className="props">
              <thead><tr><th>Prop</th><th>Type</th><th>Default</th></tr></thead>
              <tbody>
                {c.props.map((p) => (
                  <tr key={p.name}><td><code>{p.name}{p.required ? "" : "?"}</code></td><td><code>{p.type}</code></td><td>{p.default ? <code>{p.default}</code> : ""}</td></tr>
                ))}
              </tbody>
            </table>
          </details>
        </div>
      </div>
    </article>
  );
}

const colourGroups = ["text", "bg", "action", "border", "status"];
function Tokens() {
  const sem = tokens.filter((t) => t.path.startsWith("color.") && !t.path.includes("overlay"));
  const sizes = tokens.filter((t) => t.path.startsWith("font.size."));
  const space = tokens.filter((t) => t.path.startsWith("space.") && t.path !== "space.0");
  const radius = tokens.filter((t) => t.path.startsWith("radius."));
  return (
    <>
      <div className="swatch-groups">
        {colourGroups.map((g) => (
          <div key={g} className="swatch-group">
            <h4>{g === "bg" ? "Surfaces" : g[0].toUpperCase() + g.slice(1)}</h4>
            <ul>
              {sem.filter((t) => t.path.split(".")[1] === g).map((t) => (
                <li key={t.path} title={t.description}>
                  <span className="sw" style={{ background: `var(${t.cssVar})` }} />
                  <span className="sw-name">{t.path.split(".").slice(2).join(".")}</span>
                  <code>{String(t.value)}</code>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="scales">
        <div>
          <h4>Type scale</h4>
          {[...sizes].reverse().map((t) => (
            <div key={t.path} className="type-row">
              <span style={{ fontSize: `var(${t.cssVar})` }}>{t.path.split(".").pop()}</span><code>{String(t.value)}</code>
            </div>
          ))}
        </div>
        <div>
          <h4>Spacing</h4>
          {space.map((t) => (
            <div key={t.path} className="space-row">
              <code>{t.path.split(".").pop()}</code><span className="bar" style={{ width: `var(${t.cssVar})` }} /><code>{String(t.value)}</code>
            </div>
          ))}
        </div>
        <div>
          <h4>Radius</h4>
          <div className="radii">
            {radius.map((t) => (
              <div key={t.path}><span className="rad" style={{ borderRadius: `var(${t.cssVar})` }} /><code>{t.path.split(".").pop()}</code></div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function CodePanel({ title, code, result }: { title: string; code: string; result: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="panel">
      <div className="panel-head">
        <span>{title}</span>
        <button className="copy" onClick={() => navigator.clipboard?.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1200); }, () => {})}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="code"><code>{code}</code></pre>
      <pre className="out"><code>{result}</code></pre>
    </div>
  );
}

function App() {
  return (
    <>
      <nav className="top">
        <a className="mark" href="#top">gija</a>
        <div className="links scroll">
          <a href="#screen">Live screen</a><a href="#tokens">Tokens</a><a href="#components">Components</a><a href="#validate">Validation</a>
          <a href="https://github.com/IgnasA/gija">GitHub ↗</a>
        </div>
      </nav>
      <header className="band hero" id="top">
        <h1>A design system AI agents can build with</h1>
        <p className="lede">
          Gija is a small React design system where every doc an agent reads is generated from the code. Everything below is
          rendered with the real <code>@gija/ui</code> package, the same components agents use in the evals.
        </p>
        <dl className="stats">
          <div><dt>Agents passing with only component names</dt><dd>0%</dd></div>
          <div><dt>Passing with generated docs or the MCP server</dt><dd>95–100%</dd></div>
          <div><dt>Pairwise readability vote, v3 vs v2</dt><dd>36–0</dd></div>
        </dl>
      </header>
      <section className="band screen-band" id="screen">
        <div className="frame">
          <div className="frame-bar"><span /><span /><span /><em>Seller wardrobe, built with Gija components</em></div>
          <WardrobeScreen />
        </div>
        <p className="note">Try it: favourite an item, follow, or send a message. Listings and seller are sample content.</p>
      </section>
      <section className="band tokens-band" id="tokens">
        <h2>Tokens</h2>
        <p className="sub">Semantic tokens only. Product code and agents never touch the raw palette; the linter flags it if they do.</p>
        <Tokens />
      </section>
      <section className="band" id="components">
        <h2>Components</h2>
        <p className="sub">Each one shows the live component, the redirect-style rules agents get with it, and props pulled straight from its types.</p>
        <div className="comp-index scroll">{components.map((c) => <a key={c.name} href={`#c-${c.name}`}>{c.name}</a>)}</div>
        {components.map((c) => <ComponentSection key={c.name} c={c} />)}
      </section>
      <section className="band validate-band" id="validate">
        <h2>What an agent sees when it gets it wrong</h2>
        <p className="sub">
          Real output of <code>validate_code</code>, run on these two snippets when this page was built. Every message says what to use instead.
        </p>
        <div className="panels">
          <CodePanel title="Before" code={data.snippets.before} result={data.snippets.beforeResult} />
          <CodePanel title="After the agent's fix" code={data.snippets.after} result={data.snippets.afterResult} />
        </div>
      </section>
      <footer className="band foot">
        <p>Gija · built by Ignas Ausiejus · <a href="https://github.com/IgnasA/gija">github.com/IgnasA/gija</a> · docs version {data.version}</p>
      </footer>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
