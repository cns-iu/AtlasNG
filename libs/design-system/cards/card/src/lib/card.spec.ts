import { MatButton } from '@angular/material/button';
import { Analytics } from '@atlasng/analytics';
import { CoreEvents } from '@atlasng/analytics/events';
import { provideAngIcons } from '@atlasng/design-system/icons';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { Card, CardAction } from './card';

describe('Card', () => {
  it('renders the tagline and projected content', async () => {
    await render(`<ang-card variant="elevated" tagline="Title">Description</ang-card>`, { imports: [Card] });

    expect(screen.getByText('Title')).toBeVisible();
    expect(screen.getByText('Description')).toBeVisible();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('shows the eyebrow for outlined cards', async () => {
    await render(Card, { inputs: { variant: 'outlined', eyebrow: 'Digital object', tagline: 'Title' } });

    expect(screen.getByText('Digital object')).toHaveClass('ang-overline');
  });

  it.each(['elevated', 'flat', 'outlined-with-icons'] as const)('hides the eyebrow for %s cards', async (variant) => {
    await render(Card, { inputs: { variant, eyebrow: 'Digital object', tagline: 'Title' } });

    expect(screen.queryByText('Digital object')).not.toBeInTheDocument();
  });

  it('shows the subtagline for elevated cards only', async () => {
    const { rerender } = await render(Card, {
      inputs: { variant: 'elevated', subtagline: 'Small label', tagline: 'Title' },
    });
    expect(screen.getByText('Small label')).toHaveClass('ang-overline');

    await rerender({ inputs: { variant: 'outlined' }, partialUpdate: true });
    expect(screen.queryByText('Small label')).not.toBeInTheDocument();
  });

  it('shows the image as decoration for all variants but outlined-with-icons', async () => {
    const { rerender } = await render(Card, {
      inputs: { variant: 'outlined', image: '/image.png', tagline: 'Title' },
    });
    expect(screen.getByRole('presentation')).toHaveAttribute('src', '/image.png');
    expect(screen.getByRole('separator')).toBeInTheDocument();

    await rerender({ inputs: { variant: 'elevated' }, partialUpdate: true });
    expect(screen.getByRole('presentation')).toBeInTheDocument();
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();

    await rerender({ inputs: { variant: 'outlined-with-icons' }, partialUpdate: true });
    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
  });

  it('omits the divider of outlined cards without an image', async () => {
    await render(Card, { inputs: { variant: 'outlined', tagline: 'Title' } });

    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
  });

  it('shows decorative icons for outlined-with-icons cards only', async () => {
    const { rerender } = await render(Card, {
      inputs: { variant: 'outlined-with-icons', icons: 'ang:data', tagline: 'Title' },
      providers: [provideAngIcons({ literals: { data: '<svg xmlns="http://www.w3.org/2000/svg"></svg>' } })],
    });
    const icon = screen.getByRole('img', { hidden: true });
    expect(icon).toHaveAttribute('data-mat-icon-name', 'data');
    expect(icon).toHaveAttribute('aria-hidden', 'true');

    await rerender({ inputs: { variant: 'flat' }, partialUpdate: true });
    expect(screen.queryByRole('img', { hidden: true })).not.toBeInTheDocument();
  });

  it('sets the variant class', async () => {
    const { fixture } = await render(Card, { inputs: { variant: 'outlined-with-icons', tagline: 'Title' } });

    expect(fixture.nativeElement).toHaveClass('ang-card', 'ang-card--outlined-with-icons');
    expect(fixture.nativeElement).not.toHaveClass('ang-card--linked');
  });

  it('places actions at the start or end of the action row in keyboard order', async () => {
    const user = userEvent.setup();
    await render(
      `<ang-card variant="elevated" tagline="Title">
        <button matButton angCardAction alignment="end">End</button>
        Description
        <ang-card-action>
          <button matButton>Start</button>
        </ang-card-action>
      </ang-card>`,
      { imports: [Card, CardAction, MatButton] },
    );

    const start = screen.getByRole('button', { name: 'Start' });
    const end = screen.getByRole('button', { name: 'End' });
    expect(within(screen.getByText('Description')).queryByRole('button')).not.toBeInTheDocument();
    expect(end).toHaveClass('ang-card--action');

    await user.tab();
    expect(start).toHaveFocus();
    await user.tab();
    expect(end).toHaveFocus();
  });

  describe('with a link', () => {
    it('wraps the whole card in a link named by the tagline and described by the content', async () => {
      const { fixture } = await render(
        `<ang-card variant="outlined" eyebrow="Eyebrow" image="/image.png" tagline="Title" link="https://example.com/apps">
          Description
        </ang-card>`,
        { imports: [Card] },
      );

      const link = screen.getByRole('link', { name: 'Title' });
      expect(link).toHaveAttribute('href', 'https://example.com/apps');
      expect(link).toHaveAccessibleDescription('Description');
      expect(link).toContainElement(screen.getByRole('presentation'));
      expect(link).toContainElement(screen.getByText('Eyebrow'));
      expect(fixture.nativeElement.firstElementChild).toHaveClass('ang-card--linked');
    });

    it('does not show actions', async () => {
      await render(
        `<ang-card variant="elevated" tagline="Title" link="/apps">
          <button matButton angCardAction>Action</button>
        </ang-card>`,
        { imports: [Card, CardAction, MatButton] },
      );

      expect(screen.getByRole('link', { name: 'Title' })).toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('opens external links in a new tab and describes them as doing so', async () => {
      await render(
        `<ang-card variant="flat" tagline="Title" link="https://example.com/apps" external>Description</ang-card>`,
        { imports: [Card] },
      );

      const link = screen.getByRole('link', { name: 'Title' });
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAccessibleDescription('Description Opens in a new tab');
    });

    it('opens internal links in the same tab', async () => {
      await render(Card, { inputs: { variant: 'flat', tagline: 'Title', link: '/apps' } });

      expect(screen.getByRole('link', { name: 'Title' })).not.toHaveAttribute('target');
    });

    it('is reachable with the keyboard', async () => {
      const user = userEvent.setup();
      await render(Card, { inputs: { variant: 'flat', tagline: 'Title', link: '/apps' } });

      await user.tab();

      expect(screen.getByRole('link', { name: 'Title' })).toHaveFocus();
    });

    it('tracks clicks in the card scope', async () => {
      const user = userEvent.setup();
      const trackEvent = vi.fn((_event: unknown, _payload: { path?: string; trigger?: string }) => Promise.resolve());
      await render(Card, {
        inputs: { variant: 'flat', tagline: 'Title', link: '#card' },
        providers: [{ provide: Analytics, useValue: { trackEvent } }],
      });

      await user.click(screen.getByRole('link', { name: 'Title' }));

      expect(trackEvent.mock.calls.map(([event, payload]) => [event, payload.trigger, payload.path])).toEqual([
        [CoreEvents.Click, 'click', 'card'],
      ]);
    });
  });
});
