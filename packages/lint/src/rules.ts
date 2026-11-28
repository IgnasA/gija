import ts from "typescript";
import { tokenByVar, tokens } from "@gija/tokens";
import { componentMeta } from "@gija/ui/meta";
import * as ui from "@gija/ui";

export type Severity = "error" | "warning";

export interface Violation {
  rule: string;
  severity: Severity;
  message: string;
  line: number;
  column: number;
  /** What to do instead. Written for an agent to act on. */
  fix?: string;
}

const ALLOWED_IMPORTS = [/^react$/, /^react\/jsx-runtime$/, /^react-dom(\/.*)?$/, /^@gija\//];
const uiExports = new Set(Object.keys(ui));
const replacements = new Map<string, string>();
for (const m of componentMeta) for (const el of m.replacesElements ?? []) replacements.set(el, m.name);

const COLOR_LITERAL = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/;
const SPACING_KEYS = /^(margin|padding|gap|rowGap|columnGap|inset|top|right|bottom|left)/;
// Keys whose whole value is a colour.
const COLOR_KEYS = /^(color|background|backgroundColor|fill|stroke|boxShadow|textShadow|border(Top|Right|Bottom|Left)?Color|outlineColor|caretColor|accentColor)$/;
// Shorthands that may contain a colour among other parts ("1px solid #ddd"); flagged only if a colour is present.
const COLOR_SHORTHAND_KEYS = /^(border(Top|Right|Bottom|Left)?|outline)$/;
const NAMED_COLOR = /\b(black|white|red|green|blue|gr[ae]y|silver|orange|yellow|purple|pink|brown|navy|teal|beige)\b/i;
const RADIUS_KEYS = /radius/i;
const TOKEN_VAR = /var\(\s*(--gija-[a-z0-9-]+)\s*\)/g;

function levenshtein(a: string, b: string) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

function closestToken(name: string) {
  const semantic = tokens.filter((t) => !t.primitive).map((t) => t.cssVar);
  return semantic.reduce((best, cur) => (levenshtein(name, cur) < levenshtein(name, best) ? cur : best), semantic[0]);
}

export function runRules(source: string, fileName = "Generated.tsx"): Violation[] {
  const sf = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const out: Violation[] = [];
  const at = (node: ts.Node) => {
    const { line, character } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    return { line: line + 1, column: character + 1 };
  };
  const report = (node: ts.Node, rule: string, severity: Severity, message: string, fix?: string) =>
    out.push({ rule, severity, message, fix, ...at(node) });

  const checkTokenRefs = (node: ts.Node, text: string) => {
    for (const match of text.matchAll(TOKEN_VAR)) {
      const name = match[1];
      const token = tokenByVar.get(name);
      if (!token) report(node, "unknown-token", "error", `Unknown token ${name}.`, `Did you mean var(${closestToken(name)})? Call get_tokens to see valid names.`);
      else if (token.primitive) report(node, "primitive-token", "warning", `${name} is a palette primitive.`, "Use a semantic token (color.text.*, color.action.*, …) so theming keeps working.");
    }
  };

  const visit = (node: ts.Node) => {
    // Imports
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const spec = node.moduleSpecifier.text;
      if (spec.endsWith(".css") && !spec.startsWith("@gija/"))
        report(node, "no-custom-css", "error", `Importing custom CSS "${spec}".`, "Style with component props; Gija components own their CSS.");
      else if (!ALLOWED_IMPORTS.some((re) => re.test(spec)))
        report(node, "foreign-ui-import", "error", `Import from "${spec}" is not allowed.`, "Build UI only from @gija/ui components.");
      if (spec === "@gija/ui") {
        const named = node.importClause?.namedBindings;
        if (named && ts.isNamedImports(named))
          for (const el of named.elements) {
            const imported = (el.propertyName ?? el.name).text;
            if (!el.isTypeOnly && !uiExports.has(imported))
              report(el, "unknown-component", "error", `@gija/ui has no export "${imported}".`, `Available: ${[...uiExports].join(", ")}.`);
          }
      }
    }

    // JSX elements
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(sf);
      const replacement = replacements.get(tag);
      if (replacement) report(node, "no-raw-element", "error", `Raw <${tag}> element.`, `Use <${replacement}> from @gija/ui.`);

      for (const attr of node.attributes.properties) {
        if (!ts.isJsxAttribute(attr)) continue;
        const attrName = attr.name.getText(sf);
        if (attrName === "style") {
          report(attr, "no-inline-style", "warning", `Inline style on <${tag}>.`, "Prefer component props (Stack gap/padding, Text tone). Inline styles bypass the system.");
          const expr = attr.initializer && ts.isJsxExpression(attr.initializer) ? attr.initializer.expression : undefined;
          if (expr && ts.isObjectLiteralExpression(expr)) {
            for (const prop of expr.properties) {
              if (!ts.isPropertyAssignment(prop)) continue;
              const key = prop.name.getText(sf).replace(/['"]/g, "");
              const valueText = prop.initializer.getText(sf);
              const usesToken = valueText.includes("var(--gija-");
              if (SPACING_KEYS.test(key) && !usesToken && !/^['"`]?(0|auto|0px)['"`]?$/.test(valueText))
                report(prop, "no-hardcoded-spacing", "error", `Hard-coded ${key}: ${valueText}.`, "Use Stack gap/padding, or var(--gija-space-N).");
              const isColorValue =
                (COLOR_KEYS.test(key) && !/^['"`](transparent|inherit|currentColor|none)['"`]$/.test(valueText)) ||
                (COLOR_SHORTHAND_KEYS.test(key) && (COLOR_LITERAL.test(valueText) || NAMED_COLOR.test(valueText)));
              if (isColorValue && !usesToken)
                report(prop, "no-hardcoded-color", "error", `Hard-coded ${key}: ${valueText}.`, "Use a component tone/variant, or a semantic var(--gija-color-…).");
              if (RADIUS_KEYS.test(key) && !usesToken && !/^['"`]?0(px)?['"`]?$/.test(valueText))
                report(prop, "no-hardcoded-radius", "error", `Hard-coded ${key}: ${valueText}.`, "Use var(--gija-radius-sm|md|lg|full), or a component that owns its shape.");
            }
          }
        }
        if (attrName === "className" && attr.initializer) {
          const text = attr.initializer.getText(sf);
          if (/\bgija-[a-z]/.test(text))
            report(attr, "no-internal-classes", "error", `Uses internal gija-* class names.`, "Use the component instead of its private CSS classes.");
          else if (/\b(p|m|px|py|mx|my|gap|text|bg|rounded|flex|grid|w|h)-[a-z0-9[]/.test(text))
            report(attr, "no-utility-classes", "error", `Utility CSS classes (${text}).`, "There is no Tailwind here; use Stack and component props.");
        }
      }
    }

    // String-ish literals anywhere: colour literals and token references
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node)) {
      const text = node.getText(sf);
      if (!ts.isImportDeclaration(node.parent) && COLOR_LITERAL.test(text) && !text.includes("var(--gija-"))
        report(node, "no-hardcoded-color", "error", `Colour literal ${text}.`, "Use a semantic var(--gija-color-…) or a component tone.");
      checkTokenRefs(node, text);
    }

    ts.forEachChild(node, visit);
  };
  visit(sf);

  // De-duplicate: the same colour can be reported by the style-object rule and the literal rule.
  const seen = new Set<string>();
  return out
    .filter((v) => {
      const key = `${v.rule}:${v.line}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.line - b.line || a.column - b.column);
}
