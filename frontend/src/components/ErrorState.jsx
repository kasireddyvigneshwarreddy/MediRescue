import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorState({ title = 'Unable to load this information', message, onRetry }) {
  return (
    <section className="card" role="alert">
      <div className="card-body" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
        <AlertTriangle size={36} color="var(--color-danger)" aria-hidden="true" style={{ marginBottom: '0.75rem' }} />
        <h3>{title}</h3>
        <p style={{ color: 'var(--color-text-secondary)' }}>{message}</p>
        {onRetry && (
          <button type="button" className="btn btn-primary btn-sm" onClick={onRetry}>
            <RefreshCw size={14} /> Try again
          </button>
        )}
      </div>
    </section>
  );
}
