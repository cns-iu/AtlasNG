import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const SCRIPT = fileURLToPath(new URL('./compodoc-normalize.js', import.meta.url));
const HASH_A = 'a'.repeat(128);
const HASH_B = 'b'.repeat(128);

describe('compodoc-normalize', () => {
  let dir: string;
  let file: string;

  const normalize = (documentation: unknown) => {
    writeFileSync(file, JSON.stringify(documentation));
    execFileSync(process.execPath, [SCRIPT, file]);
    return readFileSync(file, 'utf8');
  };

  const messages = (hash: string, source: string, name: string, duplicate?: number) => ({
    name: 'Messages',
    id: `interface-Messages-${hash}${duplicate ? `-${duplicate}` : ''}`,
    file: source,
    ...(duplicate ? { duplicateId: duplicate, duplicateName: `Messages-${duplicate}`, isDuplicate: true } : {}),
    properties: [{ name }],
  });

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'compodoc-normalize-'));
    file = join(dir, 'documentation.json');
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('sorts entries by file and numbers duplicates in that order', () => {
    const first = normalize({
      interfaces: [messages(HASH_B, 'b/config.ts', 'b'), messages(HASH_A, 'a/config.ts', 'a', 1)],
    });
    const second = normalize({
      interfaces: [messages(HASH_A, 'a/config.ts', 'a'), messages(HASH_B, 'b/config.ts', 'b', 1)],
    });

    expect(first).toBe(second);
    expect(JSON.parse(first).interfaces).toEqual([
      { name: 'Messages', id: `interface-Messages-${HASH_A}`, file: 'a/config.ts', properties: [{ name: 'a' }] },
      {
        name: 'Messages',
        id: `interface-Messages-${HASH_B}-1`,
        file: 'b/config.ts',
        properties: [{ name: 'b' }],
        duplicateId: 1,
        duplicateName: 'Messages-1',
        isDuplicate: true,
      },
    ]);
  });

  it('sorts miscellaneous entries, grouped entries and coverage files', () => {
    const result = JSON.parse(
      normalize({
        miscellaneous: {
          variables: [
            { name: 'B', file: 'b.ts' },
            { name: 'A', file: 'a.ts' },
          ],
          groupedVariables: { 'b.ts': [{ name: 'B', file: 'b.ts' }], 'a.ts': [{ name: 'A', file: 'a.ts' }] },
        },
        coverage: { files: [{ filePath: 'b.ts' }, { filePath: 'a.ts' }] },
      }),
    );

    expect(result.miscellaneous.variables.map(({ name }: { name: string }) => name)).toEqual(['A', 'B']);
    expect(Object.keys(result.miscellaneous.groupedVariables)).toEqual(['a.ts', 'b.ts']);
    expect(result.coverage.files).toEqual([{ filePath: 'a.ts' }, { filePath: 'b.ts' }]);
  });

  it('numbers destructured parameter groups in document order', () => {
    const group = (id: string) => [{ destrucuredGroupId: id }, { destrucuredGroupId: id }];
    const result = JSON.parse(
      normalize({
        functions: [
          { name: 'a', args: group('3f2b8c1e-4d5a-4b6c-9e7f-0a1b2c3d4e5f') },
          { name: 'b', args: group('9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d') },
        ],
      }),
    );

    expect(result.functions.flatMap(({ args }: { args: object[] }) => args)).toEqual([
      { destrucuredGroupId: '00000000-0000-4000-8000-000000000000' },
      { destrucuredGroupId: '00000000-0000-4000-8000-000000000000' },
      { destrucuredGroupId: '00000000-0000-4000-8000-000000000001' },
      { destrucuredGroupId: '00000000-0000-4000-8000-000000000001' },
    ]);
  });
});
