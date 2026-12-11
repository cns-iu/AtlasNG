#!/usr/bin/env node
// @ts-check
/**
 * Runs the Compodoc CLI so that its output is the same on every run, which lets targets that read it hit the cache.
 * Compodoc 2 collects source files with an async glob that returns them in file system order, which changes the
 * numbering of duplicate names, and tags destructured parameters with random UUIDs. This script sorts the file list
 * and numbers the parameter groups in visiting order. Arguments are passed through to Compodoc.
 */
import { createRequire } from 'node:module';
import { join } from 'node:path';

/** Resolves modules from the directory the command runs in, so the workspace's Compodoc is used. */
const requireFromCwd = createRequire(join(process.cwd(), 'noop.js'));

/** Path of the Compodoc CLI entry point. */
const compodocCli = requireFromCwd.resolve('@compodoc/compodoc/bin/index-cli.js');

/** Resolves modules the way Compodoc does. */
const requireFromCompodoc = createRequire(compodocCli);

/** The tinyglobby module instance that Compodoc loads. */
const tinyglobby = requireFromCompodoc('tinyglobby');

const { glob, globSync } = tinyglobby;
/** @param {Parameters<typeof glob>} args */
tinyglobby.glob = async (...args) => (await glob(...args)).sort();
/** @param {Parameters<typeof globSync>} args */
tinyglobby.globSync = (...args) => globSync(...args).sort();

// uuid is an ES module, whose exports can't be reassigned, so Compodoc gets a copy from the require cache instead.
const uuidPath = requireFromCompodoc.resolve('uuid');
let parameterGroups = 0;
requireFromCompodoc.cache[uuidPath] = /** @type {NodeJS.Module} */ ({
  id: uuidPath,
  filename: uuidPath,
  loaded: true,
  exports: {
    ...requireFromCompodoc('uuid'),
    v4: () => `00000000-0000-4000-8000-${(parameterGroups++).toString(16).padStart(12, '0')}`,
  },
});

requireFromCwd(compodocCli);
