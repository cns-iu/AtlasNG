import { LiveAnnouncer } from '@angular/cdk/a11y';
import { registerLocaleData } from '@angular/common';
import localeSv from '@angular/common/locales/sv';
import { LOCALE_ID, type Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { ComponentInput, render, screen } from '@testing-library/angular';
import { provideResultsIndicatorMessages } from './config';
import { ResultsIndicator } from './results-indicator';

describe('ResultsIndicator', () => {
  const defaultInputs = {
    value: 5,
    total: 120,
  };

  function setup(inputs: ComponentInput<ResultsIndicator> = {}, locale = 'en-US', providers: Provider[] = []) {
    return render(ResultsIndicator, {
      inputs: {
        ...defaultInputs,
        ...inputs,
      },
      providers: [{ provide: LOCALE_ID, useValue: locale }, ...providers],
    });
  }

  const visibleText = (text: string | RegExp) => screen.getByText(text);

  beforeAll(() => {
    registerLocaleData(localeSv);
  });

  it('should render default text as "[value] of [total]"', async () => {
    await setup();

    expect(visibleText('5 of 120')).toBeInTheDocument();
  });

  it('should render the design-system messages', async () => {
    await setup({}, 'en-US', [
      provideDesignSystemMessages({
        resultsIndicator: { summary: ({ value, total }, { number }) => `${number(value)} von ${number(total)}` },
      }),
    ]);

    expect(visibleText('5 von 120')).toBeInTheDocument();
  });

  it('should prefer the results indicator messages over the design-system messages', async () => {
    await setup({}, 'en-US', [
      provideDesignSystemMessages({
        resultsIndicator: { summary: ({ value, total }, { number }) => `${number(value)} von ${number(total)}` },
      }),
      provideResultsIndicatorMessages({
        summary: ({ value, total }, { number, plural }) =>
          `${number(value)} sur ${number(total)} ${plural(total, { one: 'résultat', other: 'résultats' })}`,
      }),
    ]);

    expect(visibleText('5 sur 120 résultats')).toBeInTheDocument();
  });

  it('should prefer the messages input over provided messages', async () => {
    await setup({ messages: { summary: ({ value }, { number }) => `${number(value)} shown` } }, 'en-US', [
      provideResultsIndicatorMessages({ summary: ({ value, total }) => `${value}/${total}` }),
    ]);

    expect(visibleText('5 shown')).toBeInTheDocument();
  });

  it('should prefer the deprecated separator over all messages', async () => {
    await setup({ separator: '/', messages: { summary: () => 'Ignored' } }, 'en-US', [
      provideResultsIndicatorMessages({ summary: () => 'Ignored' }),
    ]);

    expect(visibleText('5 / 120')).toBeInTheDocument();
  });

  it('should include the deprecated prefix, separator, and suffix', async () => {
    await setup({
      prefix: 'Showing',
      separator: 'out of',
      suffix: 'results',
    });

    expect(visibleText('Showing 5 out of 120 results')).toBeInTheDocument();
  });

  it('should format numbers using the active locale', async () => {
    await setup(
      {
        value: 1000,
        total: 1000000,
      },
      'sv-SE',
    );

    expect(visibleText(/^1\s000 of 1\s000\s000$/)).toBeInTheDocument();
  });

  it('should announce the text once it stops changing', async () => {
    const { fixture } = await setup();
    const announce = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce').mockResolvedValue();
    vi.useFakeTimers();
    try {
      fixture.componentRef.setInput('value', 6);
      fixture.detectChanges();
      vi.advanceTimersByTime(500);
      fixture.componentRef.setInput('value', 7);
      fixture.detectChanges();
      vi.advanceTimersByTime(1000);

      expect(visibleText('7 of 120')).toBeInTheDocument();
      expect(announce).toHaveBeenCalledTimes(1);
      expect(announce).toHaveBeenCalledWith('7 of 120', undefined, undefined);
    } finally {
      vi.useRealTimers();
    }
  });

  it('should not announce changes when announcements are disabled', async () => {
    const { fixture } = await setup({ disableAnnouncements: true });
    const announce = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce').mockResolvedValue();
    vi.useFakeTimers();
    try {
      fixture.componentRef.setInput('value', 6);
      fixture.detectChanges();
      vi.advanceTimersByTime(1000);

      expect(visibleText('6 of 120')).toBeInTheDocument();
      expect(announce).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });
});
