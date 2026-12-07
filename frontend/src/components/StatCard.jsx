export default function StatCard({ icon: Icon, label, value, tone = 'blue', hint = '' }) {
  const palette = {
    blue: { bg: '#E8F2FC', color: '#1677D2' },
    green: { bg: '#ECFDF5', color: '#16A34A' },
    amber: { bg: '#FFFBEB', color: '#D97706' },
    red: { bg: '#FEF2F2', color: '#DC2626' },
  }[tone] || { bg: '#E8F2FC', color: '#1677D2' };

  return (
    <div className="card">
      <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div
          style={{
            width: 50,
            height: 50,
            borderRadius: 12,
            background: palette.bg,
            color: palette.color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {Icon && <Icon size={24} />}
        </div>
        <div>
          <div style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
            {label}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.65rem',
              fontWeight: 800,
              color: 'var(--color-text)',
              lineHeight: 1.15,
            }}
          >
            {value}
          </div>
          {hint && (
            <div style={{ fontSize: '0.76rem', color: 'var(--color-text-secondary)', marginTop: 2 }}>
              {hint}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
