import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import CopyButton from '../components/CopyButton';

describe('CopyButton', () => {
  it('copies the supplied value and confirms success', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    render(<CopyButton value="support@medirescue.dev" label="Copy email" />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy email' }));
    expect(writeText).toHaveBeenCalledWith('support@medirescue.dev');
    expect(await screen.findByText('Copied')).toBeInTheDocument();
  });

  it('does not render when no value is available', () => {
    const { container } = render(<CopyButton value="" />);
    expect(container.firstChild).toBeNull();
  });
});
