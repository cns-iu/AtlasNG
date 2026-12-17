import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldAppearance, MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { moduleMetadata } from '@storybook/angular';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import preview from '@atlasng/design-system/storybook/preview';

interface CustomizationControls {
  disabled: boolean;
  showPrefixIcon: boolean;
  showClearButton: boolean;
  showSupportingText: boolean;
  showPlaceholder: boolean;
  supportingText: string;
  appearance: MatFormFieldAppearance;
}

const meta = preview.type<{ args: CustomizationControls }>().meta({
  title: 'Material/Form Field/Input',
  decorators: [
    moduleMetadata({
      imports: [
        MatFormFieldModule,
        MatInputModule,
        ReactiveFormsModule,
        MatIconModule,
        MatButtonModule,
        MatAutocompleteModule,
      ],
    }),
  ],
  args: {
    disabled: false,
    showPrefixIcon: false,
    showClearButton: false,
    showSupportingText: false,
    showPlaceholder: true,
    supportingText: 'Supporting text',
    appearance: 'fill',
  },
  argTypes: {
    appearance: {
      control: 'select',
      options: ['fill', 'outline'],
    },
  },
});

export const Input = meta.story({
  render: (args) => ({
    props: {
      ...args,
      formControl: new FormControl({ value: '', disabled: args.disabled }),
    },
    template: `
      <mat-form-field [appearance]="appearance" subscriptSizing="dynamic">
        <mat-label>Input</mat-label>
        @if (showPrefixIcon) {
          <mat-icon matPrefix>search</mat-icon>
        }
        <input matInput [formControl]="formControl" [disabled]="disabled" [placeholder]="showPlaceholder ? 'Placeholder' : null">
        @if (formControl.value && showClearButton) {
          <button matIconButton matSuffix aria-label="Clear input" (click)="formControl.setValue('')">
            <mat-icon>cancel</mat-icon>
          </button>
        }
        @if (showSupportingText) {
          <mat-hint>${args.supportingText}</mat-hint>
        }
      </mat-form-field>
    `,
    styles: [`mat-form-field { width: 13.125rem; }`],
  }),
});

function doSearch(formControl: FormControl, values: string[]): string[] {
  const searchTerm = formControl.value.toLowerCase();
  return values.filter((option) => option.toLowerCase().includes(searchTerm));
}

export const Autocomplete = meta.story({
  render: (args) => ({
    props: {
      ...args,
      formControl: new FormControl({ value: '', disabled: args.disabled }),
      autocompleteOptions: ['Heart', 'Lungs', 'Kidney', 'Liver', 'Spleen', 'Pancreas'],
      doSearch: doSearch,
    },
    template: `
      <mat-form-field [appearance]="appearance" subscriptSizing="dynamic">
        <mat-label>Search organs</mat-label>
        @if (showPrefixIcon) {
          <mat-icon matPrefix>search</mat-icon>
        }
        <input type="text"
          matInput
          [formControl]="formControl"
          [matAutocomplete]="auto"
          [placeholder]="showPlaceholder ? 'Placeholder' : null"
        >
        <mat-autocomplete #auto="matAutocomplete">
          @for (option of doSearch(formControl, autocompleteOptions); track option) {
            <mat-option [value]="option">{{option}}</mat-option>
          }
        </mat-autocomplete>
        @if (formControl.value && showClearButton) {
          <button matIconButton matSuffix aria-label="Clear input" (click)="formControl.setValue('')">
            <mat-icon>cancel</mat-icon>
          </button>
        }
        @if (showSupportingText) {
          <mat-hint>${args.supportingText}</mat-hint>
        }
      </mat-form-field>
    `,
    styles: [`mat-form-field { width: 13.125rem; }`],
  }),
});

export const RequiredInputWithValidation = meta.story({
  render: (args) => ({
    props: {
      ...args,
      emailFormControl: new FormControl({ value: '', disabled: args.disabled }, [
        Validators.email,
        Validators.required,
      ]),
    },
    template: `
      <mat-form-field [appearance]="appearance" subscriptSizing="dynamic">
        <mat-label>Input</mat-label>
        @if (showPrefixIcon) {
          <mat-icon matPrefix>search</mat-icon>
        }
        <input type="email" matInput [formControl]="emailFormControl" [placeholder]="showPlaceholder ? 'Enter email' : null">
        @if (emailFormControl.hasError('email') && !emailFormControl.hasError('required')) {
          <mat-error>Please enter a valid email address</mat-error>
        }
        @if (emailFormControl.hasError('required')) {
          <mat-error>Email is <strong>required</strong></mat-error>
        }
        @if (emailFormControl.hasError('email')  && !emailFormControl.hasError('required')) {
          <mat-icon matSuffix>error</mat-icon>
        } @else if (emailFormControl.value && showClearButton) {
          <button matIconButton matSuffix aria-label="Clear input" (click)="emailFormControl.setValue('')">
            <mat-icon>cancel</mat-icon>
          </button>
        }
        @if (showSupportingText) {
          <mat-hint>${args.supportingText}</mat-hint>
        }
      </mat-form-field>
    `,
    styles: [`mat-form-field { width: 13.125rem; }`],
  }),
});
