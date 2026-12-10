import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ErrorState from '../components/ErrorState';

describe('ErrorState', () => {
  it('announces the error and displays its message', () => {
    render(<ErrorState message="The hospital service is unavailable." />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('The hospital service is unavailable.')).toBeInTheDocument();
  });

  it('offers a retry action when a callback is provided', () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Request failed." onRetry={onRetry} />);
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
