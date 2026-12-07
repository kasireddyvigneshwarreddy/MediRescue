import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';

vi.mock('../services/hospitalService', () => ({
  hospitalService: {
    list: vi.fn().mockResolvedValue([
      {
        id: 1,
        name: 'Sunrise Care Medical Center',
        city: 'Bengaluru',
        state: 'Karnataka',
        description: 'Sample multi-specialty tertiary care facility.',
        facilities: ['24/7 Emergency', 'ICU', 'Cardiology'],
        bed_capacity: 220,
        phone: '+91-80-4100-1001',
        emergency_available: true,
        rating: 4.8,
        image_url: '/images/hospital-1.svg',
      },
    ]),
    getFilters: vi.fn().mockResolvedValue({ cities: ['Bengaluru'], facilities: ['ICU'] }),
  },
}));

vi.mock('../services/doctorService', () => ({
  doctorService: {
    list: vi.fn().mockResolvedValue([
      {
        id: 1,
        hospital_id: 1,
        full_name: 'Dr. Aarav Sharma',
        specialization: 'Cardiology',
        qualifications: 'MBBS, MD, DM',
        experience_years: 14,
        consultation_fee: 900,
        hospital_name: 'Sunrise Care Medical Center',
        hospital_city: 'Bengaluru',
        rating: 4.9,
        is_available: true,
        image_url: '/images/doctor-1.svg',
      },
    ]),
    getSpecializations: vi.fn().mockResolvedValue(['Cardiology']),
  },
}));

function renderRoute(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('MediRescue Routing and Core Pages', () => {
  it('renders Homepage with required headline, CTAs, and featured API items', async () => {
    renderRoute('/');
    expect(screen.getByRole('heading', { name: /Your Health, Our Priority/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Find Hospitals/i })[0]).toHaveAttribute('href', '/hospitals');
    expect(screen.getAllByRole('link', { name: /Book Appointment/i })[0]).toHaveAttribute('href', '/appointments');
    expect(await screen.findByText('Sunrise Care Medical Center')).toBeInTheDocument();
    expect(await screen.findByText('Dr. Aarav Sharma')).toBeInTheDocument();
  });

  it('renders Emergency page with 112 guidance and non-replacement disclaimer', async () => {
    renderRoute('/emergency');
    expect(screen.getByRole('heading', { name: /Emergency Assistance & Helpline 112/i })).toBeInTheDocument();
    expect(screen.getAllByText(/not a replacement for emergency services/i).length).toBeGreaterThan(0);
    expect(await screen.findByText('Sunrise Care Medical Center')).toBeInTheDocument();
  });

  it('renders First Aid page with searchable educational topics', () => {
    renderRoute('/first-aid');
    expect(screen.getByRole('heading', { name: /First Aid Educational Guide/i })).toBeInTheDocument();
    expect(screen.getByText(/Educational Content Disclaimer/i)).toBeInTheDocument();

    const searchInput = screen.getByLabelText(/Search first aid topics/i);
    fireEvent.change(searchInput, { target: { value: 'CPR' } });
    fireEvent.click(screen.getByRole('button', { name: /CPR Awareness/i }));
    expect(screen.getByRole('heading', { name: 'CPR Awareness' })).toBeInTheDocument();
  });
});
