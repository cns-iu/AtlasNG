import { render } from '@testing-library/angular';
import { AnimatedArrow } from './animated-arrow';

describe('AnimatedArrow', () => {
  async function setup() {
    return render(`<a href="https://example.com">Read more <ang-animated-arrow /></a>`, {
      imports: [AnimatedArrow],
    });
  }

  it('should render the arrow icon', async () => {
    const { getByText } = await setup();
    const icon = getByText('arrow_right_alt');

    expect(icon).toHaveClass('ang-animated-arrow--icon');
    expect(icon.parentElement).toHaveClass('ang-animated-arrow');
  });

  it('should hide the icon from assistive technology', async () => {
    const { getByRole } = await setup();

    expect(getByRole('link')).toHaveAccessibleName('Read more');
  });
});
