import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import FilterChips from '../components/FilterChips';

describe('FilterChips', () => {
  it('marks the active option and emits selection changes', () => {
    const onChange = vi.fn();
    render(<FilterChips options={['Cardiology', 'Neurology']} value="Cardiology" onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Cardiology' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Neurology' }));
    expect(onChange).toHaveBeenCalledWith('Neurology');
  });

  it('clears the selected filter with the All button', () => {
    const onChange = vi.fn();
    render(<FilterChips options={['Cardiology']} value="Cardiology" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(onChange).toHaveBeenCalledWith('');
  });
});
