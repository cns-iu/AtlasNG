import { FocusMonitor } from '@angular/cdk/a11y';
import { Component, viewChild } from '@angular/core';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { EMPTY } from 'rxjs';
import { TextLink } from './text-link';

@Component({
  imports: [TextLink],
  template: `<a angTextLink href="https://example.com">Read more</a>`,
})
class TestHostComponent {
  readonly textLink = viewChild.required(TextLink);
}

describe('TextLink', () => {
  const focusOptions: FocusOptions = {
    preventScroll: true,
  };

  async function setup() {
    const focusVia = vi.fn();
    const monitor = vi.fn(() => EMPTY);
    const stopMonitoring = vi.fn();

    const result = await render(TestHostComponent, {
      providers: [
        {
          provide: FocusMonitor,
          useValue: {
            focusVia,
            monitor,
            stopMonitoring,
          },
        },
      ],
    });

    return {
      ...result,
      focusVia,
      monitor,
      stopMonitoring,
    };
  }

  it('should render', async () => {
    await expect(setup()).resolves.toBeDefined();
  });

  it('focuses via the Angular CDK focus monitor when an origin is provided', async () => {
    const { focusVia, fixture } = await setup();
    const link = screen.getByRole('link', { name: 'Read more' });
    const textLink = fixture.componentInstance.textLink();

    textLink.focus('keyboard', focusOptions);

    expect(focusVia).toHaveBeenCalledTimes(1);
    expect(focusVia).toHaveBeenCalledWith(link, 'keyboard', focusOptions);
  });

  it('falls back to native focus when origin is null', async () => {
    const { focusVia, fixture } = await setup();
    const link = screen.getByRole('link', { name: 'Read more' }) as HTMLAnchorElement;
    const focus = vi.spyOn(link, 'focus').mockImplementation(() => undefined);
    const textLink = fixture.componentInstance.textLink();

    textLink.focus(null, focusOptions);

    expect(focus).toHaveBeenCalledTimes(1);
    expect(focus).toHaveBeenCalledWith(focusOptions);
    expect(focusVia).not.toHaveBeenCalled();
  });

  it('monitors the host and stops monitoring on destroy', async () => {
    const { monitor, stopMonitoring, fixture } = await setup();
    const link = screen.getByRole('link', { name: 'Read more' });

    expect(monitor).toHaveBeenCalledWith(link);
    expect(stopMonitoring).not.toHaveBeenCalled();

    fixture.destroy();

    expect(stopMonitoring).toHaveBeenCalledWith(link);
  });

  it('applies the CDK focus origin class to the host', async () => {
    const user = userEvent.setup();
    const { fixture } = await render(TestHostComponent);
    const link = screen.getByRole('link', { name: 'Read more' });

    await user.tab();
    expect(link).toHaveClass('cdk-keyboard-focused');

    await user.tab();
    expect(link).not.toHaveFocus();
    fixture.componentInstance.textLink().focus('program');
    expect(link).toHaveClass('cdk-program-focused');
  });
});
