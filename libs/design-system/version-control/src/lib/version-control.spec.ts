import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { provideVersionControlMessages } from './config';
import { CSV_FILE_FORMAT, JSON_FILE_FORMAT, PDF_FILE_FORMAT } from './file-formats';
import { VersionControl, VersionControlFileFormat, VersionControlItem } from './version-control';

describe('VersionControl', () => {
  const versions: VersionControlItem<VersionControlFileFormat>[] = [
    {
      label: '2.0.0',
      formats: [CSV_FILE_FORMAT, JSON_FILE_FORMAT],
    },
    {
      label: '1.0.0',
      formats: [PDF_FILE_FORMAT],
    },
  ];

  async function setup(
    customVersions: VersionControlItem<VersionControlFileFormat>[] = versions,
    selectedVersion?: VersionControlItem<VersionControlFileFormat>,
  ) {
    const user = userEvent.setup();
    const download = vi.fn();
    const selectedVersionChange = vi.fn();
    const result = await render(VersionControl, {
      inputs: { tagline: 'Digital object version', versions: customVersions, selectedVersion },
      on: { download, selectedVersion: selectedVersionChange },
    });

    return { ...result, download, selectedVersionChange, user };
  }

  it('displays the tagline', async () => {
    await setup();

    expect(screen.getByText('Digital object version')).toBeVisible();
  });

  it('renders the tagline and download headings as level 2 headings', async () => {
    await setup();

    expect(screen.getByRole('heading', { level: 2, name: 'Digital object version' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Download options' })).toBeInTheDocument();
  });

  it('selects the first version and renders its formats by default', async () => {
    await setup();

    const options = screen.getByRole('group', { name: 'Download options' });
    expect(within(options).getByRole('button', { name: /CSV/ })).toBeVisible();
    expect(within(options).getByRole('button', { name: /JSON/ })).toBeVisible();
    expect(within(options).queryByRole('button', { name: /PDF/ })).not.toBeInTheDocument();
  });

  it('shows the supporting text supplied with each format', async () => {
    await setup([{ label: '3.0.0', formats: [{ label: 'ZIP', description: 'Compressed archive of every file.' }] }]);

    expect(screen.getByText('Compressed archive of every file.')).toBeVisible();
  });

  it('renders a format without supporting text when its description is empty', async () => {
    await setup([{ label: '3.0.0', formats: [{ label: 'ZIP', description: '' }] }]);

    expect(screen.getByRole('button', { name: 'ZIP' })).toBeVisible();
  });

  it('updates the formats and selected version when a different version is chosen', async () => {
    const { selectedVersionChange, user } = await setup();

    await user.click(screen.getByRole('combobox', { name: 'Version' }));
    await user.click(await screen.findByRole('option', { name: '1.0.0' }));

    expect(await screen.findByRole('button', { name: /PDF/ })).toBeVisible();
    expect(screen.queryByRole('button', { name: /CSV/ })).not.toBeInTheDocument();
    expect(selectedVersionChange).toHaveBeenCalledExactlyOnceWith(versions[1]);
  });

  it('marks the version select panel with its own class', async () => {
    const { user } = await setup();

    await user.click(screen.getByRole('combobox', { name: 'Version' }));

    expect(await screen.findByRole('listbox', { name: 'Version' })).toHaveClass('ang-version-control--version-panel');
  });

  it('honors a supplied selected version', async () => {
    await setup(versions, versions[1]);

    expect(screen.getByRole('button', { name: /PDF/ })).toBeVisible();
  });

  it('falls back to the first version when the selected version is no longer supplied', async () => {
    const { download, rerender, user } = await setup(versions, versions[1]);
    const next: VersionControlItem<VersionControlFileFormat>[] = [
      { label: '4.0.0', formats: [JSON_FILE_FORMAT] },
      { label: '3.0.0', formats: [PDF_FILE_FORMAT] },
    ];

    await rerender({ partialUpdate: true, inputs: { versions: next }, on: { download } });
    await user.click(screen.getByRole('button', { name: /JSON/ }));

    expect(screen.getByRole('combobox', { name: 'Version' })).toHaveTextContent('4.0.0');
    expect(download).toHaveBeenCalledExactlyOnceWith({ item: next[0], format: JSON_FILE_FORMAT });
  });

  it('emits the version and format when a format is chosen', async () => {
    const { download, user } = await setup();

    await user.click(screen.getByRole('button', { name: /JSON/ }));

    expect(download).toHaveBeenCalledExactlyOnceWith({ item: versions[0], format: versions[0].formats[1] });
  });

  it('does not render download options when the selected version has no formats', async () => {
    await setup([{ label: '3.0.0', formats: [] }]);

    expect(screen.queryByRole('group', { name: 'Download options' })).not.toBeInTheDocument();
    expect(screen.queryByText('Download options')).not.toBeInTheDocument();
  });

  it('disables version selection when no versions are supplied', async () => {
    await setup([]);

    expect(screen.getByRole('combobox', { name: 'Version' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByRole('group', { name: 'Download options' })).not.toBeInTheDocument();
  });

  it('disables version selection and shows a hint when only one version is supplied', async () => {
    await setup([versions[0]]);

    expect(screen.getByRole('combobox', { name: 'Version' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('Only one version available')).toBeVisible();
  });

  it('enables version selection without a hint when multiple versions are supplied', async () => {
    await setup();

    expect(screen.getByRole('combobox', { name: 'Version' })).toHaveAttribute('aria-disabled', 'false');
    expect(screen.queryByText('Only one version available')).not.toBeInTheDocument();
  });

  it('labels the version selector group with the tagline', async () => {
    await setup();

    const group = screen.getByRole('group', { name: 'Digital object version' });
    expect(within(group).getByRole('combobox', { name: /Version/ })).toBeInTheDocument();
  });

  it('uses the design-system messages', async () => {
    await render(VersionControl, {
      inputs: { tagline: 'Release', versions: [versions[0]] },
      providers: [
        provideDesignSystemMessages({
          versionControl: {
            versionLabel: 'Ausgabe',
            singleVersionHint: 'Nur eine Ausgabe',
            downloadTagline: 'Downloads',
          },
        }),
      ],
    });

    expect(screen.getByRole('combobox', { name: /Ausgabe/ })).toBeInTheDocument();
    expect(screen.getByText('Nur eine Ausgabe')).toBeVisible();
    expect(screen.getByRole('group', { name: 'Downloads' })).toBeInTheDocument();
  });

  it('prefers the version control messages over the design-system messages', async () => {
    await render(VersionControl, {
      inputs: { tagline: 'Release', versions },
      providers: [
        provideDesignSystemMessages({ versionControl: { versionLabel: 'Ausgabe' } }),
        provideVersionControlMessages({ versionLabel: 'Édition' }),
      ],
    });

    expect(screen.getByRole('combobox', { name: /Édition/ })).toBeInTheDocument();
  });

  it('prefers the messages input over provided messages', async () => {
    await render(VersionControl, {
      inputs: { tagline: 'Release', versions, messages: { downloadTagline: 'Téléchargements' } },
      providers: [provideVersionControlMessages({ downloadTagline: 'Downloads' })],
    });

    expect(screen.getByRole('group', { name: 'Téléchargements' })).toBeInTheDocument();
  });
});
