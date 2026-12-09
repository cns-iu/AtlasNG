import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { CSV_FILE_FORMAT, JSON_FILE_FORMAT, PDF_FILE_FORMAT } from '../file-formats';
import { VersionControlDownloadOptions } from './version-control-download-options';

describe('VersionControlDownloadOptions', () => {
  async function setup(disableDescriptions = false) {
    const user = userEvent.setup();
    const download = vi.fn();
    const result = await render(
      `<span id="heading">Downloads</span>
      <ang-version-control-download-options
        [groups]="groups"
        [disableDescriptions]="disableDescriptions"
        aria-labelledby="heading"
        (download)="download($event)"
      />`,
      {
        imports: [VersionControlDownloadOptions],
        componentProperties: {
          groups: [[CSV_FILE_FORMAT, JSON_FILE_FORMAT], [PDF_FILE_FORMAT]],
          disableDescriptions,
          download,
        },
      },
    );

    return { ...result, download, user };
  }

  it('renders an option for each format in a labelled list', async () => {
    await setup();

    expect(screen.getByRole('group', { name: 'Downloads' })).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(3);
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('shows descriptions unless they are disabled', async () => {
    const { rerender } = await setup();
    expect(screen.getByText(CSV_FILE_FORMAT.description)).toBeVisible();

    await rerender({ componentProperties: { disableDescriptions: true } });
    expect(screen.queryByText(CSV_FILE_FORMAT.description)).not.toBeInTheDocument();
  });

  it('emits the chosen format', async () => {
    const { download, user } = await setup();

    await user.click(screen.getByRole('button', { name: /JSON/ }));

    expect(download).toHaveBeenCalledExactlyOnceWith(JSON_FILE_FORMAT);
  });
});
