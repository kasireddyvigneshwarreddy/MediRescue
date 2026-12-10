
import { Link } from 'react-router-dom';
import EmergencyCallButton from './EmergencyCallButton';
import MapDirectionsLink from './MapDirectionsLink';
import {
  Building2,
  CalendarCheck,
  Clock,
  IndianRupee,
  Star,
  User,
  CheckCircle,
  XCircle,
} from 'lucide-react';

export default function DoctorCard({ doctor }) {
  const isAvailable = Boolean(doctor.is_available);

  return (
    <article
      className="card card-hover"
      style={{ display: 'flex', flexDirection: 'column' }}
    >
      <div
        className="card-body"
        style={{ display: 'flex', flexDirection: 'column', flex: 1 }}
      >
        <div
          style={{
            display: 'flex',
            gap: '1rem',
            alignItems: 'flex-start',
            marginBottom: '1rem',
          }}
        >
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <img
              src={doctor.image_url || '/images/doctor-1.svg'}
              alt={doctor.full_name}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = '/images/doctor-1.svg';
              }}
              style={{
                width: 78,
                height: 78,
                borderRadius: 18,
                objectFit: 'cover',
                border: '1px solid var(--color-border)',
              }}
            />

            <span
              title={isAvailable ? 'Accepting bookings' : 'Unavailable'}
              style={{
                position: 'absolute',
                bottom: -2,
                right: -2,
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: isAvailable
                  ? 'var(--color-success)'
                  : 'var(--color-danger)',
                border: '2px solid #FFFFFF',
              }}
            />
          </div>

          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.4rem',
                flexWrap: 'wrap',
              }}
            >
              <span className="badge badge-blue">
                {doctor.specialization}
              </span>

              <span className="badge badge-amber">
                <Star size={12} fill="currentColor" />
                {Number(doctor.rating || 4.7).toFixed(1)}
              </span>
            </div>

            <h3
              style={{
                fontSize: '1.1rem',
                fontWeight: 700,
                margin: '0.4rem 0 0.15rem',
              }}
            >
              {doctor.full_name}
            </h3>

            <div
              style={{
                fontSize: '0.82rem',
                color: 'var(--color-text-muted)',
              }}
            >
              {doctor.qualifications}
            </div>
          </div>
        </div>

        <div
          role="status"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.65rem 0.8rem',
            marginBottom: '1rem',
            borderRadius: 'var(--radius-md)',
            background: isAvailable
              ? 'rgba(22, 163, 74, 0.08)'
              : 'rgba(220, 38, 38, 0.08)',
            color: isAvailable ? 'var(--color-success)' : 'var(--color-danger)',
            fontSize: '0.85rem',
            fontWeight: 600,
          }}
        >
          {isAvailable ? (
            <CheckCircle size={16} />
          ) : (
            <XCircle size={16} />
          )}

          {isAvailable
            ? 'Accepting Appointments'
            : 'Currently Unavailable'}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.6rem',
            padding: '0.8rem',
            background: 'var(--color-surface-alt)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            marginBottom: '1rem',
            fontSize: '0.84rem',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
            }}
          >
            <Clock size={14} color="#1677D2" />
            <strong>{doctor.experience_years}</strong> yrs exp.
          </span>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
            }}
          >
            <IndianRupee size={14} color="#16A34A" />
            <strong>
              ₹{Number(doctor.consultation_fee || 500).toFixed(0)}
            </strong>
            fee
          </span>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              gridColumn: '1 / -1',
            }}
          >
            <Building2 size={14} color="#1677D2" />

            <Link
              to={`/hospitals/${doctor.hospital_id}`}
              style={{
                color: 'var(--color-text-secondary)',
                fontWeight: 500,
              }}
            >
              {doctor.hospital_name}{' '}
              {doctor.hospital_city ? `(${doctor.hospital_city})` : ''}
            </Link>
          </span>
        </div>

        <div
          style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: '0.55rem',
          }}
        >
          <Link
            to={`/doctors/${doctor.id}`}
            className="btn btn-outline btn-sm"
            style={{ flex: 1 }}
          >
            <User size={14} /> Profile
          </Link>
          <EmergencyCallButton phone={doctor.phone} label="Call" />
          <MapDirectionsLink address={[doctor.hospital_address, doctor.hospital_city].filter(Boolean).join(', ')} label="Map" />

          {isAvailable ? (
            <Link
              to={`/appointments?hospitalId=${doctor.hospital_id}&doctorId=${doctor.id}`}
              className="btn btn-primary btn-sm"
              style={{ flex: 1 }}
            >
              <CalendarCheck size={14} /> Book Slot
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled
              aria-label={`Booking unavailable for ${doctor.full_name}`}
              style={{
                flex: 1,
                opacity: 0.55,
                cursor: 'not-allowed',
              }}
            >
              <CalendarCheck size={14} /> Unavailable
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
