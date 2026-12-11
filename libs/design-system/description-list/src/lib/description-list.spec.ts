import { render, screen } from '@testing-library/angular';
import { DescriptionList } from './description-list';

describe('DescriptionList', () => {
  it('styles the list and keeps each label with its value', async () => {
    const { fixture } = await render(
      `<dl angDescriptionList>
        <div><dt>Organ</dt><dd>Large Intestine</dd></div>
        <div><dt>Donor sex</dt><dd>Female</dd></div>
      </dl>`,
      { imports: [DescriptionList] },
    );

    expect(fixture.nativeElement.firstElementChild).toHaveClass('ang-description-list');
    expect(screen.getAllByRole('term').map((term) => term.textContent)).toEqual(['Organ', 'Donor sex']);
    expect(screen.getAllByRole('definition').map((value) => value.textContent)).toEqual(['Large Intestine', 'Female']);
  });
});
