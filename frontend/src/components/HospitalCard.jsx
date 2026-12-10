import { Link } from 'react-router-dom';
import { ArrowRight, BedDouble, CalendarCheck, MapPin, Phone, Star, Stethoscope } from 'lucide-react';
import EmergencyCallButton from './EmergencyCallButton';
import MapDirectionsLink from './MapDirectionsLink';

export default function HospitalCard({ hospital }) {
  const facilities = Array.isArray(hospital.facilities) ? hospital.facilities : [];

  return (
    <article className="card card-hover" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'relative', background: 'var(--color-primary-soft)' }}>
        <img
          src={hospital.image_url || '/images/hospital-1.svg'}
          alt={hospital.name}
          style={{ width: '100%', height: 192, objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            right: 12,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <span className="badge badge-amber" style={{ background: 'rgba(255, 255, 255, 0.94)', boxShadow: 'var(--shadow-xs)' }}>
            <Star size={12} fill="currentColor" />
            {Number(hospital.rating || 4.5).toFixed(1)}
          </span>
          {hospital.emergency_available && (
            <span className="badge badge-green" style={{ boxShadow: 'var(--shadow-xs)' }}>
              24/7 Emergency
            </span>
          )}
        </div>
      </div>

      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: '0.35rem' }}>{hospital.name}</h3>

        <p
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.38rem',
            fontSize: '0.86rem',
            color: 'var(--color-text-secondary)',
            marginBottom: '0.6rem',
          }}
        >
          <MapPin size={15} color="#1677D2" />
          {hospital.city}, {hospital.state}
        </p>

        <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginBottom: '0.95rem', flex: 1 }}>
          {hospital.description?.slice(0, 115)}
          {hospital.description?.length > 115 ? '...' : ''}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1rem' }}>
          {facilities.slice(0, 3).map((facility) => (
            <span key={facility} className="badge badge-blue">
              {facility}
            </span>
          ))}
          {facilities.length > 3 && (
            <span className="badge" style={{ background: '#F1F5F9', color: '#475569' }}>
              +{facilities.length - 3} more
            </span>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            padding: '0.65rem 0.8rem',
            background: 'var(--color-surface-alt)',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.81rem',
            color: 'var(--color-text-secondary)',
            marginBottom: '1rem',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            <BedDouble size={14} color="#1677D2" /> {hospital.bed_capacity} beds
          </span>
          {hospital.doctor_count !== undefined && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              <Stethoscope size={14} color="#16A34A" /> {hospital.doctor_count} doctors
            </span>
          )}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            <Phone size={14} color="#1677D2" /> {hospital.phone}
          </span>
        </div>

        <div
          style={{
            marginTop: 'auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.6rem',
          }}
        >
          <Link to={`/hospitals/${hospital.id}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
            Details <ArrowRight size={14} />
          </Link>
          <EmergencyCallButton phone={hospital.phone} label="Call" />
          <MapDirectionsLink address={[hospital.address, hospital.city, hospital.state].filter(Boolean).join(', ')} label="Map" />
          <Link to={`/appointments?hospitalId=${hospital.id}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
            <CalendarCheck size={14} /> Book Visit
          </Link>
        </div>
      </div>
    </article>
  );
}
