export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <section className="card" role="status" aria-live="polite">
      <div className="card-body" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
        {Icon && <Icon size={38} color="var(--color-text-muted)" aria-hidden="true" style={{ marginBottom: '0.8rem' }} />}
        <h3>{title}</h3>
        <p style={{ color: 'var(--color-text-secondary)' }}>{description}</p>
        {actionLabel && onAction && (
          <button type="button" onClick={onAction} className="btn btn-primary btn-sm">
            {actionLabel}
          </button>
        )}
      </div>
    </section>
  );
}
