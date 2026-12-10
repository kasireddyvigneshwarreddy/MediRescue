const RULES = [
  { label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { label: 'Contains an uppercase letter', test: (value) => /[A-Z]/.test(value) },
  { label: 'Contains a lowercase letter', test: (value) => /[a-z]/.test(value) },
  { label: 'Contains a number', test: (value) => /\d/.test(value) },
  { label: 'Contains a symbol', test: (value) => /[^A-Za-z0-9]/.test(value) },
];

export function getPasswordStrength(password = '') {
  const passed = RULES.filter((rule) => rule.test(password)).length;
  const label = !password ? 'Not set' : passed <= 2 ? 'Weak' : passed <= 4 ? 'Good' : 'Strong';
  return { passed, total: RULES.length, label, checks: RULES.map((rule) => ({ label: rule.label, passed: rule.test(password) })) };
}

export default function PasswordStrength({ password = '' }) {
  if (!password) return null;
  const result = getPasswordStrength(password);
  const percentage = (result.passed / result.total) * 100;
  return (
    <div aria-live="polite" style={{ marginTop: '0.55rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.35rem' }}>
        <span style={{ color: 'var(--color-text-secondary)' }}>Password strength</span>
        <strong>{result.label}</strong>
      </div>
      <div role="progressbar" aria-label="Password strength" aria-valuemin={0} aria-valuemax={5} aria-valuenow={result.passed}
        style={{ height: 6, borderRadius: 99, background: 'var(--color-surface-alt)', overflow: 'hidden' }}>
        <div style={{ width: `${percentage}%`, height: '100%', background: result.passed <= 2 ? 'var(--color-danger)' : result.passed <= 4 ? 'var(--color-warning)' : 'var(--color-success)' }} />
      </div>
      <ul style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.25rem 0.7rem', listStyle: 'none', padding: 0, margin: '0.5rem 0 0', fontSize: '0.74rem' }}>
        {result.checks.map((check) => (
          <li key={check.label} style={{ color: check.passed ? 'var(--color-success)' : 'var(--color-text-muted)' }}>
            {check.passed ? '✓' : '○'} {check.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
