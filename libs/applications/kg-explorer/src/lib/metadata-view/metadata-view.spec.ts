import {
  CSV_FILE_FORMAT,
  JSON_FILE_FORMAT,
  VersionControlFileFormat,
  VersionControlItem,
} from '@atlasng/design-system/version-control';
import type { EnvironmentProviders, Provider } from '@angular/core';
import { provideAngIcons } from '@atlasng/design-system/icons';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { provideKgExplorerMessages } from '../i18n';
import { provideKgExplorerMetadataView, provideKgExplorerMetadataViewMessages } from './config';
import { KgExplorerMetadataView, type KgExplorerMetadata, type KgExplorerMetadataSection } from './metadata-view';

describe('KgExplorerMetadataView', () => {
  const sections: KgExplorerMetadataSection[] = [
    { title: 'Description', content: { component: 'ContentParagraph', content: 'A description of the entry.' } },
    {
      title: 'License',
      content: {
        component: 'ContentParagraph',
        content: [
          'Creative Commons Attribution 4.0 International (',
          {
            component: 'TextLink',
            config: { href: 'https://creativecommons.org/licenses/by/4.0/' },
            content: 'CC BY 4.0',
          },
          ')',
        ],
      },
    },
    {
      title: 'Publisher',
      content: {
        component: 'ContentParagraph',
        content: { component: 'TextLink', config: { href: '/publisher' }, content: 'Publisher Inc.' },
      },
    },
    { title: 'Tags', content: { component: 'MetadataChips', config: { labels: ['Heart', 'Kidney'] } } },
  ];

  const versions: VersionControlItem<VersionControlFileFormat>[] = [
    { label: 'v1.0', formats: [CSV_FILE_FORMAT, JSON_FILE_FORMAT] },
  ];

  const metadata: KgExplorerMetadata = {
    title: 'Metadata title',
    sections,
    icons: [{ name: 'heart', label: 'Organ icon', type: 'organ' }],
    url: 'https://example.com/entry',
    versions,
  };

  async function setup(inputs: Record<string, unknown> = {}, providers: (Provider | EnvironmentProviders)[] = []) {
    const user = userEvent.setup();
    const download = vi.fn();
    const result = await render(KgExplorerMetadataView, {
      inputs: {
        metadata,
        breadcrumbs: [{ name: 'Home', command: '/' }, { name: 'Metadata title' }],
        ...inputs,
      },
      on: { download },
      providers: [provideAngIcons(), ...providers],
    });

    return { ...result, download, user };
  }

  it('renders the title as the page heading', async () => {
    await setup();

    expect(screen.getByRole('heading', { level: 1, name: 'Metadata title' })).toBeVisible();
  });

  it('renders the breadcrumbs, icons, url and version control', async () => {
    await setup();

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
    expect(screen.getByRole('img', { name: 'Organ icon' })).toHaveAttribute('fontIcon', 'heart');
    expect(screen.getByText('example.com/entry')).toBeVisible();
    expect(screen.getByText('Digital object version')).toBeVisible();
  });

  it('renders section titles as level 2 headings by default', async () => {
    await setup();

    for (const section of sections) {
      expect(screen.getByRole('heading', { level: 2, name: section.title })).toBeVisible();
    }
  });

  it('uses the configured section heading level', async () => {
    await setup({ config: { sectionHeadingLevel: 3 } });

    expect(screen.getByRole('heading', { level: 3, name: 'Description' })).toBeVisible();
  });

  it('places the version control after the first section', async () => {
    await setup();

    const description = screen.getByRole('heading', { name: 'Description' });
    const versionControl = screen.getByText('Digital object version');
    const license = screen.getByRole('heading', { name: 'License' });

    expect(description.compareDocumentPosition(versionControl)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(versionControl.compareDocumentPosition(license)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('renders section content', async () => {
    await setup();

    expect(await screen.findByText('A description of the entry.')).toBeVisible();
  });

  it('renders text with inline links', async () => {
    await setup();

    expect(await screen.findByText(/Creative Commons Attribution 4.0 International/)).toBeVisible();
    expect(screen.getByRole('link', { name: 'CC BY 4.0' })).toHaveAttribute(
      'href',
      'https://creativecommons.org/licenses/by/4.0/',
    );
  });

  it('renders images', async () => {
    await setup({
      metadata: {
        ...metadata,
        sections: [
          {
            title: 'Description',
            content: { component: 'MetadataImage', config: { src: 'figure.png', alt: 'Figure of the entry' } },
          },
        ],
      },
    });

    expect(await screen.findByRole('img', { name: 'Figure of the entry' })).toHaveAttribute('src', 'figure.png');
  });

  it('renders chip labels in order', async () => {
    await setup();

    const heart = await screen.findByText('Heart');
    const kidney = screen.getByText('Kidney');

    expect(heart).toBeVisible();
    expect(kidney).toBeVisible();
    expect(heart.compareDocumentPosition(kidney)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('renders chips as non-interactive', async () => {
    await setup();

    await screen.findByText('Heart');
    expect(screen.queryByRole('button', { name: 'Heart' })).not.toBeInTheDocument();
  });

  it('hides parts without data but keeps the version control', async () => {
    await setup({ breadcrumbs: [], metadata: { title: 'Metadata title', sections: [] } });

    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).not.toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.queryByText('example.com/entry')).not.toBeInTheDocument();
    expect(screen.getByText('Digital object version')).toBeVisible();
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
  });

  it('hides the section dividers when they are disabled', async () => {
    const { rerender } = await setup();
    const dividers = screen.getAllByRole('separator').length;

    await rerender({ inputs: { config: { sectionDividersDisabled: true } }, partialUpdate: true });

    expect(screen.queryAllByRole('separator').length).toBeLessThan(dividers);
  });

  it('uses the configured version control tagline', async () => {
    await setup({ config: { versionControlTagline: 'Release' } });

    expect(screen.getByText('Release')).toBeVisible();
  });

  it('emits download when a download option is chosen', async () => {
    const { download, user } = await setup();

    const options = screen.getByRole('group', { name: 'Download options' });
    await user.click(within(options).getByRole('button', { name: /CSV/ }));

    expect(download).toHaveBeenCalledWith({ item: versions[0], format: CSV_FILE_FORMAT });
  });

  it('uses the provided configuration as defaults and merges the config input over it', async () => {
    await setup({ config: { sectionHeadingLevel: 3, versionControlTagline: undefined } }, [
      provideKgExplorerMetadataView({ sectionHeadingLevel: 4, versionControlTagline: 'Release' }),
    ]);

    expect(screen.getByRole('heading', { level: 3, name: 'Description' })).toBeInTheDocument();
    expect(screen.getByText('Release')).toBeInTheDocument();
  });

  it('shows the default version control tagline', async () => {
    await setup();

    expect(screen.getByText('Digital object version')).toBeVisible();
  });

  it('uses the version control tagline of the bundle, the provider, and the messages input', async () => {
    const bundle = provideKgExplorerMessages({ metadataView: { versionControlTagline: 'Bundle' } });
    const { rerender } = await setup({}, [bundle]);
    expect(screen.getByText('Bundle')).toBeVisible();

    await rerender({ inputs: { messages: { versionControlTagline: 'Input' } }, partialUpdate: true });
    expect(screen.getByText('Input')).toBeVisible();
  });

  it('prefers the component provider over the bundle', async () => {
    await setup({}, [
      provideKgExplorerMessages({ metadataView: { versionControlTagline: 'Bundle' } }),
      provideKgExplorerMetadataViewMessages({ versionControlTagline: 'Provided' }),
    ]);

    expect(screen.getByText('Provided')).toBeVisible();
  });

  it('prefers the deprecated configured tagline over the messages', async () => {
    await setup({ config: { versionControlTagline: 'Release' }, messages: { versionControlTagline: 'Ignored' } });

    expect(screen.getByText('Release')).toBeVisible();
  });
});
