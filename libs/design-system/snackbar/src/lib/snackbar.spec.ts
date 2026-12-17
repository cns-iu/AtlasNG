import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { screen } from '@testing-library/angular';
import { provideSnackbarMessages } from './config';
import { createSnackBarConfig, createSnackbarConfig, Snackbar } from './snackbar';

describe('createSnackbarConfig', () => {
  it('keeps the deprecated SnackBar spelling as an alias', () => {
    expect(createSnackBarConfig).toBe(createSnackbarConfig);
  });

  const MESSAGE = 'Test message';

  it('should create a snackbar config with default data and panel class', () => {
    expect(createSnackbarConfig(MESSAGE)).toEqual({
      data: {
        message: MESSAGE,
        action: undefined,
        actionRow: false,
        showClose: false,
      },
      duration: 0,
      panelClass: ['ang-snackbar--panel'],
    });
  });

  it('should preserve custom configuration and panel classes', () => {
    expect(
      createSnackbarConfig(MESSAGE, {
        duration: 5000,
        horizontalPosition: 'end',
        panelClass: ['custom-panel'],
      }),
    ).toEqual({
      duration: 5000,
      horizontalPosition: 'end',
      panelClass: ['custom-panel', 'ang-snackbar--panel'],
      data: {
        message: MESSAGE,
        action: undefined,
        actionRow: false,
        showClose: false,
      },
    });
  });

  it('should accept a single panel class string', () => {
    expect(createSnackbarConfig(MESSAGE, { panelClass: 'custom-panel' }).panelClass).toEqual([
      'custom-panel',
      'ang-snackbar--panel',
    ]);
  });

  it('should add the top panel class when the snackbar opens at the top', () => {
    expect(createSnackbarConfig(MESSAGE, { verticalPosition: 'top', panelClass: 'custom-panel' }).panelClass).toEqual([
      'custom-panel',
      'ang-snackbar--panel',
      'ang-snackbar--top-panel',
    ]);
  });

  it('should not add the top panel class when the snackbar opens at the bottom', () => {
    expect(createSnackbarConfig(MESSAGE, { verticalPosition: 'bottom' }).panelClass).toEqual(['ang-snackbar--panel']);
  });

  it.each([
    { action: 'Action', showClose: false },
    { action: undefined, showClose: true },
  ])('should disable the duration when an action or close button is present', ({ action, showClose }) => {
    expect(createSnackbarConfig(MESSAGE, { action, showClose, duration: 5000 }).duration).toBe(0);
  });
});

describe('SnackbarComponent', () => {
  let matSnackBar: MatSnackBar;
  const MESSAGE = 'Test message';

  beforeEach(() => {
    matSnackBar = TestBed.inject(MatSnackBar);
  });

  afterEach(() => {
    matSnackBar.dismiss();
  });

  it('loads the top panel styles with the snackbar', async () => {
    matSnackBar.openFromComponent(Snackbar, createSnackbarConfig(MESSAGE, { verticalPosition: 'top' }));

    await screen.findByText(MESSAGE);
    const styles = Array.from(document.head.querySelectorAll('style')).filter((style) =>
      style.textContent?.includes('.ang-snackbar--top-panel'),
    );
    expect(styles).toHaveLength(1);
  });

  it('should show the message and action on the same line by default', async () => {
    matSnackBar.openFromComponent(Snackbar, createSnackbarConfig(MESSAGE, { action: 'Action' }));

    const label = await screen.findByText(MESSAGE);
    expect(screen.getByRole('button', { name: 'Action', hidden: true })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { hidden: true })).toHaveLength(1);
    expect(label.closest('ang-snackbar')).not.toHaveClass('ang-snackbar--action-row');
  });

  it('should place the action and close button on their own row when actionRow is true', async () => {
    matSnackBar.openFromComponent(
      Snackbar,
      createSnackbarConfig(MESSAGE, {
        action: 'Action',
        actionRow: true,
        showClose: true,
      }),
    );

    const label = await screen.findByText(MESSAGE);
    expect(screen.getByRole('button', { name: 'Action', hidden: true })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { hidden: true })).toHaveLength(2);
    expect(label.closest('ang-snackbar')).toHaveClass('ang-snackbar--action-row');
  });

  it('should keep the snackbar on one row when actionRow is true without actions', async () => {
    matSnackBar.openFromComponent(Snackbar, createSnackbarConfig(MESSAGE, { actionRow: true }));

    const label = await screen.findByText(MESSAGE);
    expect(label.closest('ang-snackbar')).not.toHaveClass('ang-snackbar--action-row');
  });

  it('should label the close button', async () => {
    matSnackBar.openFromComponent(Snackbar, createSnackbarConfig(MESSAGE, { showClose: true }));

    expect(await screen.findByRole('button', { name: 'Close snack bar', hidden: true })).toBeInTheDocument();
  });

  it('should use a custom close button label', async () => {
    matSnackBar.openFromComponent(Snackbar, createSnackbarConfig(MESSAGE, { showClose: true, closeLabel: 'Dismiss' }));

    expect(await screen.findByRole('button', { name: 'Dismiss', hidden: true })).toBeInTheDocument();
  });
});

describe('Snackbar messages', () => {
  const MESSAGE = 'Test message';

  afterEach(() => {
    TestBed.inject(MatSnackBar).dismiss();
  });

  it('should use the design-system messages', async () => {
    TestBed.configureTestingModule({
      providers: [provideDesignSystemMessages({ snackbar: { closeLabel: 'Schließen' } })],
    });
    TestBed.inject(MatSnackBar).openFromComponent(Snackbar, createSnackbarConfig(MESSAGE, { showClose: true }));

    expect(await screen.findByRole('button', { name: 'Schließen', hidden: true })).toBeInTheDocument();
  });

  it('should prefer the snackbar messages over the design-system messages', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideDesignSystemMessages({ snackbar: { closeLabel: 'Schließen' } }),
        provideSnackbarMessages({ closeLabel: 'Fermer' }),
      ],
    });
    TestBed.inject(MatSnackBar).openFromComponent(Snackbar, createSnackbarConfig(MESSAGE, { showClose: true }));

    expect(await screen.findByRole('button', { name: 'Fermer', hidden: true })).toBeInTheDocument();
  });

  it('should prefer the closeLabel option over provided messages', async () => {
    TestBed.configureTestingModule({ providers: [provideSnackbarMessages({ closeLabel: 'Fermer' })] });
    TestBed.inject(MatSnackBar).openFromComponent(
      Snackbar,
      createSnackbarConfig(MESSAGE, { showClose: true, closeLabel: 'Dismiss' }),
    );

    expect(await screen.findByRole('button', { name: 'Dismiss', hidden: true })).toBeInTheDocument();
  });
});
