import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Pagination from '../components/Pagination';

describe('Pagination', () => {
  it('shows the current result range and page count', () => {
    render(<Pagination page={2} pageSize={10} totalItems={25} onPageChange={() => {}} />);
    expect(screen.getByText('Showing 11–20 of 25')).toBeInTheDocument();
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
  });

  it('moves between pages and disables navigation at boundaries', () => {
    const onPageChange = vi.fn();
    render(<Pagination page={1} pageSize={10} totalItems={25} onPageChange={onPageChange} />);
    expect(screen.getByRole('button', { name: 'Go to previous page' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Go to next page' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('does not render when all results fit on one page', () => {
    const { container } = render(<Pagination page={1} pageSize={10} totalItems={8} onPageChange={() => {}} />);
    expect(container.firstChild).toBeNull();
  });
});
