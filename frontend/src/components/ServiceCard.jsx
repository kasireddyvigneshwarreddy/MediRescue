import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function ServiceCard({ icon: Icon, title, description, to, badge = '' }) {
  return (
    <Link
      to={to}
      className="card card-hover"
      style={{
        color: 'inherit',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          height: 4,
          background: 'linear-gradient(90deg, var(--color-primary) 0%, #38BDF8 100%)',
        }}
      />
      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: 12,
              background: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {Icon && <Icon size={24} />}
          </div>
          {badge && <span className="badge badge-blue">{badge}</span>}
        </div>
        <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '0.45rem' }}>{title}</h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginBottom: '1.1rem', flex: 1 }}>
          {description}
        </p>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            fontSize: '0.86rem',
            fontWeight: 700,
            color: 'var(--color-primary)',
          }}
        >
          Explore Service <ArrowRight size={14} />
        </span>
      </div>
    </Link>
  );
}
