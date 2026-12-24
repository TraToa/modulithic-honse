import { readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

const toPascalCase = (name) => name.replace(/^\$?[a-z]/, (start) => start.toUpperCase());

export function renameSchemaTypes(source) {
  const file = ts.createSourceFile('schema.ts', source, ts.ScriptTarget.Latest, true);
  const declarations = file.statements.filter(
    (node) => ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node),
  );
  // noinspection JSUnresolvedReference
  const names = new Set(declarations.map((node) => node.name.text));
  // noinspection JSUnresolvedReference
  const identifiers = declarations.map((node) => node.name);

  const visit = (node) => {
    if (
      ts.isTypeReferenceNode(node) &&
      ts.isIdentifier(node.typeName) &&
      names.has(node.typeName.text)
    ) {
      identifiers.push(node.typeName);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);

  return identifiers
    .toSorted((a, b) => b.getStart() - a.getStart())
    .reduce(
      (text, id) => text.slice(0, id.getStart()) + toPascalCase(id.text) + text.slice(id.getEnd()),
      source,
    );
}

const NOINSPECTION = '// noinspection JSUnusedGlobalSymbols\n\n';

export function suppressUnusedWarnings(source) {
  return source.startsWith(NOINSPECTION) ? source : NOINSPECTION + source;
}

if (import.meta.main) {
  // noinspection JSUnresolvedReference
  const path = process.argv[2];
  writeFileSync(path, suppressUnusedWarnings(renameSchemaTypes(readFileSync(path, 'utf8'))));
}
