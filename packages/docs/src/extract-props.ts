import ts from "typescript";

export interface PropDoc {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description?: string;
}

export interface ExtractedComponent {
  name: string;
  file: string;
  props: PropDoc[];
  /** Inherited types, e.g. `Omit<ButtonHTMLAttributes<HTMLButtonElement>, "style">`. */
  extends: string[];
}

/**
 * Reads `export interface <Name>Props` and `export function <Name>(...)` from each component
 * file with the TypeScript compiler, so documented props are exactly what the code accepts.
 */
export function extractComponents(files: string[]): ExtractedComponent[] {
  const program = ts.createProgram(files, {
    jsx: ts.JsxEmit.ReactJSX,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    allowImportingTsExtensions: true,
    noEmit: true,
    strict: true,
    skipLibCheck: true,
  });
  const checker = program.getTypeChecker();
  const out: ExtractedComponent[] = [];

  for (const file of files) {
    const sf = program.getSourceFile(file);
    if (!sf) throw new Error(`Could not load ${file}`);
    const name = file.split("/").pop()!.replace(/\.tsx$/, "");
    let iface: ts.InterfaceDeclaration | undefined;
    let fn: ts.FunctionDeclaration | undefined;
    sf.forEachChild((node) => {
      if (ts.isInterfaceDeclaration(node) && node.name.text === `${name}Props`) iface = node;
      if (ts.isFunctionDeclaration(node) && node.name?.text === name) fn = node;
    });
    if (!iface) throw new Error(`${file}: expected "export interface ${name}Props"`);
    if (!fn) throw new Error(`${file}: expected "export function ${name}"`);

    const defaults = new Map<string, string>();
    const param = fn.parameters[0];
    if (param && ts.isObjectBindingPattern(param.name)) {
      for (const el of param.name.elements) {
        const key = (el.propertyName ?? el.name).getText(sf);
        if (el.initializer) defaults.set(key, el.initializer.getText(sf));
      }
    }

    const props: PropDoc[] = [];
    for (const member of iface.members) {
      if (!ts.isPropertySignature(member) || !member.name) continue;
      const propName = member.name.getText(sf);
      const symbol = checker.getSymbolAtLocation(member.name);
      const description = symbol ? ts.displayPartsToString(symbol.getDocumentationComment(checker)) || undefined : undefined;
      props.push({
        name: propName,
        // Prefer the authored annotation (keeps unions readable); fall back to the checker.
        type: member.type ? member.type.getText(sf).replace(/\s+/g, " ") : checker.typeToString(checker.getTypeAtLocation(member)),
        required: !member.questionToken,
        default: defaults.get(propName),
        description,
      });
    }
    const ext = (iface.heritageClauses ?? []).flatMap((h) => h.types.map((t) => t.getText(sf).replace(/\s+/g, " ")));
    out.push({ name, file, props, extends: ext });
  }
  return out;
}
