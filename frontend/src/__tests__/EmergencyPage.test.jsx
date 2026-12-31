import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { hospitalService } from '../services/hospitalService';
import EmergencyPage from '../pages/EmergencyPage';

vi.mock('../services/hospitalService', () => ({
  hospitalService: { list: vi.fn() },
}));

const hospitals = [
  {
    id: 1,
    name: 'CityCare Hospital',
    address: '12 Lake Road',
    city: 'Guntur',
    phone: '0863-2222222',
    emergency_phone: '0863-2222222',
  },
  {
    id: 2,
    name: 'Green Valley Medical Centre',
    address: '45 Ring Road',
    city: 'Vijayawada',
    phone: '0866-3333333',
    emergency_phone: '0866-3333333',
  },
];

function renderEmergencyPage() {
  return render(
    <MemoryRouter>
      <EmergencyPage />
    </MemoryRouter>
  );
}

describe('EmergencyPage hospital directory search', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    hospitalService.list.mockResolvedValue(hospitals);
  });

  it('loads and displays emergency hospitals', async () => {
    renderEmergencyPage();

    expect(await screen.findByRole('heading', { name: 'CityCare Hospital' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Green Valley Medical Centre' })).toBeInTheDocument();
    expect(hospitalService.list).toHaveBeenCalledWith({ emergencyOnly: 'true' });
  });

  it('filters hospitals by city and address without changing the source list', async () => {
    renderEmergencyPage();
    await screen.findByRole('heading', { name: 'CityCare Hospital' });

    const search = screen.getByRole('searchbox', { name: 'Find an emergency hospital' });
    fireEvent.change(search, { target: { value: 'vijayawada' } });

    expect(screen.getByRole('heading', { name: 'Green Valley Medical Centre' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'CityCare Hospital' })).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'lake road' } });
    expect(screen.getByRole('heading', { name: 'CityCare Hospital' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Green Valley Medical Centre' })).not.toBeInTheDocument();
  });

  it('finds a hospital by its emergency desk phone number', async () => {
    renderEmergencyPage();
    await screen.findByRole('heading', { name: 'CityCare Hospital' });

    fireEvent.change(screen.getByRole('searchbox', { name: 'Find an emergency hospital' }), {
      target: { value: '0866-3333333' },
    });

    expect(screen.getByRole('heading', { name: 'Green Valley Medical Centre' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'CityCare Hospital' })).not.toBeInTheDocument();
  });

  it('shows an error and retries when the emergency directory request fails', async () => {
    hospitalService.list
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce(hospitals);

    renderEmergencyPage();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The emergency hospital directory could not be loaded'
    );
    expect(screen.queryByText(/listings will appear once the backend database is connected/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Retry loading hospitals' }));

    expect(await screen.findByRole('heading', { name: 'CityCare Hospital' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Green Valley Medical Centre' })).toBeInTheDocument();
    expect(hospitalService.list).toHaveBeenCalledTimes(2);
  });

  it('shows a helpful empty state when no hospital matches', async () => {
    renderEmergencyPage();
    await screen.findByRole('heading', { name: 'CityCare Hospital' });

    fireEvent.change(screen.getByRole('searchbox', { name: 'Find an emergency hospital' }), {
      target: { value: 'no-such-city' },
    });

    expect(screen.getByRole('status')).toHaveTextContent(/no emergency hospitals match/i);
    expect(screen.getByText('Showing 0 of 2 emergency hospitals')).toBeInTheDocument();
  });
});
