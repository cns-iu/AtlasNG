import { StyleLoader } from '@atlasng/cdk';
import { omitUndefined } from '@atlasng/core';
import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { provideVersionControlMessages } from './config';
import { CSV_FILE_FORMAT, JSON_FILE_FORMAT, PDF_FILE_FORMAT } from './file-formats';
import {
  VersionControl,
  VersionControlFileFormat,
  VersionControlFormatsSort,
  VersionControlItem,
  VersionControlPanelStyles,
} from './version-control';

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
    selectedVersion: VersionControlItem<VersionControlFileFormat> | undefined = customVersions[0],
    sort?: VersionControlFormatsSort,
  ) {
    const user = userEvent.setup();
    const download = vi.fn();
    const selectedVersionChange = vi.fn();
    const result = await render(VersionControl, {
      inputs: {
        tagline: 'Digital object version',
        versions: customVersions,
        selectedVersion,
        ...omitUndefined({ sort }),
      },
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

  it('renders the formats of the selected version', async () => {
    await setup();

    const options = screen.getByRole('group', { name: 'Download options' });
    expect(within(options).getByRole('button', { name: /CSV/ })).toBeVisible();
    expect(within(options).getByRole('button', { name: /JSON/ })).toBeVisible();
    expect(within(options).queryByRole('button', { name: /PDF/ })).not.toBeInTheDocument();
  });

  describe('format order', () => {
    const unsorted = [
      {
        label: '1.0.0',
        formats: ['PDF', 'CSV', 'JSON'].map((label) => ({ label, description: '' })),
      },
    ];

    function formatLabels(): string[] {
      const options = screen.getByRole('group', { name: 'Download options' });
      return within(options)
        .getAllByRole('button')
        .map((button) => button.textContent?.trim() ?? '');
    }

    it('sorts the formats by label by default without changing the given formats', async () => {
      await setup(unsorted);

      expect(formatLabels()).toEqual(['CSV', 'JSON', 'PDF']);
      expect(unsorted[0].formats.map((format) => format.label)).toEqual(['PDF', 'CSV', 'JSON']);
    });

    it('sorts the formats by another property', async () => {
      const formats = [
        { label: 'A', description: 'second' },
        { label: 'B', description: 'first' },
      ];
      await setup([{ label: '1.0.0', formats }], undefined, 'description');

      expect(formatLabels().map((text) => text.slice(0, 1))).toEqual(['B', 'A']);
    });

    it('sorts the formats within their groups and divides the groups', async () => {
      const [pdf, csv, json] = unsorted[0].formats;
      const yaml = { label: 'YAML', description: '' };
      await setup([{ label: '1.0.0', formats: [[pdf, json], [], [yaml, csv]] }]);

      expect(formatLabels()).toEqual(['JSON', 'PDF', 'CSV', 'YAML']);
      expect(screen.getAllByRole('separator')).toHaveLength(1);
    });

    it('keeps the given order with a null sort', async () => {
      await setup(unsorted, undefined, null);

      expect(formatLabels()).toEqual(['PDF', 'CSV', 'JSON']);
    });

    it('sorts the formats with a compare function', async () => {
      await setup(unsorted, undefined, (a, b) => b.label.localeCompare(a.label));

      expect(formatLabels()).toEqual(['PDF', 'JSON', 'CSV']);
    });

    it('re-sorts the formats when the sort changes', async () => {
      const { rerender } = await setup(unsorted);

      const reverse: VersionControlFormatsSort = (a, b) => b.label.localeCompare(a.label);
      await rerender({ inputs: { sort: reverse }, partialUpdate: true });

      expect(formatLabels()).toEqual(['PDF', 'JSON', 'CSV']);
    });
  });

  it('shows the supporting text supplied with each format', async () => {
    await setup([{ label: '3.0.0', formats: [{ label: 'ZIP', description: 'Compressed archive of every file.' }] }]);

    expect(screen.getByText('Compressed archive of every file.')).toBeVisible();
  });

  it('hides the supporting text of every format when descriptions are disabled', async () => {
    await render(VersionControl, {
      inputs: { tagline: 'Digital object version', versions, selectedVersion: versions[0], disableDescriptions: true },
    });

    expect(screen.getByRole('button', { name: CSV_FILE_FORMAT.label })).toBeVisible();
    expect(screen.queryByText(CSV_FILE_FORMAT.description)).not.toBeInTheDocument();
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

  it('loads the version select panel styles once for several controls', async () => {
    const styleLoader = { load: vi.fn() };
    await render(
      `
        <ang-version-control tagline="First" [versions]="versions" />
        <ang-version-control tagline="Second" [versions]="versions" />
      `,
      {
        imports: [VersionControl],
        componentProperties: { versions },
        providers: [
          {
            provide: StyleLoader,
            useFactory: () => {
              const loader = new StyleLoader();
              styleLoader.load.mockImplementation((component) => loader.load(component));
              return styleLoader;
            },
          },
        ],
      },
    );

    expect(styleLoader.load).toHaveBeenCalledTimes(2);
    expect(styleLoader.load).toHaveBeenCalledWith(VersionControlPanelStyles);
    const styles = Array.from(document.head.querySelectorAll('style')).filter((style) =>
      style.textContent?.includes('.ang-version-control--version-panel'),
    );
    expect(styles).toHaveLength(1);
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
      inputs: { tagline: 'Release', versions: [versions[0]], selectedVersion: versions[0] },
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
      inputs: { tagline: 'Release', versions, selectedVersion: versions[0] },
      providers: [
        provideDesignSystemMessages({ versionControl: { versionLabel: 'Ausgabe' } }),
        provideVersionControlMessages({ versionLabel: 'Édition' }),
      ],
    });

    expect(screen.getByRole('combobox', { name: /Édition/ })).toBeInTheDocument();
  });

  it('prefers the messages input over provided messages', async () => {
    await render(VersionControl, {
      inputs: {
        tagline: 'Release',
        versions,
        selectedVersion: versions[0],
        messages: { downloadTagline: 'Téléchargements' },
      },
      providers: [provideVersionControlMessages({ downloadTagline: 'Downloads' })],
    });

    expect(screen.getByRole('group', { name: 'Téléchargements' })).toBeInTheDocument();
  });
});
