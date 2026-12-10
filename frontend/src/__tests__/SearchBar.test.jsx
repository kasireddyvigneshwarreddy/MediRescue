import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import SearchBar from '../components/SearchBar';

describe('SearchBar clear action', () => {
  it('shows a clear action for a non-empty query and resets the value', () => {
    const onSearchChange = vi.fn();
    render(<SearchBar searchId="directory-search" searchLabel="Search" searchPlaceholder="Find a doctor"
      searchValue="cardiology" onSearchChange={onSearchChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(onSearchChange).toHaveBeenCalledWith('');
  });

  it('does not show the clear action for an empty query', () => {
    render(<SearchBar searchId="directory-search" searchLabel="Search" searchPlaceholder="Find a doctor"
      searchValue="" onSearchChange={() => {}} />);
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });
});
