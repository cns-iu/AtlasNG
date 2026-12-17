import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { setCompodocJson } from '@storybook/addon-docs/angular';
import addonThemes, { withThemeByClassName } from '@storybook/addon-themes';
import type { ArgTypesEnhancer, SBScalarType } from 'storybook/internal/types';

/** Theme names shown in the toolbar theme picker, mapped to the class each one sets on `<html>`. */
const THEMES: Record<string, string> = {
  'CNS Light': 'cns-light-theme',
  'CNS Dark': 'cns-dark-theme',
  'HRA Light': 'hra-light-theme',
  'HRA Dark': 'hra-dark-theme',
  'Multiscale Human Light': 'mhu-light-theme',
  'Multiscale Human Dark': 'mhu-dark-theme',
  'WPP Light': 'wpp-light-theme',
  'WPP Dark': 'wpp-dark-theme',
};

/** Theme applied when neither the toolbar nor the story selects one. */
const DEFAULT_THEME = 'HRA Light';

/**
 * Toolbar background options: the Material 3 surface roles of the selected theme.
 * Each value reads the role's CSS variable, so the background follows the theme's brand and light or dark mode.
 */
const SURFACE_BACKGROUNDS = {
  surface: { name: 'Surface', value: 'var(--mat-sys-surface)' },
  'surface-dim': { name: 'Surface Dim', value: 'var(--mat-sys-surface-dim)' },
  'surface-bright': { name: 'Surface Bright', value: 'var(--mat-sys-surface-bright)' },
  'surface-container-lowest': { name: 'Surface Container Lowest', value: 'var(--mat-sys-surface-container-lowest)' },
  'surface-container-low': { name: 'Surface Container Low', value: 'var(--mat-sys-surface-container-low)' },
  'surface-container': { name: 'Surface Container', value: 'var(--mat-sys-surface-container)' },
  'surface-container-high': { name: 'Surface Container High', value: 'var(--mat-sys-surface-container-high)' },
  'surface-container-highest': { name: 'Surface Container Highest', value: 'var(--mat-sys-surface-container-highest)' },
};

/** Options used to configure the shared Storybook preview. */
export interface StorybookPreviewOptions {
  /** Compodoc JSON generated for the consuming project. */
  docJson?: unknown;
}

/** Matches a Compodoc type of one primitive joined with `null` or `undefined`, such as `string | null`. */
const NULLABLE_PRIMITIVE_TYPE = /^(string|number|boolean)(?:\s*\|\s*(?:null|undefined))+$/;

/**
 * Types nullable primitive inputs, such as the `string | null` ARIA inputs, as their primitive, so they get a text,
 * number, or boolean control. Storybook can't parse these Compodoc types and falls back to a JSON control.
 *
 * @param context - The story context, with the argTypes extracted from Compodoc.
 * @returns The argTypes, with nullable primitives typed as their primitive.
 */
const typeNullablePrimitives: ArgTypesEnhancer = ({ argTypes }) =>
  Object.fromEntries(
    Object.entries(argTypes).map(([name, argType]) => {
      const summary = argType.type?.name === 'other' ? argType.table?.type?.summary : undefined;
      const primitive = NULLABLE_PRIMITIVE_TYPE.exec(summary ?? '')?.[1] as SBScalarType['name'] | undefined;
      return [name, primitive ? { ...argType, type: { name: primitive } } : argType];
    }),
  );

/**
 * Addons whose preview annotations each Storybook loads. A CSF Next preview only applies the annotations of addons
 * listed here, not those of the addons in `main.ts`.
 */
const PREVIEW_ADDONS = [addonA11y(), addonDocs(), addonThemes()];

/**
 * Creates the standard preview annotations, to spread into `definePreview` in each `preview.ts`, and registers
 * project-specific Compodoc data.
 *
 * @param options - Generated Compodoc JSON for the project.
 * @returns The shared preview annotations, including the addons to load.
 */
export function createStorybookPreview({ docJson }: StorybookPreviewOptions) {
  if (docJson) {
    setCompodocJson(docJson);
  }

  return {
    addons: PREVIEW_ADDONS,
    argTypesEnhancers: [typeNullablePrimitives],
    // NOTE: Do not define `tags` here! They must be defined inline in `preview.ts`
    decorators: [withThemeByClassName({ themes: THEMES, defaultTheme: DEFAULT_THEME })],
    parameters: {
      backgrounds: { options: SURFACE_BACKGROUNDS },
      // Storybook 11 shows the Code panel by default; keep it hidden.
      docs: { codePanel: false },
    },
    initialGlobals: {
      backgrounds: { value: 'surface' },
    },
  };
}
