import { CheckCircle2, Quote, Star } from 'lucide-react';

export default function TestimonialCard({ name, role, quote, rating = 5, tag = 'Sample Story' }) {
  const initials = name
    .split(' ')
    .filter((p) => !p.endsWith('.'))
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <article className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
          <div style={{ display: 'flex', gap: '0.2rem', color: '#F59E0B' }} aria-label={`${rating} out of 5 stars`}>
            {Array.from({ length: rating }).map((_, idx) => (
              <Star key={idx} size={15} fill="currentColor" />
            ))}
          </div>
          <span className="badge badge-green">
            <CheckCircle2 size={12} /> {tag}
          </span>
        </div>

        <Quote size={22} color="#1677D2" style={{ marginBottom: '0.6rem', opacity: 0.6 }} />
        <p style={{ fontSize: '0.94rem', color: 'var(--color-text-secondary)', marginBottom: '1.35rem', flex: 1 }}>
          &ldquo;{quote}&rdquo;
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            paddingTop: '0.9rem',
            borderTop: '1px solid var(--color-border)',
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: 'var(--color-primary-soft)',
              color: 'var(--color-primary)',
              fontWeight: 700,
              fontSize: '0.88rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {initials || 'MR'}
          </div>
          <div>
            <strong style={{ fontSize: '0.93rem', display: 'block' }}>{name}</strong>
            <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{role}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
