import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import FirstAidPage from '../pages/FirstAidPage';

describe('FirstAidPage search', () => {
  it('shows a no-results message and allows the query to be cleared', () => {
    render(<MemoryRouter><FirstAidPage /></MemoryRouter>);
    const search = screen.getByRole('textbox', { name: 'Search first aid topics' });
    fireEvent.change(search, { target: { value: 'not-a-first-aid-topic' } });
    expect(screen.getByText('0 topics found')).toBeInTheDocument();
    expect(screen.getByText('No matching first-aid topics found.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear first aid search' }));
    expect(search).toHaveValue('');
    expect(screen.getByText(/topics found/)).toBeInTheDocument();
  });
});
