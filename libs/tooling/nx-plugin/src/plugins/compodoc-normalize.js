#!/usr/bin/env node
// @ts-check
/**
 * Rewrites a Compodoc `documentation.json` so it is the same on every run. Compodoc lists files in the order its glob
 * returns them, numbers duplicate names (such as the `DesignSystemMessages` augmentations) in that order, and gives
 * destructured parameters random group IDs.
 *
 * Usage: `node compodoc-normalize.js <documentation.json>`
 */
import { readFileSync, writeFileSync } from 'node:fs';

/** Matches an entity ID: `<type>-<name>-<hash>`, with a `-<n>` suffix on duplicates. */
const ID_PATTERN = /^(.+-[0-9a-f]{128})(?:-\d+)?$/;

/** Keys of the destructured parameter group ID: Compodoc's misspelling, and the spelling a fix would use. */
const GROUP_ID_KEYS = ['destrucuredGroupId', 'destructuredGroupId'];

/** Matches the UUID Compodoc gives each group of destructured parameters. */
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Compares two entries by file, then name, then ID without its duplicate suffix.
 *
 * @param {any} a First entry.
 * @param {any} b Second entry.
 * @returns A negative number, zero, or a positive number.
 */
function compareEntries(a, b) {
  const key = (/** @type {any} */ entry) => [
    entry.file ?? entry.filePath ?? '',
    entry.name ?? '',
    String(entry.id ?? '').replace(ID_PATTERN, '$1'),
  ];
  const [keyA, keyB] = [key(a), key(b)];
  for (let i = 0; i < keyA.length; i++) {
    if (keyA[i] !== keyB[i]) {
      return keyA[i] < keyB[i] ? -1 : 1;
    }
  }
  return 0;
}

/**
 * Sorts an array of entries in place.
 *
 * @param {unknown} entries The array, or anything else, which is left alone.
 */
function sortEntries(entries) {
  if (Array.isArray(entries)) {
    entries.sort(compareEntries);
  }
}

/**
 * Sorts the keys of an object of entry arrays grouped by file, and each array.
 *
 * @param {Record<string, unknown> | undefined} groups The grouped entries.
 * @returns The sorted groups.
 */
function sortGroups(groups) {
  if (!groups) {
    return groups;
  }
  return Object.fromEntries(
    Object.keys(groups)
      .sort()
      .map((file) => {
        sortEntries(groups[file]);
        return [file, groups[file]];
      }),
  );
}

/**
 * Numbers duplicate IDs and destructured parameter groups in document order.
 *
 * @param {unknown} node The JSON value to walk.
 * @param {Map<string, number>} duplicates How often each ID prefix was seen.
 * @param {Map<string, string>} groups New ID of each destructured parameter group.
 */
function renumber(node, duplicates, groups) {
  if (Array.isArray(node)) {
    node.forEach((child) => renumber(child, duplicates, groups));
    return;
  }
  if (!node || typeof node !== 'object') {
    return;
  }
  const record = /** @type {Record<string, unknown>} */ (node);
  if (typeof record.id === 'string' && ID_PATTERN.test(record.id)) {
    // Compodoc numbers duplicates per type and name, so the hash isn't part of the counter.
    const prefix = record.id.replace(/-[0-9a-f]{128}(?:-\d+)?$/, '');
    const count = duplicates.get(prefix) ?? 0;
    duplicates.set(prefix, count + 1);
    const base = record.id.replace(ID_PATTERN, '$1');
    // Delete before setting so the keys come last on every duplicate, wherever Compodoc put them.
    delete record.duplicateId;
    delete record.duplicateName;
    delete record.isDuplicate;
    record.id = count === 0 ? base : `${base}-${count}`;
    if (count > 0) {
      record.duplicateId = count;
      record.duplicateName = `${record.name}-${count}`;
      record.isDuplicate = true;
    }
  }
  for (const key of GROUP_ID_KEYS) {
    const id = record[key];
    if (typeof id === 'string' && UUID_PATTERN.test(id)) {
      if (!groups.has(id)) {
        groups.set(id, `00000000-0000-4000-8000-${groups.size.toString(16).padStart(12, '0')}`);
      }
      record[key] = groups.get(id);
    }
  }
  Object.values(record).forEach((child) => renumber(child, duplicates, groups));
}

const [file] = process.argv.slice(2);
if (!file) {
  throw new Error('Usage: compodoc-normalize <documentation.json>');
}

const documentation = JSON.parse(readFileSync(file, 'utf8'));
for (const value of Object.values(documentation)) {
  sortEntries(value);
}
const { miscellaneous, coverage } = documentation;
if (miscellaneous) {
  for (const [key, value] of Object.entries(miscellaneous)) {
    if (key.startsWith('grouped')) {
      miscellaneous[key] = sortGroups(value);
    } else {
      sortEntries(value);
    }
  }
}
sortEntries(coverage?.files);
renumber(documentation, new Map(), new Map());
writeFileSync(file, JSON.stringify(documentation, null, 2));
