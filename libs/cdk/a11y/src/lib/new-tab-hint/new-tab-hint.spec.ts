import { signal } from '@angular/core';
import { AnyLink, LinkHandler, provideLinkHandler, withCustomHandler, type LinkAttributes } from '@atlasng/common';
import { provideCdkMessages } from '@atlasng/cdk/i18n';
import { render, screen } from '@testing-library/angular';
import { provideNewTabHintMessages } from './config';
import { NewTabHint } from './new-tab-hint';

class TargetOverrideHandler implements Partial<LinkHandler> {
  readonly currentUrl = () => signal('');
  readonly prepareLink = (_command: unknown, _element?: Element, attributes?: LinkAttributes) => ({
    href: '/resolved',
    attributes: { ...attributes, target: '_blank' },
  });
  readonly navigateTo = () => false;
  readonly isActive = () => signal(false);
}

describe('NewTabHint', () => {
  it('describes a link that opens in a new tab', async () => {
    await render('<a angNewTabHint href="/docs" target="_blank">Docs</a>', { imports: [NewTabHint] });

    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAccessibleDescription('Opens in a new tab');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('keeps the hint out of the reading order', async () => {
    await render('<a angNewTabHint href="/docs" target="_blank">Docs</a>', { imports: [NewTabHint] });

    expect(screen.queryByText('Opens in a new tab')).not.toBeVisible();
  });

  it('describes links named with aria-label', async () => {
    await render('<a angNewTabHint href="/docs" target="_blank" aria-label="Documentation">Docs</a>', {
      imports: [NewTabHint],
    });

    expect(screen.getByRole('link', { name: 'Documentation' })).toHaveAccessibleDescription('Opens in a new tab');
  });

  it('announces the consumer descriptions before the hint', async () => {
    await render(
      `<span id="extra">PDF</span>
       <a angNewTabHint href="/docs" target="_blank" aria-describedby="extra">Docs</a>`,
      { imports: [NewTabHint] },
    );

    expect(screen.getByRole('link')).toHaveAccessibleDescription('PDF Opens in a new tab');
  });

  it.each([undefined, '_self', '_parent', '_top'])('adds no hint for target %s', async (target) => {
    await render('<a angNewTabHint href="/docs" [target]="target">Docs</a>', {
      imports: [NewTabHint],
      componentProperties: { target },
    });

    expect(screen.getByRole('link')).not.toHaveAttribute('aria-describedby');
  });

  it('follows target changes', async () => {
    const { rerender } = await render('<a angNewTabHint href="/docs" [target]="target">Docs</a>', {
      imports: [NewTabHint],
      componentProperties: { target: '_self' },
    });
    await rerender({ componentProperties: { target: '_blank' }, partialUpdate: true });

    expect(screen.getByRole('link')).toHaveAccessibleDescription('Opens in a new tab');
  });

  it('reads the target resolved by angAnyLink', async () => {
    await render('<a angNewTabHint angAnyLink="/docs">Docs</a>', {
      imports: [NewTabHint, AnyLink],
      providers: [provideLinkHandler(withCustomHandler(() => new TargetOverrideHandler() as LinkHandler))],
    });

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAccessibleDescription('Opens in a new tab');
  });

  it('uses the angAnyLink target input', async () => {
    await render('<a angNewTabHint angAnyLink="https://example.com" target="_blank">Example</a>', {
      imports: [NewTabHint, AnyLink],
    });

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAccessibleDescription('Opens in a new tab');
  });

  it('localizes the hint through providers', async () => {
    await render('<a angNewTabHint href="/docs" target="_blank">Docs</a>', {
      imports: [NewTabHint],
      providers: [provideCdkMessages({ newTabHint: { hint: 'Öffnet in einem neuen Tab' } })],
    });

    expect(screen.getByRole('link')).toHaveAccessibleDescription('Öffnet in einem neuen Tab');
  });

  it('prefers the message input over providers', async () => {
    await render('<a angNewTabHint href="/docs" target="_blank" angNewTabHintMessage="Nouvel onglet">Docs</a>', {
      imports: [NewTabHint],
      providers: [provideNewTabHintMessages({ hint: 'Ouvre un nouvel onglet' })],
    });

    expect(screen.getByRole('link')).toHaveAccessibleDescription('Nouvel onglet');
  });
});
