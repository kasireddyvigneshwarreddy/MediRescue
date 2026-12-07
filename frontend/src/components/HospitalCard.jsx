import { Link } from 'react-router-dom';
import { BedDouble, MapPin, Phone, Star, ArrowRight } from 'lucide-react';

export default function HospitalCard({ hospital }) {
  const facilities = Array.isArray(hospital.facilities) ? hospital.facilities : [];

  return (
    <article className="card card-hover" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'relative', background: 'var(--color-primary-soft)' }}>
        <img
          src={hospital.image_url || '/images/hospital-1.svg'}
          alt={hospital.name}
          style={{ width: '100%', height: 185, objectFit: 'cover' }}
        />
        {hospital.emergency_available && (
          <span
            className="badge badge-green"
            style={{ position: 'absolute', top: 12, right: 12, boxShadow: 'var(--shadow-xs)' }}
          >
            24/7 Emergency
          </span>
        )}
      </div>

      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.35rem' }}>{hospital.name}</h3>
          <span className="badge badge-amber" style={{ flexShrink: 0 }}>
            <Star size={12} fill="currentColor" />
            {Number(hospital.rating || 4.5).toFixed(1)}
          </span>
        </div>

        <p
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.38rem',
            fontSize: '0.86rem',
            color: 'var(--color-text-secondary)',
            marginBottom: '0.5rem',
          }}
        >
          <MapPin size={15} color="#1677D2" />
          {hospital.city}, {hospital.state}
        </p>

        <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginBottom: '0.9rem' }}>
          {hospital.description?.slice(0, 110)}
          {hospital.description?.length > 110 ? '...' : ''}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1rem' }}>
          {facilities.slice(0, 4).map((facility) => (
            <span key={facility} className="badge badge-blue">
              {facility}
            </span>
          ))}
          {facilities.length > 4 && (
            <span className="badge" style={{ background: '#F1F5F9', color: '#475569' }}>
              +{facilities.length - 4} more
            </span>
          )}
        </div>

        <div
          style={{
            marginTop: 'auto',
            paddingTop: '0.85rem',
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', display: 'flex', gap: '0.8rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              <BedDouble size={14} /> {hospital.bed_capacity} beds
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              <Phone size={14} /> {hospital.phone}
            </span>
          </div>

          <Link to={`/hospitals/${hospital.id}`} className="btn btn-outline btn-sm">
            Details <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
