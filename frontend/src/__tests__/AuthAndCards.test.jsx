import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import HospitalCard from '../components/HospitalCard';
import DoctorCard from '../components/DoctorCard';

describe('Authentication Forms and Directory Cards', () => {
  it('validates LoginPage email before submitting', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'bad-email' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument();
  });

  it('validates RegisterPage password rules and confirmation mismatch', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <RegisterPage />
        </AuthProvider>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Rohan Kulkarni' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'rohan@test.dev' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'Patient123' } });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), { target: { value: 'Mismatch123' } });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(screen.getByText(/Passwords do not match/i)).toBeInTheDocument();
  });

  it('renders HospitalCard and DoctorCard details accurately', () => {
    render(
      <MemoryRouter>
        <HospitalCard
          hospital={{
            id: 2,
            name: 'GreenValley Multi-Specialty Hospital',
            city: 'Hyderabad',
            state: 'Telangana',
            description: 'Sample regional hospital.',
            facilities: ['24/7 Emergency', 'NICU'],
            bed_capacity: 180,
            phone: '+91-40-2300-2002',
            emergency_available: true,
            rating: 4.7,
            image_url: '/images/hospital-2.svg',
          }}
        />
        <DoctorCard
          doctor={{
            id: 2,
            hospital_id: 2,
            full_name: 'Dr. Priya Nair',
            specialization: 'Pediatrics',
            qualifications: 'MBBS, MD',
            experience_years: 11,
            consultation_fee: 650,
            hospital_name: 'GreenValley Multi-Specialty Hospital',
            hospital_city: 'Hyderabad',
            rating: 4.8,
            is_available: true,
            image_url: '/images/doctor-2.svg',
          }}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('GreenValley Multi-Specialty Hospital')).toBeInTheDocument();
    expect(screen.getByText('Dr. Priya Nair')).toBeInTheDocument();
    expect(screen.getByText('Pediatrics')).toBeInTheDocument();
  });
});
