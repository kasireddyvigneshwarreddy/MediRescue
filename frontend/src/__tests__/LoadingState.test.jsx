import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import LoadingState from '../components/LoadingState';

describe('LoadingState', () => {
  it('announces busy state and the supplied loading message', () => {
    render(<LoadingState message="Loading appointment history..." />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Loading appointment history...')).toBeInTheDocument();
  });

  it('uses a helpful default message', () => {
    render(<LoadingState />);
    expect(screen.getByText('Loading information...')).toBeInTheDocument();
  });
});
