import { MatButton } from '@angular/material/button';
import { Analytics } from '@atlasng/analytics';
import { CoreEvents } from '@atlasng/analytics/events';
import { provideAngIcons } from '@atlasng/design-system/icons';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { Card, CardAction, CardFreeContent } from './card';

describe('Card', () => {
  describe('data', () => {
    const data = {
      label: 'Data label',
      description: 'Data description',
      link: '/data',
      icon: 'ang:data',
      image: '/data.png',
    };
    const providers = [provideAngIcons({ literals: { data: '<svg xmlns="http://www.w3.org/2000/svg"></svg>' } })];

    it('populates the card', async () => {
      await render(`<ang-card variant="outlined" [data]="data" />`, {
        imports: [Card],
        componentProperties: {
          data: { label: data.label, description: data.description, link: data.link, image: data.image },
        },
      });

      const link = screen.getByRole('link', { name: 'Data label' });
      expect(link).toHaveAttribute('href', '/data');
      expect(link).toHaveAccessibleDescription('Data description');
      expect(screen.getByRole('presentation')).toHaveAttribute('src', '/data.png');
    });

    it('shows the icon from data', async () => {
      await render(Card, { inputs: { variant: 'outlined', data }, providers });

      expect(screen.getByRole('img', { hidden: true })).toHaveAttribute('data-mat-icon-name', 'data');
    });

    it('is overridden by inputs and projected content', async () => {
      await render(
        `<ang-card variant="outlined" [data]="data" label="Label" link="/input" icon="ang:input" image="/input.png">
          Projected
        </ang-card>`,
        {
          imports: [Card],
          componentProperties: { data },
          providers: [provideAngIcons({ literals: { input: '<svg xmlns="http://www.w3.org/2000/svg"></svg>' } })],
        },
      );

      const link = screen.getByRole('link', { name: 'Label' });
      expect(link).toHaveAttribute('href', '/input');
      expect(link).toHaveAccessibleDescription('Projected');
      expect(screen.queryByText('Data description')).not.toBeInTheDocument();
      expect(screen.getByRole('img', { hidden: true })).toHaveAttribute('data-mat-icon-name', 'input');
    });

    it('lets the image input show when data has no icon', async () => {
      await render(Card, { inputs: { variant: 'flat', data: { label: 'Data label' }, image: '/input.png' } });

      expect(screen.getByRole('presentation')).toHaveAttribute('src', '/input.png');
    });
  });

  it('renders the label and projected content', async () => {
    await render(`<ang-card variant="elevated" label="Title">Description</ang-card>`, { imports: [Card] });

    expect(screen.getByText('Title')).toBeVisible();
    expect(screen.getByText('Description')).toBeVisible();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it.each(['elevated', 'flat', 'outlined'] as const)('shows the eyebrow for %s cards', async (variant) => {
    await render(Card, { inputs: { variant, eyebrow: 'Digital object', label: 'Title' } });

    expect(screen.getByText('Digital object')).toHaveClass('ang-overline', 'ang-card--eyebrow');
  });

  it('shows the image as decoration', async () => {
    const { rerender } = await render(Card, {
      inputs: { variant: 'outlined', image: '/image.png', label: 'Title' },
    });
    expect(screen.getByRole('presentation')).toHaveAttribute('src', '/image.png');
    expect(screen.getByRole('separator')).toBeInTheDocument();

    await rerender({ inputs: { variant: 'elevated' }, partialUpdate: true });
    expect(screen.getByRole('presentation')).toBeInTheDocument();
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
  });

  it('omits the divider of outlined cards without an image', async () => {
    await render(Card, { inputs: { variant: 'outlined', label: 'Title' } });

    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
  });

  it.each(['elevated', 'flat', 'outlined'] as const)(
    'shows a decorative icon instead of the image for %s cards',
    async (variant) => {
      const { fixture } = await render(Card, {
        inputs: { variant, icon: 'ang:data', image: '/image.png', label: 'Title' },
        providers: [provideAngIcons({ literals: { data: '<svg xmlns="http://www.w3.org/2000/svg"></svg>' } })],
      });
      const icon = screen.getByRole('img', { hidden: true });
      expect(icon).toHaveAttribute('data-mat-icon-name', 'data');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
      expect(screen.queryByRole('separator')).not.toBeInTheDocument();
      expect(fixture.nativeElement).toHaveClass('ang-card--with-icon');
    },
  );

  it('omits the icon class without an icon', async () => {
    const { fixture } = await render(Card, { inputs: { variant: 'outlined', label: 'Title' } });

    expect(screen.queryByRole('img', { hidden: true })).not.toBeInTheDocument();
    expect(fixture.nativeElement).not.toHaveClass('ang-card--with-icon');
  });

  it('sets the variant class', async () => {
    const { fixture } = await render(Card, { inputs: { variant: 'outlined', label: 'Title' } });

    expect(fixture.nativeElement).toHaveClass('ang-card', 'ang-card--outlined');
    expect(fixture.nativeElement).not.toHaveClass('ang-card--linked');
  });

  it('places actions at the start or end of the action row in keyboard order', async () => {
    const user = userEvent.setup();
    await render(
      `<ang-card variant="elevated" label="Title">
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

  it('shows free content at the bottom of the card, after the actions', async () => {
    await render(
      `<ang-card variant="elevated" label="Title">
        <p angCardFreeContent>Free content</p>
        Description
        <button matButton angCardAction>Action</button>
      </ang-card>`,
      { imports: [Card, CardAction, CardFreeContent, MatButton] },
    );

    const freeContent = screen.getByText('Free content');
    expect(freeContent).toHaveClass('ang-card--free-content-item');
    expect(within(screen.getByText('Description')).queryByText('Free content')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Action' }).compareDocumentPosition(freeContent) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  describe('with a link', () => {
    it('wraps the whole card in a link named by the label and described by the content', async () => {
      const { fixture } = await render(
        `<ang-card variant="outlined" eyebrow="Eyebrow" image="/image.png" label="Title" link="https://example.com/apps">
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
        `<ang-card variant="elevated" label="Title" link="/apps">
          <button matButton angCardAction>Action</button>
        </ang-card>`,
        { imports: [Card, CardAction, MatButton] },
      );

      expect(screen.getByRole('link', { name: 'Title' })).toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('shows free content inside the link', async () => {
      await render(
        `<ang-card variant="flat" label="Title" link="/apps">
          <ang-card-free-content>Free content</ang-card-free-content>
        </ang-card>`,
        { imports: [Card, CardFreeContent] },
      );

      expect(screen.getByRole('link', { name: 'Title' })).toContainElement(screen.getByText('Free content'));
    });

    it('opens external links in a new tab and describes them as doing so', async () => {
      await render(
        `<ang-card variant="flat" label="Title" link="https://example.com/apps" external>Description</ang-card>`,
        { imports: [Card] },
      );

      const link = screen.getByRole('link', { name: 'Title' });
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAccessibleDescription('Description Opens in a new tab');
    });

    it('opens internal links in the same tab', async () => {
      await render(Card, { inputs: { variant: 'flat', label: 'Title', link: '/apps' } });

      expect(screen.getByRole('link', { name: 'Title' })).not.toHaveAttribute('target');
    });

    it('is reachable with the keyboard', async () => {
      const user = userEvent.setup();
      await render(Card, { inputs: { variant: 'flat', label: 'Title', link: '/apps' } });

      await user.tab();

      expect(screen.getByRole('link', { name: 'Title' })).toHaveFocus();
    });

    it('tracks clicks in the card scope', async () => {
      const user = userEvent.setup();
      const trackEvent = vi.fn((_event: unknown, _payload: { path?: string; trigger?: string }) => Promise.resolve());
      await render(Card, {
        inputs: { variant: 'flat', label: 'Title', link: '#card' },
        providers: [{ provide: Analytics, useValue: { trackEvent } }],
      });

      await user.click(screen.getByRole('link', { name: 'Title' }));

      expect(trackEvent.mock.calls.map(([event, payload]) => [event, payload.trigger, payload.path])).toEqual([
        [CoreEvents.Click, 'click', 'card'],
      ]);
    });
  });
});
