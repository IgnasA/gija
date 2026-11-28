import { join } from "node:path";
import ts from "typescript";
import { fileURLToPath } from "node:url";

const repoRoot = join(fileURLToPath(import.meta.url), "..", "..", "..", "..");
// The virtual file sits inside the repo so `react` resolves from the repo's node_modules.
const VIRTUAL = join(repoRoot, "evals", ".virtual", "Generated.tsx");

const options: ts.CompilerOptions = {
  jsx: ts.JsxEmit.ReactJSX,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  allowImportingTsExtensions: true,
  strict: true,
  noEmit: true,
  skipLibCheck: true,
  esModuleInterop: true,
  types: [],
  baseUrl: repoRoot,
  paths: {
    "@gija/ui": ["packages/ui/src/index.ts"],
    "@gija/tokens": ["packages/tokens/src/index.ts"],
  },
};

export interface TypeError {
  line: number;
  column: number;
  message: string;
}

let oldProgram: ts.Program | undefined;

/** Type-checks a single TSX module against the real @gija/ui types. */
export function typecheck(source: string): TypeError[] {
  const host = ts.createCompilerHost(options);
  const getSourceFile = host.getSourceFile.bind(host);
  host.getSourceFile = (fileName, lang, onError, create) =>
    fileName === VIRTUAL ? ts.createSourceFile(fileName, source, lang, true, ts.ScriptKind.TSX) : getSourceFile(fileName, lang, onError, create);
  const fileExists = host.fileExists.bind(host);
  host.fileExists = (f) => f === VIRTUAL || fileExists(f);
  const readFile = host.readFile.bind(host);
  host.readFile = (f) => (f === VIRTUAL ? source : readFile(f));

  // Reusing the previous program keeps lib + React types parsed between calls.
  const program = ts.createProgram({ rootNames: [VIRTUAL], options, host, oldProgram });
  oldProgram = program;
  const sf = program.getSourceFile(VIRTUAL)!;
  return [...program.getSyntacticDiagnostics(sf), ...program.getSemanticDiagnostics(sf)].map((d) => {
    const pos = d.start !== undefined ? sf.getLineAndCharacterOfPosition(d.start) : { line: 0, character: 0 };
    return { line: pos.line + 1, column: pos.character + 1, message: ts.flattenDiagnosticMessageText(d.messageText, "\n") };
  });
}
