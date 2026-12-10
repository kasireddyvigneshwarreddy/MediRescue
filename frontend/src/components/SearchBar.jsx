import { RefreshCw, Search, X } from 'lucide-react';

/**
 * Reusable search & filter bar for Hospital and Doctor discovery
 * across both Homepage quick search and directory pages.
 */
export default function SearchBar({
  searchId,
  searchLabel,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  selects = [],
  checkbox = null,
  onReset = null,
  onSubmit = null,
  submitLabel = '',
}) {
  const content = (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
        gap: '0.95rem',
        alignItems: 'end',
      }}
    >
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label className="form-label" htmlFor={searchId}>
          {searchLabel}
        </label>
        <div style={{ position: 'relative' }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)',
            }}
          />
          <input
            id={searchId}
            type="text"
            className="form-control"
            style={{ paddingLeft: '2.3rem' }}
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchValue && (
            <button type="button" onClick={() => onSearchChange('')} aria-label="Clear search"
              style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', border: 0, background: 'transparent', color: 'var(--color-text-muted)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {selects.map((sel) => (
        <div key={sel.id} className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor={sel.id}>
            {sel.label}
          </label>
          <select
            id={sel.id}
            className="form-control"
            value={sel.value}
            onChange={(e) => sel.onChange(e.target.value)}
          >
            <option value="">{sel.defaultOption}</option>
            {sel.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      ))}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.65rem',
          flexWrap: 'wrap',
        }}
      >
        {checkbox && (
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              fontSize: '0.88rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={checkbox.checked}
              onChange={(e) => checkbox.onChange(e.target.checked)}
            />
            {checkbox.label}
          </label>
        )}

        <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto' }}>
          {onReset && (
            <button type="button" onClick={onReset} className="btn btn-ghost btn-sm">
              <RefreshCw size={14} /> Reset
            </button>
          )}
          {submitLabel && (
            <button type="submit" className="btn btn-primary btn-sm">
              <Search size={14} /> {submitLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  if (onSubmit) {
    return <form onSubmit={onSubmit}>{content}</form>;
  }
  return content;
}
