import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CharacterCounter from '../components/CharacterCounter';

describe('CharacterCounter', () => {
  it('announces the current count and configured limit', () => {
    render(<CharacterCounter id="message-count" value="Hello" maxLength={2000} />);
    const counter = screen.getByText('5 / 2000 characters');
    expect(counter).toBeInTheDocument();
    expect(counter).toHaveAttribute('aria-live', 'polite');
  });

  it('handles an empty value and a full limit', () => {
    const { rerender } = render(<CharacterCounter value="" maxLength={120} />);
    expect(screen.getByText('0 / 120 characters')).toBeInTheDocument();
    rerender(<CharacterCounter value={'x'.repeat(120)} maxLength={120} />);
    expect(screen.getByText('120 / 120 characters')).toBeInTheDocument();
  });
});
