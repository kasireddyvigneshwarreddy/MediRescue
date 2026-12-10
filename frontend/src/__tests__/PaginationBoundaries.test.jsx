import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Pagination from '../components/Pagination';

describe('Pagination boundary navigation', () => {
  it('jumps directly to the first and last page', () => {
    const onPageChange = vi.fn();
    render(<Pagination page={2} pageSize={10} totalItems={40} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Go to first page' }));
    fireEvent.click(screen.getByRole('button', { name: 'Go to last page' }));
    expect(onPageChange).toHaveBeenNthCalledWith(1, 1);
    expect(onPageChange).toHaveBeenNthCalledWith(2, 4);
  });

  it('disables boundary actions when already on the first or last page', () => {
    const { rerender } = render(<Pagination page={1} pageSize={10} totalItems={40} onPageChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'Go to first page' })).toBeDisabled();
    rerender(<Pagination page={4} pageSize={10} totalItems={40} onPageChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'Go to last page' })).toBeDisabled();
  });
});
