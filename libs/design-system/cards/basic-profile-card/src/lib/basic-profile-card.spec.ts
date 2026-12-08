import { render, screen } from '@testing-library/angular';
import { AnyLinkCommand } from '@atlasng/common';
import { BasicProfileCard } from './basic-profile-card';

describe('BasicProfileCard', () => {
  type BasicProfileCardInputs = {
    image: string;
    name: string;
    descriptions: string | string[];
    link?: AnyLinkCommand;
  };

  async function setup(inputs?: Partial<BasicProfileCardInputs>) {
    return await render(BasicProfileCard, {
      inputs: {
        image: '/profile.jpg',
        name: 'Jane Doe',
        descriptions: 'Design leader and accessibility advocate.',
        ...inputs,
      },
    });
  }

  it('renders image, name, and single description without link by default', async () => {
    await setup();

    // The name is printed beside the picture, so the picture is decorative.
    expect(screen.getByRole('presentation')).toHaveAttribute('src', '/profile.jpg');
    expect(screen.getByText('Jane Doe')).toBeVisible();
    expect(screen.queryByRole('link', { name: 'Jane Doe' })).not.toBeInTheDocument();
    expect(screen.getByText('Design leader and accessibility advocate.')).toBeVisible();
  });

  it('renders the name as a link when link input is provided', async () => {
    await setup({ link: 'https://example.com/profiles/jane-doe' });

    const link = screen.getByRole('link', { name: 'Jane Doe' });
    expect(link).toHaveAttribute('href', 'https://example.com/profiles/jane-doe');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAccessibleDescription('Opens in a new tab');
  });

  it('renders all description lines when description is an array', async () => {
    await setup({
      descriptions: ['Design leader', 'Accessibility advocate', 'Public speaker'],
    });

    expect(screen.getByText('Design leader')).toBeVisible();
    expect(screen.getByText('Accessibility advocate')).toBeVisible();
    expect(screen.getByText('Public speaker')).toBeVisible();
  });

  it('renders repeated description lines', async () => {
    await setup({ descriptions: ['Researcher', 'Researcher'] });

    expect(screen.getAllByText('Researcher')).toHaveLength(2);
  });
});
