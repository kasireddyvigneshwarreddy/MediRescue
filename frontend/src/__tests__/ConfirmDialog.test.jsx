import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ConfirmDialog from '../components/ConfirmDialog';

describe('ConfirmDialog', () => {
  it('renders an accessible confirmation dialog and invokes the confirm action', () => {
    const onConfirm = vi.fn();
    render(<ConfirmDialog open title="Cancel appointment?" description="This releases the slot." onConfirm={onConfirm} onCancel={() => {}} />);
    expect(screen.getByRole('alertdialog', { name: 'Cancel appointment?' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('supports cancel and loading states', () => {
    const onCancel = vi.fn();
    render(<ConfirmDialog open loading description="Wait" onConfirm={() => {}} onCancel={onCancel} />);
    expect(screen.getByRole('button', { name: 'Please wait...' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Keep' }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('does not render while closed', () => {
    render(<ConfirmDialog open={false} description="Hidden" />);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
});
