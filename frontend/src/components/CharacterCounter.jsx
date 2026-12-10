export default function CharacterCounter({ value = '', maxLength, id }) {
  const count = value.length;
  const remaining = Math.max(0, maxLength - count);
  const nearLimit = remaining <= Math.ceil(maxLength * 0.15);
  return (
    <p id={id} className="form-help" aria-live="polite" aria-atomic="true"
      style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '0.78rem', color: nearLimit ? 'var(--color-warning)' : 'var(--color-text-muted)', margin: '0.25rem 0 0' }}>
      {count} / {maxLength} characters
    </p>
  );
}
