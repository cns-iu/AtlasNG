import { booleanAttribute, Component, computed, ElementRef, input, model, output, viewChild } from '@angular/core';
import { MatAutocomplete, MatAutocompleteTrigger, MatOption } from '@angular/material/autocomplete';
import { MatIconButton } from '@angular/material/button';
import { MatFormField, MatLabel, MatPrefix, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { EventScope, provideEventScope, TrackChange, TrackClick } from '@atlasng/analytics';
import { injectSearch, type SearchFieldSpec, type SearchSuggestion } from '@atlasng/cdk/search';
import { SearchHighlight } from '@atlasng/design-system/search-highlight';
import { injectMessages } from '@atlasng/core';
import { SEARCH_FIELD_MESSAGES, type SearchFieldMessages } from './config';

/**
 * Search input with a search icon, a clear button, and autocomplete suggestions whose matched text is highlighted.
 *
 * Suggestions come from `suggestions` when it is set, for example from a remote service, and otherwise from the
 * values of `suggestionField` in `items`, searched with the injected `SearchEngine`. Provide
 * `provideSearch({}, withCustomEngine(...))` in a parent or in the component providers to swap the engine.
 *
 * Escape clears the term and closes the suggestions; while it clears a term, it doesn't reach parent handlers, such as a
 * dialog's. The arrow keys and Enter select suggestions. Without `items` or `suggestions`, the field is a plain search
 * input with no suggestion popup.
 *
 * Localize the default label and the clear button with `provideSearchFieldMessages`, `provideDesignSystemMessages`,
 * or the `messages` input.
 */
@Component({
  selector: 'ang-search-field',
  imports: [
    EventScope,
    MatAutocomplete,
    MatAutocompleteTrigger,
    MatFormField,
    MatIcon,
    MatIconButton,
    MatInput,
    MatLabel,
    MatOption,
    MatPrefix,
    MatSuffix,
    SearchHighlight,
    TrackChange,
    TrackClick,
  ],
  templateUrl: './search-field.html',
  styleUrl: './search-field.scss',
  providers: [provideEventScope('search-field')],
  host: {
    class: 'ang-search-field',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
  },
})
export class SearchField<T = string> {
  /** Items whose `suggestionField` values are suggested. Ignored when `suggestions` is set. */
  readonly items = input<readonly T[]>();

  /** Field of `items` to suggest. Defaults to the items themselves when they are strings or numbers. */
  readonly suggestionField = input<SearchFieldSpec<T>>();

  /**
   * Suggestions to show as they are, for example from a remote service. Takes precedence over `items`. Suggestions
   * with ranges, such as those returned by `SearchIndex.suggest`, are highlighted; plain strings are not.
   */
  readonly suggestions = input<readonly (string | SearchSuggestion)[]>();

  /**
   * Label describing what is searched, such as "Search organs". Takes precedence over the `label` message, which
   * defaults to "Search".
   */
  readonly label = input<string>();

  /** Text of this search field. Takes precedence over provided messages. */
  readonly messages = input<Partial<SearchFieldMessages>>({});

  /** Space-separated ids of elements labelling the search input. Replaces `label` as the accessible name. */
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' });

  /** Space-separated ids of elements describing the search input. */
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });

  /** Placeholder of the search input. */
  readonly placeholder = input<string>();

  /** Disables the search field. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Milliseconds to wait after typing stops before suggesting from `items`. Defaults to the configured search
   * `debounce`.
   */
  readonly debounce = input<number>();

  /** Search term. */
  readonly value = model('');

  /** Emits the suggestion the user selected. */
  readonly suggestionSelected = output<string>();

  /** Emits when the user clears the term with the clear button or Escape. */
  readonly cleared = output<void>();

  /** Resolved text, with the `label` input taking precedence over the `label` message. */
  protected readonly resolvedMessages = injectMessages(SEARCH_FIELD_MESSAGES, {
    overrides: () => ({ ...this.messages(), label: this.label() ?? this.messages().label }),
  });

  /** Whether suggestions can be shown: `items` or `suggestions` is set. */
  protected readonly hasSuggestionSource = computed(
    () => this.items() !== undefined || this.suggestions() !== undefined,
  );

  /** Search input element. */
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  /** Autocomplete trigger of the search input. */
  private readonly trigger = viewChild.required(MatAutocompleteTrigger);

  /** Search over the items. */
  readonly #search = injectSearch<T>({
    items: computed(() => (this.suggestions() ? [] : (this.items() ?? []))),
    term: this.value,
    suggestionField: this.suggestionField,
    debounce: this.debounce,
  });

  /** Suggestions computed from the items; empty if an asynchronous engine fails. */
  readonly #itemSuggestions = computed(() => {
    const { suggestions } = this.#search;
    return suggestions.hasValue() ? suggestions.value() : [];
  });

  /** Displayed suggestions with the ranges to highlight. */
  protected readonly options = computed(
    (): readonly SearchSuggestion[] =>
      this.suggestions()?.map((suggestion) =>
        typeof suggestion === 'string' ? { value: suggestion, ranges: [] } : suggestion,
      ) ?? this.#itemSuggestions(),
  );

  /**
   * Updates the term from the input.
   *
   * @param event Input event of the search input.
   */
  protected updateValue(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }

  /**
   * Applies a selected suggestion.
   *
   * @param suggestion Selected suggestion.
   */
  protected select(suggestion: string): void {
    this.value.set(suggestion);
    this.suggestionSelected.emit(suggestion);
  }

  /** Moves focus to the search input, for example after an action outside the field removes the focused element. */
  focus(): void {
    this.input().nativeElement.focus();
  }

  /** Clears the term from the clear button and moves focus back to the input. */
  protected clear(): void {
    this.#clear();
    this.focus();
  }

  /**
   * Clears the term, if any, and closes the suggestions. Escape that clears a term stops here, so it doesn't also
   * close a surrounding dialog or panel.
   *
   * @param event Escape keydown event of the search input.
   */
  protected handleEscape(event: Event): void {
    if (this.value()) {
      event.stopPropagation();
      this.#clear();
    }
    this.trigger().closePanel();
  }

  /** Clears the term and notifies listeners. */
  #clear(): void {
    this.value.set('');
    this.cleared.emit();
  }
}
