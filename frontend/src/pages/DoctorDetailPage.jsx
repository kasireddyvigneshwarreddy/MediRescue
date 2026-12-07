import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Building2,
  CalendarCheck,
  Clock,
  IndianRupee,
  Mail,
  Phone,
  Star,
} from 'lucide-react';
import { doctorService } from '../services/doctorService';
import { getErrorMessage } from '../services/api';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function DoctorDetailPage() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    doctorService
      .getById(id)
      .then((data) => {
        if (active) setDoctor(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load doctor details.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="spinner-wrap">
        <div className="spinner" />
        <p>Loading doctor profile...</p>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="container section">
        <div className="alert alert-error">{error || 'Doctor not found.'}</div>
        <Link to="/doctors" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Doctors
        </Link>
      </div>
    );
  }

  const availability = Array.isArray(doctor.availability) ? doctor.availability : [];

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <Link to="/doctors" style={{ color: '#DBEAFE', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.85rem', fontSize: '0.9rem' }}>
            <ArrowLeft size={16} /> Back to Doctors
          </Link>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
            <div>
              <h1>{doctor.full_name}</h1>
              <p>
                {doctor.specialization} &bull; {doctor.qualifications}
              </p>
            </div>
            <Link
              to={`/appointments?hospitalId=${doctor.hospital_id}&doctorId=${doctor.id}`}
              className="btn"
              style={{ background: '#FFFFFF', color: '#1677D2', fontWeight: 700 }}
            >
              <CalendarCheck size={16} /> Book Appointment
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <div className="card-body">
              <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                <img
                  src={doctor.image_url || '/images/doctor-1.svg'}
                  alt={doctor.full_name}
                  style={{ width: 112, height: 112, borderRadius: 20, border: '1px solid var(--color-border)' }}
                />
                <div>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                    <span className="badge badge-blue">{doctor.specialization}</span>
                    <span className={`badge ${doctor.is_available ? 'badge-green' : 'badge-red'}`}>
                      {doctor.is_available ? 'Accepting Bookings' : 'Unavailable'}
                    </span>
                    <span className="badge badge-amber">
                      <Star size={12} fill="currentColor" /> {Number(doctor.rating || 4.7).toFixed(1)}
                    </span>
                  </div>
                  <h2 style={{ marginBottom: '0.2rem' }}>{doctor.full_name}</h2>
                  <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                    {doctor.qualifications}
                  </div>
                </div>
              </div>

              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.45rem' }}>Clinical Biography</h3>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
                {doctor.bio || 'Experienced specialist offering outpatient consultations and patient-focused care.'}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ padding: '0.9rem', background: 'var(--color-surface-alt)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Experience</div>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginTop: 4 }}>
                    <Award size={16} color="#1677D2" /> {doctor.experience_years} Years
                  </strong>
                </div>
                <div style={{ padding: '0.9rem', background: 'var(--color-surface-alt)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Consultation Fee</div>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginTop: 4 }}>
                    <IndianRupee size={16} color="#16A34A" /> ₹{Number(doctor.consultation_fee || 500).toFixed(0)}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card">
              <div className="card-body">
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>Hospital Affiliation &amp; Contact</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.93rem' }}>
                  <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                    <Building2 size={17} color="#1677D2" />
                    <Link to={`/hospitals/${doctor.hospital_id}`} style={{ fontWeight: 600 }}>
                      {doctor.hospital_name} ({doctor.hospital_city})
                    </Link>
                  </div>
                  <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', color: 'var(--color-text-secondary)' }}>
                    <Mail size={17} color="#1677D2" />
                    <span>{doctor.email}</span>
                  </div>
                  {doctor.phone && (
                    <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', color: 'var(--color-text-secondary)' }}>
                      <Phone size={17} color="#1677D2" />
                      <span>{doctor.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Clock size={18} color="#1677D2" /> Weekly Consultation Schedule (Sample)
                </h3>
                {availability.length === 0 ? (
                  <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>No weekly slots configured yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {availability.map((slot) => (
                      <div
                        key={slot.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          padding: '0.55rem 0.85rem',
                          background: 'var(--color-surface-alt)',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.9rem',
                        }}
                      >
                        <strong>{DAY_NAMES[slot.day_of_week]}</strong>
                        <span style={{ color: 'var(--color-text-secondary)' }}>
                          {String(slot.start_time).slice(0, 5)} – {String(slot.end_time).slice(0, 5)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
