import { definePreview } from '@storybook/angular';
import { createStorybookPreview } from '../src/index';

/** Shared preview, so the composition starts with the same toolbar globals as each library, such as the Surface background. */
export default definePreview(createStorybookPreview({}));
