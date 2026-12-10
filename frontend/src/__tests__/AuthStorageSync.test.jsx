import { describe, expect, it } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { AuthContext, AuthProvider } from '../context/AuthContext';

function SessionStatus() {
  return (
    <AuthContext.Consumer>
      {(value) => <span>{value.user?.fullName || 'Signed out'}</span>}
    </AuthContext.Consumer>
  );
}

describe('cross-tab authentication synchronization', () => {
  it('updates the visible user when another tab changes stored profile data', () => {
    localStorage.clear();
    render(<AuthProvider><SessionStatus /></AuthProvider>);
    const user = { id: 42, fullName: 'Ananya Verma', email: 'ananya@example.com', role: 'patient' };
    localStorage.setItem('medirescue_user', JSON.stringify(user));
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'medirescue_user',
        newValue: JSON.stringify(user),
      }));
    });
    expect(screen.getByText('Ananya Verma')).toBeInTheDocument();
  });

  it('clears the session when another tab removes the authentication token', () => {
    localStorage.setItem('medirescue_token', 'old-token');
    localStorage.setItem('medirescue_user', JSON.stringify({ fullName: 'Ananya Verma' }));
    const { rerender } = render(<AuthProvider><SessionStatus /></AuthProvider>);
    localStorage.removeItem('medirescue_token');
    localStorage.removeItem('medirescue_user');
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'medirescue_token', newValue: null }));
    });
    expect(screen.getByText('Signed out')).toBeInTheDocument();
  });
  it('clears the in-memory session when an API response expires the token', () => {
    localStorage.setItem('medirescue_token', 'expired-token');
    localStorage.setItem('medirescue_user', JSON.stringify({ fullName: 'Ananya Verma' }));
    const { unmount } = render(<AuthProvider><SessionStatus /></AuthProvider>);
    act(() => {
      window.dispatchEvent(new Event('medirescue:session-expired'));
    });
    expect(screen.getByText('Signed out')).toBeInTheDocument();
    unmount();
  });

});
