import {
  type CreateNodesContext,
  type CreateNodesResult,
  type CreateNodes,
  createNodesFromFiles,
  offsetFromRoot,
  type TargetConfiguration,
} from '@nx/devkit';
import { existsSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Options accepted by the compodoc inference plugin in `nx.json`. */
export interface CompodocPluginOptions {
  /** Name of the inferred target that builds the static Compodoc site. Defaults to `build-compodoc`. */
  buildCompodocTargetName?: string;
  /** Name of the inferred target that serves Compodoc in watch mode. Defaults to `compodoc`. */
  compodocTargetName?: string;
  /**
   * Name of the inferred target that builds the Compodoc JSON that Storybook reads. Only inferred for projects with a
   * `.storybook` directory. Defaults to `build-storybook-compodoc`.
   */
  buildStorybookCompodocTargetName?: string;
}

/** Glob that identifies Angular libraries built with ng-packagr. */
const NG_PACKAGE_GLOB = '**/ng-package.json';

/** TypeScript configuration that Compodoc reads, relative to the project root. */
const TSCONFIG_FILE = 'tsconfig.lib.json';

/** Storybook configuration directory, relative to the project root. */
const STORYBOOK_DIR = '.storybook';

/** Files that mark a directory as an Nx project rather than an ng-packagr secondary entry point. */
const PROJECT_FILES = ['project.json', 'package.json'];

/**
 * Creates the Compodoc command shared by the build and serve targets, which writes to `dist/compodoc/{projectName}` in
 * the workspace root. The command runs in the project root, so the output directory is relative to it: Nx only
 * interpolates `{workspaceRoot}` at the start of an option, and a relative path works in every shell.
 *
 * @param projectRoot The project root, relative to the workspace root.
 * @returns The command.
 */
function compodocCommand(projectRoot: string): string {
  return `npx compodoc -p tsconfig.lib.json -d ${offsetFromRoot(projectRoot)}dist/compodoc/{projectName} -n {projectName}`;
}

/** Script that sorts and renumbers a Compodoc `documentation.json`, so it is the same on every run. */
const NORMALIZE_SCRIPT = fileURLToPath(new URL('./compodoc-normalize.js', import.meta.url));

/**
 * Creates the commands that write the JSON documentation Storybook reads to `{projectRoot}/.storybook/compodoc`, then
 * normalize it. Private, protected and internal members are left out. The script path is relative to the project
 * root, where the commands run, so the target configuration is the same on every machine.
 *
 * @param projectRoot The project root, relative to the workspace root.
 * @param workspaceRoot Absolute path of the workspace root.
 * @returns The commands, in the order they run.
 */
function storybookCompodocCommands(projectRoot: string, workspaceRoot: string): string[] {
  const script = `${offsetFromRoot(projectRoot)}${relative(workspaceRoot, NORMALIZE_SCRIPT).split(sep).join('/')}`;
  return [
    'npx compodoc -p tsconfig.lib.json -d .storybook/compodoc -n {projectName} -e json ' +
      '--disablePrivate --disableProtected --disableInternal',
    `node ${script} .storybook/compodoc/documentation.json`,
  ];
}

/**
 * Infers Compodoc targets for every Angular library that has an `ng-package.json`, a `tsconfig.lib.json` and a
 * `project.json` or `package.json` next to it. Libraries that also have a `.storybook` directory get a target that
 * builds the Compodoc JSON for Storybook.
 */
export const createNodesV2: CreateNodes<CompodocPluginOptions> = [
  NG_PACKAGE_GLOB,
  (configFiles, options, context) =>
    createNodesFromFiles((file, opts, ctx) => createNodesInternal(file, opts, ctx), configFiles, options, context),
];

/** Alias of {@link createNodesV2} under the name Nx 23 prefers. */
export const createNodes = createNodesV2;

/**
 * Builds the inferred project configuration for a single `ng-package.json`.
 *
 * @param configFile Path of the `ng-package.json`, relative to the workspace root.
 * @param options Plugin options from `nx.json`.
 * @param context The Nx create-nodes context.
 * @returns The inferred targets keyed by project root, or an empty result when the file is not a project root.
 */
function createNodesInternal(
  configFile: string,
  options: CompodocPluginOptions | undefined,
  context: CreateNodesContext,
): CreateNodesResult {
  const projectRoot = dirname(configFile);
  const absoluteRoot = join(context.workspaceRoot, projectRoot);
  const isProjectRoot = PROJECT_FILES.some((file) => existsSync(join(absoluteRoot, file)));
  if (!isProjectRoot || !existsSync(join(absoluteRoot, TSCONFIG_FILE))) {
    return {};
  }

  const { buildCompodocTargetName, compodocTargetName, buildStorybookCompodocTargetName } = normalizeOptions(options);
  const targets: Record<string, TargetConfiguration> = {
    [buildCompodocTargetName]: buildCompodocTarget(projectRoot),
    [compodocTargetName]: compodocTarget(projectRoot),
  };
  if (existsSync(join(absoluteRoot, STORYBOOK_DIR))) {
    targets[buildStorybookCompodocTargetName] = buildStorybookCompodocTarget(projectRoot, context.workspaceRoot);
  }

  return { projects: { [projectRoot]: { targets } } };
}

/**
 * Fills in default target names.
 *
 * @param options The options from `nx.json`, if any.
 * @returns Options with every target name set.
 */
function normalizeOptions(options: CompodocPluginOptions | undefined): Required<CompodocPluginOptions> {
  return {
    buildCompodocTargetName: options?.buildCompodocTargetName ?? 'build-compodoc',
    compodocTargetName: options?.compodocTargetName ?? 'compodoc',
    buildStorybookCompodocTargetName: options?.buildStorybookCompodocTargetName ?? 'build-storybook-compodoc',
  };
}

/**
 * Creates the cached target that builds the static documentation site.
 *
 * @param projectRoot The project root, relative to the workspace root.
 * @returns The target configuration.
 */
function buildCompodocTarget(projectRoot: string): TargetConfiguration {
  return {
    executor: 'nx:run-commands',
    cache: true,
    inputs: ['default', { externalDependencies: ['@compodoc/compodoc'] }],
    outputs: ['{workspaceRoot}/dist/compodoc/{projectName}'],
    options: {
      commands: [compodocCommand(projectRoot)],
      cwd: '{projectRoot}',
    },
    metadata: { technologies: ['compodoc'], description: 'Builds the Compodoc API documentation' },
  };
}

/**
 * Creates the continuous target that serves the documentation and rebuilds it on change.
 *
 * @param projectRoot The project root, relative to the workspace root.
 * @returns The target configuration.
 */
function compodocTarget(projectRoot: string): TargetConfiguration {
  return {
    executor: 'nx:run-commands',
    continuous: true,
    options: {
      commands: [`${compodocCommand(projectRoot)} --serve --watch`],
      cwd: '{projectRoot}',
    },
    metadata: {
      technologies: ['compodoc'],
      description: 'Serves the Compodoc API documentation and rebuilds it on change',
    },
  };
}

/**
 * Creates the cached target that builds the Compodoc JSON used by Storybook's docs pages.
 *
 * @param projectRoot The project root, relative to the workspace root.
 * @param workspaceRoot Absolute path of the workspace root.
 * @returns The target configuration.
 */
function buildStorybookCompodocTarget(projectRoot: string, workspaceRoot: string): TargetConfiguration {
  return {
    executor: 'nx:run-commands',
    cache: true,
    inputs: ['production', { externalDependencies: ['@compodoc/compodoc'] }],
    outputs: ['{projectRoot}/.storybook/compodoc/documentation.json'],
    options: {
      commands: storybookCompodocCommands(projectRoot, workspaceRoot),
      cwd: '{projectRoot}',
      parallel: false,
    },
    metadata: { technologies: ['compodoc'], description: 'Builds the Compodoc JSON that Storybook reads' },
  };
}
