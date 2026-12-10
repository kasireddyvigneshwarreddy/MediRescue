import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ShareButton from '../components/ShareButton';

describe('ShareButton', () => {
  it('uses the native share sheet when available', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { configurable: true, value: share });
    render(<ShareButton title="Sunrise Care" text="Hospital profile" />);
    fireEvent.click(screen.getByRole('button', { name: 'Share' }));
    expect(share).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Sunrise Care',
      text: 'Hospital profile',
      url: window.location.href,
    }));
    expect(await screen.findByText('Share sheet opened.')).toBeInTheDocument();
  });

  it('falls back to copying the current page link', async () => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    render(<ShareButton />);
    fireEvent.click(screen.getByRole('button', { name: 'Share' }));
    expect(writeText).toHaveBeenCalledWith(window.location.href);
    expect(await screen.findByText('Profile link copied.')).toBeInTheDocument();
  });
});
