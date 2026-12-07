import { Link } from 'react-router-dom';
import { Building2, CalendarCheck, Clock, IndianRupee, Star } from 'lucide-react';

export default function DoctorCard({ doctor }) {
  return (
    <article className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
          <img
            src={doctor.image_url || '/images/doctor-1.svg'}
            alt={doctor.full_name}
            style={{
              width: 74,
              height: 74,
              borderRadius: 16,
              objectFit: 'cover',
              border: '1px solid var(--color-border)',
              flexShrink: 0,
            }}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              <span className="badge badge-blue">{doctor.specialization}</span>
              <span className={`badge ${doctor.is_available ? 'badge-green' : 'badge-red'}`}>
                {doctor.is_available ? 'Available' : 'Unavailable'}
              </span>
            </div>
            <h3 style={{ fontSize: '1.08rem', fontWeight: 700, margin: '0.35rem 0 0.15rem' }}>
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
            gap: '0.55rem',
            padding: '0.75rem',
            background: 'var(--color-surface-alt)',
            borderRadius: 'var(--radius-md)',
            marginBottom: '0.95rem',
            fontSize: '0.84rem',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Clock size={14} color="#1677D2" />
            {doctor.experience_years} yrs exp.
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <IndianRupee size={14} color="#16A34A" />
            ₹{Number(doctor.consultation_fee || 500).toFixed(0)} fee
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', gridColumn: '1 / -1' }}>
            <Building2 size={14} color="#1677D2" />
            {doctor.hospital_name} {doctor.hospital_city ? `(${doctor.hospital_city})` : ''}
          </span>
        </div>

        <div
          style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
          }}
        >
          <span className="badge badge-amber">
            <Star size={12} fill="currentColor" />
            {Number(doctor.rating || 4.7).toFixed(1)}
          </span>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to={`/doctors/${doctor.id}`} className="btn btn-outline btn-sm">
              Profile
            </Link>
            <Link
              to={`/appointments?hospitalId=${doctor.hospital_id}&doctorId=${doctor.id}`}
              className="btn btn-primary btn-sm"
            >
              <CalendarCheck size={14} /> Book
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
