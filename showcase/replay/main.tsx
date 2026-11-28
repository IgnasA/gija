import { StrictMode, useCallback, useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import data from "../.gen/replay.json";
import AgentCode from "../.gen/AgentCode.tsx";

type Call = { name: string; input: Record<string, string>; output: string };
const calls = data.calls as Call[];
const g = data.sample.grades as any;
const validates = calls.map((c, i) => (c.name === "validate_code" ? i : -1)).filter((i) => i >= 0);

type Step = { kind: "brief" } | { kind: "call"; i: number } | { kind: "result" };
const steps: Step[] = [{ kind: "brief" }, ...calls.map((_, i) => ({ kind: "call" as const, i })), { kind: "result" }];

const fmt = (n: number) => n.toLocaleString("en-GB");
const date = new Date(data.run.startedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function label(s: Step): string {
  if (s.kind === "brief") return "Brief";
  if (s.kind === "result") return "Result and grades";
  const c = calls[s.i];
  const arg = c.name === "validate_code" ? "file" : Object.values(c.input)[0];
  return `${c.name}(${arg === undefined ? "" : c.name === "validate_code" ? "…" : JSON.stringify(arg)})`;
}

function caption(i: number): ReactNode {
  const c = calls[i];
  switch (c.name) {
    case "list_components": return "Lists every component, with a one-line summary each, plus the global rules.";
    case "search_docs": return <>Searches the docs for <q>{c.input.query}</q>.</>;
    case "get_component": return <>Reads the full docs for <b>{c.input.name}</b>: props generated from its types, rules and examples.</>;
    case "get_tokens": return <>Reads the spacing scale. It has steps 0, 1, 2, 3, 4, 6, 8 and 12. There is no 5.</>;
    case "validate_code":
      return i === validates[0]
        ? <>Validates its first complete draft. One type error: <code>padding={"{5}"}</code> on Card is not a spacing step.</>
        : <>Changes <code>padding</code> to 6 (24px) and validates again. No problems.</>;
  }
  return null;
}

function CodeView({ code, mark, changed }: { code: string; mark?: number; changed?: Set<number> }) {
  const lines = code.replace(/\n$/, "").split("\n");
  return (
    <pre className="code numbered">
      {lines.map((l, i) => {
        const n = i + 1;
        const cls = n === mark ? "ln bad" : changed?.has(n) ? "ln changed" : "ln";
        return (
          <span key={n} className={cls}>
            <span className="n">{n}</span>
            <span className="t">{l || " "}</span>
            {n === mark && <span className="flag">✕ type error</span>}
            {changed?.has(n) && <span className="flag">changed</span>}
          </span>
        );
      })}
    </pre>
  );
}

function CallDetail({ i }: { i: number }) {
  const c = calls[i];
  if (c.name === "validate_code") {
    const first = i === validates[0];
    const prev = first ? undefined : calls[validates[validates.indexOf(i) - 1]].input.code.split("\n");
    const changed = prev ? new Set(c.input.code.split("\n").map((l, k) => (l !== prev[k] ? k + 1 : 0)).filter(Boolean)) : undefined;
    const m = /^\s+(\d+):\d+ type-error/m.exec(c.output);
    const ok = c.output.startsWith("✓");
    return (
      <>
        <h3 className="io">Input: the whole file</h3>
        <CodeView code={c.input.code} mark={m ? Number(m[1]) : undefined} changed={changed} />
        <h3 className="io">Output</h3>
        <pre className={`out ${ok ? "pass" : "fail"}`}>{c.output}</pre>
      </>
    );
  }
  return (
    <>
      <h3 className="io">Input</h3>
      <pre className="out small">{JSON.stringify(c.input)}</pre>
      <h3 className="io">Output <span className="len">{fmt(c.output.length)} characters</span></h3>
      <pre className="out long">{c.output}</pre>
    </>
  );
}

const gradeRows: [string, boolean, string][] = [
  ["Type-check", g.typecheck.score === 1, g.typecheck.details.length ? `${g.typecheck.details.length} errors` : "No errors"],
  ["Design-system lint", g.lint.score === 1, `${g.lint.details.errors} errors, ${g.lint.details.warnings} warnings`],
  ["Renders", g.render.score === 1, g.render.details],
  ["Accessibility (axe)", g.a11y.score === 1, g.a11y.details.length ? `${g.a11y.details.length} violations` : "No violations"],
  ["Brief requirements", g.requirements.score === 1, `Uses ${g.requirements.details.used.join(", ")}; all required text present`],
];

function Result() {
  const v = g.visual.details;
  return (
    <>
      <p className="cap">The code it submitted, rendered live with Gija as it was in this run. Try Follow.</p>
      <div className="render"><AgentCode /></div>
      <p className="fine">The seller photo is a placeholder; the eval served a stock image at that URL. This code renders to the same 1,559 characters of HTML the grader recorded, so it is the version that was graded.</p>
      <h3 className="io">Grades</h3>
      <table className="grades">
        <tbody>
          {gradeRows.map(([name, ok, detail]) => (
            <tr key={name}><th>{name}</th><td className="mark">{ok ? "✓" : "✕"}</td><td>{detail}</td></tr>
          ))}
          <tr>
            <th>Visual judge (LLM)</th><td className="mark">{Math.round(g.visual.score * 100)}%</td>
            <td>Hierarchy {v.hierarchy}/5 · spacing {v.spacing}/5 · consistency {v.consistency}/5 · task fit {v.task_fit}/5</td>
          </tr>
        </tbody>
      </table>
      <blockquote>{v.notes}</blockquote>
      <p className="total">Overall score <b>{Math.round(data.sample.overall * 1000) / 10}%</b>. The other two trials of this task made the same mistake and the same fix.</p>
    </>
  );
}

function Detail({ s, n }: { s: Step; n: number }) {
  return (
    <section className="detail" aria-live="polite">
      <p className="count">Step {n + 1} of {steps.length}</p>
      <h2>{s.kind === "call" ? <code>{label(s)}</code> : label(s)}</h2>
      {s.kind === "brief" && (
        <>
          <blockquote className="brief">{data.brief}</blockquote>
          <p className="cap">
            That is all the agent was given, plus Gija's five MCP tools. Its instructions asked it to look up each component before
            using it and to validate the complete file before answering.
          </p>
          <details><summary>Full system prompt</summary><pre className="out long">{data.system}</pre></details>
        </>
      )}
      {s.kind === "call" && (<><p className="cap">{caption(s.i)}</p><CallDetail i={s.i} /></>)}
      {s.kind === "result" && <Result />}
    </section>
  );
}

function App() {
  const [n, setN] = useState(0);
  const [playing, setPlaying] = useState(false);
  const go = useCallback((k: number) => setN(Math.max(0, Math.min(steps.length - 1, k))), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      if (e.key === "ArrowRight") { setPlaying(false); setN((k) => Math.min(steps.length - 1, k + 1)); }
      if (e.key === "ArrowLeft") { setPlaying(false); setN((k) => Math.max(0, k - 1)); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!playing) return;
    if (n >= steps.length - 1) { setPlaying(false); return; }
    const s = steps[n];
    const pause = s.kind === "call" && calls[s.i].name === "validate_code" ? 5200 : s.kind === "brief" ? 4200 : 2600;
    const t = setTimeout(() => setN((k) => k + 1), pause);
    return () => clearTimeout(t);
  }, [playing, n]);
  useEffect(() => {
    if (!window.matchMedia("(max-width: 860px)").matches) return;
    const el = document.querySelector<HTMLElement>(".steps .on");
    const row = el?.closest("ol");
    if (el && row) row.scrollTo({ left: el.offsetLeft - row.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  }, [n]);
  const s = steps[n];
  return (
    <>
      <header className="head">
        <p className="kicker"><a href="https://claude.ai/artifact/HZT3ESs7togtDK4FJmegSS">Gija</a> · replay of a real eval session</p>
        <h1>An agent builds a {data.taskTitle.toLowerCase()} with Gija's MCP server</h1>
        <p className="meta">
          {data.run.label} run, {date} · {data.run.model} · {data.sample.turns} turns · {(data.sample.ms / 1000).toFixed(1)} s ·{" "}
          {fmt(data.sample.tokens.input)} input and {fmt(data.sample.tokens.output)} output tokens
        </p>
        <p className="meta">
          Tool calls and code are as recorded. Tool outputs were not stored, so they are recomputed by running the MCP tools from the
          exact commit the run used (docs hash <code>{data.run.docsSourceHash}</code>).
        </p>
      </header>
      <div className="controls">
        <button onClick={() => { setPlaying(false); go(n - 1); }} disabled={n === 0}>← Back</button>
        <button className="primary" onClick={() => { if (n === steps.length - 1) setN(0); setPlaying((p) => !p); }}>
          {playing ? "Pause" : n === steps.length - 1 ? "Replay" : "Play"}
        </button>
        <button onClick={() => { setPlaying(false); go(n + 1); }} disabled={n === steps.length - 1}>Next →</button>
        <span className="hint">or use the arrow keys</span>
      </div>
      <main className="layout">
        <ol className="steps">
          {steps.map((st, k) => {
            const isFail = st.kind === "call" && st.i === validates[0];
            const isPass = st.kind === "call" && calls[st.i].name === "validate_code" && !isFail;
            return (
              <li key={k}>
                <button className={k === n ? "on" : k < n ? "done" : ""} aria-current={k === n ? "step" : undefined} onClick={() => { setPlaying(false); setN(k); }}>
                  <span className="k">{k + 1}</span>
                  <span className="l">{label(st)}</span>
                  {isFail && <span className="tag">✕ 1 error</span>}
                  {isPass && <span className="tag">✓ passes</span>}
                </button>
              </li>
            );
          })}
        </ol>
        <Detail s={s} n={n} />
      </main>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
