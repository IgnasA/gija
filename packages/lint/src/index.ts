import { runRules, type Violation } from "./rules.ts";
import { typecheck, type TypeError } from "./typecheck.ts";

export type { Violation, TypeError };
export { runRules, typecheck };

export interface ValidationResult {
  ok: boolean;
  /** 0–1. 1 means no violations. Errors cost 0.15, warnings 0.05. */
  score: number;
  errors: number;
  warnings: number;
  violations: Violation[];
  typeErrors: TypeError[];
}

export function lintScore(violations: Violation[]) {
  const errors = violations.filter((v) => v.severity === "error").length;
  const warnings = violations.length - errors;
  return { errors, warnings, score: Math.max(0, 1 - errors * 0.15 - warnings * 0.05) };
}

export function validate(source: string, opts: { typecheck?: boolean } = {}): ValidationResult {
  const violations = runRules(source);
  const typeErrors = opts.typecheck === false ? [] : typecheck(source);
  const { errors, warnings, score } = lintScore(violations);
  return { ok: errors === 0 && typeErrors.length === 0, score, errors, warnings, violations, typeErrors };
}

/** Human/agent-readable report. */
export function formatResult(r: ValidationResult): string {
  if (r.ok && r.warnings === 0) return "✓ No problems. The code type-checks and follows Gija rules.";
  const lines = [
    `${r.ok ? "Passes with warnings" : "Fails"}: ${r.errors} rule error(s), ${r.warnings} warning(s), ${r.typeErrors.length} type error(s).`,
  ];
  for (const t of r.typeErrors) lines.push(`  ${t.line}:${t.column} type-error  ${t.message}`);
  for (const v of r.violations) lines.push(`  ${v.line}:${v.column} ${v.severity} ${v.rule}  ${v.message}${v.fix ? ` → ${v.fix}` : ""}`);
  return lines.join("\n");
}
