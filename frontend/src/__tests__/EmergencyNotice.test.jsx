import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import EmergencyNotice from '../components/EmergencyNotice';

describe('EmergencyNotice', () => {
  it('clearly directs urgent callers to 112', () => {
    render(<EmergencyNotice />);
    expect(screen.getByText(/call India's national emergency number 112 now/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Call emergency number 112' })).toHaveAttribute('href', 'tel:112');
  });
});
