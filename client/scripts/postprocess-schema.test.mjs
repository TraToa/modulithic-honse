import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { renameSchemaTypes, suppressUnusedWarnings } from './postprocess-schema.mjs';

test('renames interfaces and type aliases together with their references', () => {
  assert.equal(
    renameSchemaTypes(
      'export interface paths { a: operations["list"] }\n' +
        'export interface operations { list: components["schemas"]["Order"] }\n' +
        'export interface components { schemas: { Order: string } }\n' +
        'export type $defs = Record<string, never>;\n',
    ),
    'export interface Paths { a: Operations["list"] }\n' +
      'export interface Operations { list: Components["schemas"]["Order"] }\n' +
      'export interface Components { schemas: { Order: string } }\n' +
      'export type $Defs = Record<string, never>;\n',
  );
});

test('leaves properties, strings, comments and qualified names alone', () => {
  assert.equal(
    renameSchemaTypes(
      '/** the components */\nexport interface components { components: "components"; x: lib.components }\n',
    ),
    '/** the components */\nexport interface Components { components: "components"; x: lib.components }\n',
  );
});

test('changes nothing when the names are already PascalCase', () => {
  const source = 'export interface Components { a: string }\nexport type A = Components["a"];\n';
  assert.equal(renameSchemaTypes(source), source);
});

test('adds the noinspection comment at the top only once', () => {
  const once = suppressUnusedWarnings('export type A = string;\n');
  assert.equal(once, '// noinspection JSUnusedGlobalSymbols\n\nexport type A = string;\n');
  assert.equal(suppressUnusedWarnings(once), once);
});

test('rewrites the file given on the command line', () => {
  const dir = mkdtempSync(join(tmpdir(), 'schema-'));
  try {
    const path = join(dir, 'schema.ts');
    writeFileSync(path, 'export interface paths {}\n');
    const script = fileURLToPath(new URL('./postprocess-schema.mjs', import.meta.url));
    // noinspection JSUnresolvedReference
    execFileSync(process.execPath, [script, path], { timeout: 30_000 });
    assert.equal(
      readFileSync(path, 'utf8'),
      '// noinspection JSUnusedGlobalSymbols\n\nexport interface Paths {}\n',
    );
  } finally {
    rmSync(dir, { recursive: true });
  }
});
