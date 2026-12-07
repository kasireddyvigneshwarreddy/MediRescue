import { Link } from 'react-router-dom';
import { Building2, CalendarCheck, Clock, IndianRupee, Star, User } from 'lucide-react';

export default function DoctorCard({ doctor }) {
  return (
    <article className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <img
              src={doctor.image_url || '/images/doctor-1.svg'}
              alt={doctor.full_name}
              style={{
                width: 78,
                height: 78,
                borderRadius: 18,
                objectFit: 'cover',
                border: '1px solid var(--color-border)',
              }}
            />
            <span
              title={doctor.is_available ? 'Accepting bookings' : 'Unavailable'}
              style={{
                position: 'absolute',
                bottom: -2,
                right: -2,
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: doctor.is_available ? 'var(--color-success)' : 'var(--color-danger)',
                border: '2px solid #FFFFFF',
              }}
            />
          </div>

          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem', flexWrap: 'wrap' }}>
              <span className="badge badge-blue">{doctor.specialization}</span>
              <span className="badge badge-amber">
                <Star size={12} fill="currentColor" />
                {Number(doctor.rating || 4.7).toFixed(1)}
              </span>
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0.4rem 0 0.15rem' }}>
              {doctor.full_name}
            </h3>
            <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
              {doctor.qualifications}
            </div>
          </div>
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
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Clock size={14} color="#1677D2" />
            <strong>{doctor.experience_years} yrs</strong> exp.
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <IndianRupee size={14} color="#16A34A" />
            <strong>₹{Number(doctor.consultation_fee || 500).toFixed(0)}</strong> fee
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', gridColumn: '1 / -1' }}>
            <Building2 size={14} color="#1677D2" />
            <Link to={`/hospitals/${doctor.hospital_id}`} style={{ color: 'var(--color-text-secondary)', fontWeight: 500 }}>
              {doctor.hospital_name} {doctor.hospital_city ? `(${doctor.hospital_city})` : ''}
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
          <Link to={`/doctors/${doctor.id}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
            <User size={14} /> Profile
          </Link>
          <Link
            to={`/appointments?hospitalId=${doctor.hospital_id}&doctorId=${doctor.id}`}
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
          >
            <CalendarCheck size={14} /> Book Slot
          </Link>
        </div>
      </div>
    </article>
  );
}
