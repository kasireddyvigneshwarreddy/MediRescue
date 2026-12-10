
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
  CheckCircle,
  XCircle,
  Stethoscope,
} from 'lucide-react';
import { doctorService } from '../services/doctorService';
import ShareButton from '../components/ShareButton';
import CopyButton from '../components/CopyButton';
import MapDirectionsLink from '../components/MapDirectionsLink';
import { getErrorMessage } from '../services/api';

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const formatTime = (time) => {
  if (!time) return 'Not specified';

  const [hours, minutes] = String(time).slice(0, 5).split(':');
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

export default function DoctorDetailPage() {
  const { id } = useParams();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError('');
    setDoctor(null);

    doctorService
      .getById(id)
      .then((data) => {
        if (active) setDoctor(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            getErrorMessage(err, 'Failed to load doctor details.')
          );
        }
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
        <div className="card">
          <div
            className="card-body"
            style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}
          >
            <Stethoscope
              size={38}
              color="var(--color-text-muted)"
              style={{ marginBottom: '0.8rem' }}
            />
            <h2>Unable to Load Doctor Profile</h2>
            <p style={{ color: 'var(--color-text-secondary)' }}>
              {error || 'Doctor not found. Please check the profile and try again.'}
            </p>
            <Link to="/doctors" className="btn btn-outline">
              <ArrowLeft size={16} /> Back to Doctors
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const availability = Array.isArray(doctor.availability)
    ? [...doctor.availability].sort(
        (a, b) => Number(a.day_of_week) - Number(b.day_of_week)
      )
    : [];

  const isAvailable = Boolean(doctor.is_available);

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <Link
            to="/doctors"
            style={{
              color: '#DBEAFE',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              marginBottom: '0.85rem',
              fontSize: '0.9rem',
            }}
          >
            <ArrowLeft size={16} /> Back to Doctors
          </Link>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                <h1>{doctor.full_name}</h1>
                <ShareButton title={doctor.full_name} text={`Doctor profile for ${doctor.full_name} on MediRescue.`} />
              </div>
            <ShareButton title={doctor.full_name} text={`Doctor profile for ${doctor.full_name} on MediRescue.`} />
          </div>
              <p>
                {doctor.specialization} &bull; {doctor.qualifications}
              </p>
            </div>

            {isAvailable ? (
              <Link
                to={`/appointments?hospitalId=${doctor.hospital_id}&doctorId=${doctor.id}`}
                className="btn"
                style={{
                  background: '#FFFFFF',
                  color: '#1677D2',
                  fontWeight: 700,
                }}
              >
                <CalendarCheck size={16} /> Book Appointment
              </Link>
            ) : (
              <button
                type="button"
                className="btn"
                disabled
                style={{
                  background: '#FFFFFF',
                  color: '#777777',
                  opacity: 0.7,
                  cursor: 'not-allowed',
                }}
              >
                <CalendarCheck size={16} /> Booking Unavailable
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <div className="card-body">
              <div
                style={{
                  display: 'flex',
                  gap: '1.25rem',
                  alignItems: 'center',
                  marginBottom: '1.5rem',
                  flexWrap: 'wrap',
                }}
              >
                <img
                  src={doctor.image_url || '/images/doctor-1.svg'}
                  alt={doctor.full_name}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = '/images/doctor-1.svg';
                  }}
                  style={{
                    width: 112,
                    height: 112,
                    borderRadius: 20,
                    border: '1px solid var(--color-border)',
                    objectFit: 'cover',
                  }}
                />

                <div>
                  <div
                    style={{
                      display: 'flex',
                      gap: '0.45rem',
                      flexWrap: 'wrap',
                      marginBottom: '0.45rem',
                    }}
                  >
                    <span className="badge badge-blue">
                      {doctor.specialization}
                    </span>

                    <span
                      className={`badge ${
                        isAvailable ? 'badge-green' : 'badge-red'
                      }`}
                    >
                      {isAvailable
                        ? 'Accepting Bookings'
                        : 'Unavailable'}
                    </span>

                    <span className="badge badge-amber">
                      <Star size={12} fill="currentColor" />
                      {Number(doctor.rating || 4.7).toFixed(1)}
                    </span>
                  </div>

                  <h2 style={{ marginBottom: '0.2rem' }}>
                    {doctor.full_name}
                  </h2>

                  <div
                    style={{
                      color: 'var(--color-text-secondary)',
                      fontSize: '0.92rem',
                    }}
                  >
                    {doctor.qualifications}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '1.5rem',
                  background: isAvailable
                    ? 'rgba(22, 163, 74, 0.08)'
                    : 'rgba(220, 38, 38, 0.08)',
                  color: isAvailable
                    ? 'var(--color-success)'
                    : 'var(--color-danger)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                }}
              >
                {isAvailable ? (
                  <CheckCircle size={18} />
                ) : (
                  <XCircle size={18} />
                )}

                {isAvailable
                  ? 'This doctor is currently accepting appointments.'
                  : 'This doctor is currently not accepting appointments.'}
              </div>

              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.45rem' }}>
                Clinical Biography
              </h3>

              <p
                style={{
                  color: 'var(--color-text-secondary)',
                  marginBottom: '1.5rem',
                  lineHeight: 1.7,
                }}
              >
                {doctor.bio ||
                  'Experienced specialist offering outpatient consultations and patient-focused care.'}
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '1rem',
                }}
              >
                <div
                  style={{
                    padding: '0.9rem',
                    background: 'var(--color-surface-alt)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    Experience
                  </div>

                  <strong
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      marginTop: 4,
                    }}
                  >
                    <Award size={16} color="#1677D2" />
                    {doctor.experience_years} Years
                  </strong>
                </div>

                <div
                  style={{
                    padding: '0.9rem',
                    background: 'var(--color-surface-alt)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    Consultation Fee
                  </div>

                  <strong
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      marginTop: 4,
                    }}
                  >
                    <IndianRupee size={16} color="#16A34A" />
                    ₹{Number(doctor.consultation_fee || 500).toFixed(0)}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
            }}
          >
            <div className="card">
              <div className="card-body">
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>
                  Hospital Affiliation &amp; Contact
                </h3>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.85rem',
                    fontSize: '0.93rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      gap: '0.6rem',
                      alignItems: 'center',
                    }}
                  >
                    <Building2 size={17} color="#1677D2" />
                    <Link
                      to={`/hospitals/${doctor.hospital_id}`}
                      style={{ fontWeight: 600 }}
                    >
                      {doctor.hospital_name}
                      {doctor.hospital_city
                        ? ` (${doctor.hospital_city})`
                        : ''}
                    </Link>
                    <MapDirectionsLink address={[doctor.hospital_address, doctor.hospital_city].filter(Boolean).join(', ')} label="Get directions" />
                  </div>

                  {doctor.email && (
                    <div
                      style={{
                        display: 'flex',
                        gap: '0.6rem',
                        alignItems: 'center',
                      }}
                    >
                      <Mail size={17} color="#1677D2" />
                      <a href={`mailto:${doctor.email}`}>
                        {doctor.email}
                      </a>
                      <CopyButton value={doctor.email} label="Copy doctor email address" />
                    </div>
                  )}

                  {doctor.phone && (
                    <div
                      style={{
                        display: 'flex',
                        gap: '0.6rem',
                        alignItems: 'center',
                      }}
                    >
                      <Phone size={17} color="#1677D2" />
                      <a href={`tel:${doctor.phone}`}>
                        {doctor.phone}
                      </a>
                      <CopyButton value={doctor.phone} label="Copy doctor phone number" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <h3
                  style={{
                    fontSize: '1.15rem',
                    marginBottom: '0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                  }}
                >
                  <Clock size={18} color="#1677D2" />
                  Weekly Consultation Schedule
                </h3>

                {availability.length === 0 ? (
                  <div
                    style={{
                      padding: '1rem',
                      background: 'var(--color-surface-alt)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--color-text-secondary)',
                      fontSize: '0.9rem',
                    }}
                  >
                    No weekly consultation slots configured yet.
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.55rem',
                    }}
                  >
                    {availability.map((slot) => (
                      <div
                        key={slot.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '0.75rem',
                          flexWrap: 'wrap',
                          padding: '0.7rem 0.85rem',
                          background: 'var(--color-surface-alt)',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.9rem',
                        }}
                      >
                        <strong>
                          {DAY_NAMES[Number(slot.day_of_week)] ||
                            'Unknown day'}
                        </strong>

                        <span
                          style={{
                            color: 'var(--color-text-secondary)',
                            fontWeight: 500,
                          }}
                        >
                          {formatTime(slot.start_time)} –{' '}
                          {formatTime(slot.end_time)}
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
