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

  it('disables both actions while the confirmation is processing', () => {
    render(<ConfirmDialog open loading description="Wait" onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.getByRole('button', { name: 'Please wait...' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Keep' })).toBeDisabled();
  });

  it('invokes the cancel action when the dialog is idle', () => {
    const onCancel = vi.fn();
    render(<ConfirmDialog open description="Wait" onConfirm={() => {}} onCancel={onCancel} />);
    fireEvent.click(screen.getByRole('button', { name: 'Keep' }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('does not render while closed', () => {
    render(<ConfirmDialog open={false} description="Hidden" />);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
});
