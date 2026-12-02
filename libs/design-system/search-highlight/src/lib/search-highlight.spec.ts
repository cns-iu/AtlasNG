import type { SearchRange } from '@atlasng/cdk/search';
import { render, screen } from '@testing-library/angular';
import { SearchHighlight } from './search-highlight';

describe('SearchHighlight', () => {
  async function setup(text: string, ranges?: readonly SearchRange[]) {
    return render(
      `<span data-testid="host" [angSearchHighlight]="text" [angSearchHighlightRanges]="ranges">stale</span>`,
      {
        imports: [SearchHighlight],
        componentProperties: { text, ranges },
      },
    );
  }

  it('wraps matches in mark elements', async () => {
    await setup('Left Kidney', [[5, 8]]);
    const host = screen.getByTestId('host');
    expect(host).toHaveClass('ang-search-highlight');
    expect(host.textContent).toBe('Left Kidney');
    const mark = screen.getByText('Kid');
    expect(mark.tagName).toBe('MARK');
    expect(mark).toHaveClass('ang-search-highlight--match');
  });

  it('keeps whitespace in the text', async () => {
    const text = '  Left   Kidney ';
    await setup(text, [[2, 6]]);
    expect(screen.getByTestId('host').textContent).toBe(text);
  });

  it('renders HTML in the text as plain text', async () => {
    await setup('<img src=x onerror=alert(1)> <b>bold</b>', [[0, 4]]);
    const host = screen.getByTestId('host');
    expect(host.textContent).toBe('<img src=x onerror=alert(1)> <b>bold</b>');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('<img')).toHaveClass('ang-search-highlight--match');
  });

  it('rerenders when the inputs change', async () => {
    const { rerender } = await setup('Heart', [[0, 1]]);
    await rerender({ componentProperties: { text: 'Kidney', ranges: undefined } });
    expect(screen.getByTestId('host').textContent).toBe('Kidney');
    expect(screen.queryByText('H')).not.toBeInTheDocument();
  });
});
