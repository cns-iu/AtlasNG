import { signal } from '@angular/core';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { provideNoticeMessages } from './config';
import { Notice, NoticeVariant } from './notice';

const VARIANTS: [NoticeVariant, string, string][] = [
  ['info', 'info', 'Info'],
  ['success', 'check_circle', 'Success'],
  ['warning', 'warning', 'Warning'],
  ['critical', 'dangerous', 'Critical'],
  ['unavailable', 'warning', 'Unavailable'],
];

describe('Notice', () => {
  it('renders the tagline and projected body content', async () => {
    await render('<ang-notice tagline="Notice">This page was recently updated.</ang-notice>', {
      imports: [Notice],
    });

    expect(screen.getByText('Notice')).toBeVisible();
    expect(screen.getByText('This page was recently updated.')).toBeVisible();
  });

  it('omits the tagline when none is provided', async () => {
    const tagline = signal<string | undefined>('Notice');
    const { fixture } = await render('<ang-notice [tagline]="tagline()">Body text</ang-notice>', {
      imports: [Notice],
      componentProperties: { tagline },
    });

    expect(screen.getByText('Notice')).toBeInTheDocument();

    tagline.set(undefined);
    fixture.detectChanges();

    expect(screen.queryByText('Notice')).not.toBeInTheDocument();
    expect(screen.getByText('Body text')).toBeVisible();
  });

  it('defaults to the info variant', async () => {
    const { fixture } = await render(Notice);

    expect(fixture.nativeElement).toHaveClass('ang-notice', 'ang-notice--variant-info');
  });

  it.each(VARIANTS)('applies the %s variant class, icon, and screen-reader label', async (variant, icon, label) => {
    const { fixture } = await render(Notice, { inputs: { variant } });

    expect(fixture.nativeElement).toHaveClass('ang-notice', `ang-notice--variant-${variant}`);
    expect(screen.getByRole('img', { hidden: true })).toHaveAttribute('data-mat-icon-name', icon);
    expect(screen.getByText(`${label}:`)).toHaveClass('cdk-visually-hidden');
  });

  it('exposes the notice with the note role', async () => {
    await render(Notice);

    expect(screen.getByRole('note')).toBeInTheDocument();
  });

  it('hides the decorative icon from assistive technology', async () => {
    await render(Notice);

    expect(screen.getByRole('img', { hidden: true })).toHaveAttribute('aria-hidden', 'true');
  });

  it('prefixes the tagline with the variant label', async () => {
    await render('<ang-notice variant="warning" tagline="Deprecated version">Body text</ang-notice>', {
      imports: [Notice],
    });

    expect(screen.getByText('Warning:')).toHaveClass('cdk-visually-hidden');
    expect(screen.getByText('Deprecated version')).toBeVisible();
    expect(screen.getByRole('note')).toHaveTextContent(/^Warning:\s*Deprecated version/);
  });

  it('localizes the separator after the variant label', async () => {
    await render('<ang-notice variant="warning" tagline="Version obsolète">Body text</ang-notice>', {
      imports: [Notice],
      providers: [provideNoticeMessages({ warningLabel: 'Avertissement', labelSeparator: ' : ' })],
    });

    expect(screen.getByRole('note')).toHaveTextContent(/^Avertissement : Version obsolète/);
  });

  it('does not announce itself or add to the document outline', async () => {
    await render('<ang-notice variant="critical" tagline="Notice">Body text</ang-notice>', {
      imports: [Notice],
    });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('keeps projected links reachable by keyboard', async () => {
    const user = userEvent.setup();
    await render('<ang-notice tagline="Notice">See the <a href="/changelog">changelog</a>.</ang-notice>', {
      imports: [Notice],
    });

    await user.tab();

    expect(screen.getByRole('link', { name: 'changelog' })).toHaveFocus();
  });

  it('is labelled by its tagline', async () => {
    await render('<ang-notice tagline="Maintenance">Body text</ang-notice>', { imports: [Notice] });

    expect(screen.getByRole('note', { name: 'Maintenance' })).toBeInTheDocument();
  });

  it('has no label without a tagline', async () => {
    await render('<ang-notice>Body text</ang-notice>', { imports: [Notice] });

    expect(screen.getByRole('note')).not.toHaveAttribute('aria-labelledby');
  });

  it('uses the design-system messages', async () => {
    await render(Notice, {
      inputs: { variant: 'warning' },
      providers: [provideDesignSystemMessages({ notice: { warningLabel: 'Warnung' } })],
    });

    expect(screen.getByText('Warnung:')).toHaveClass('cdk-visually-hidden');
  });

  it('prefers the notice messages over the design-system messages', async () => {
    await render(Notice, {
      inputs: { variant: 'critical' },
      providers: [
        provideDesignSystemMessages({ notice: { criticalLabel: 'Kritisch' } }),
        provideNoticeMessages({ criticalLabel: 'Critique' }),
      ],
    });

    expect(screen.getByText('Critique:')).toBeInTheDocument();
  });

  it('prefers the messages input over provided messages', async () => {
    await render(Notice, {
      inputs: { messages: { infoLabel: 'Information' } },
      providers: [provideNoticeMessages({ infoLabel: 'Hinweis' })],
    });

    expect(screen.getByText('Information:')).toBeInTheDocument();
  });
});
