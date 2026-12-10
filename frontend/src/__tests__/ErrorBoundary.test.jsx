import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ErrorBoundary from '../components/ErrorBoundary';

function BrokenPanel() {
  throw new Error('render failed');
}

describe('ErrorBoundary', () => {
  it('shows a recovery message when a child throws', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<ErrorBoundary><BrokenPanel /></ErrorBoundary>);
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
    consoleError.mockRestore();
  });

  it('renders children normally when there is no error', () => {
    render(<ErrorBoundary><p>Dashboard content</p></ErrorBoundary>);
    expect(screen.getByText('Dashboard content')).toBeInTheDocument();
  });
});
