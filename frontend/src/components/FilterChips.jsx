export default function FilterChips({ options = [], value = '', onChange, label = 'Quick filters' }) {
  if (!options.length) return null;
  return (
    <div aria-label={label} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', margin: '0.75rem 0 1rem' }}>
      <button type="button" className={`btn btn-sm ${value ? 'btn-outline' : 'btn-primary'}`}
        aria-pressed={!value} onClick={() => onChange('')}>
        All
      </button>
      {options.map((option) => (
        <button key={option} type="button"
          className={`btn btn-sm ${value === option ? 'btn-primary' : 'btn-outline'}`}
          aria-pressed={value === option} onClick={() => onChange(option)}>
          {option}
        </button>
      ))}
    </div>
  );
}
