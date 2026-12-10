import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Stethoscope } from 'lucide-react';
import EmptyState from '../components/EmptyState';

describe('EmptyState', () => {
  it('renders its icon, title, and description accessibly', () => {
    render(<EmptyState icon={Stethoscope} title="No doctors found" description="Try another filter." />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'No doctors found' })).toBeInTheDocument();
    expect(screen.getByText('Try another filter.')).toBeInTheDocument();
  });

  it('runs the optional action when selected', () => {
    const onAction = vi.fn();
    render(<EmptyState title="No results" description="Change your filters." actionLabel="Clear filters" onAction={onAction} />);
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(onAction).toHaveBeenCalledOnce();
  });

  it('omits the action when no callback is supplied', () => {
    render(<EmptyState title="No results" description="Nothing here." actionLabel="Retry" />);
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
  });
});
