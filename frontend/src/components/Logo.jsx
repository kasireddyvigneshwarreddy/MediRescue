export default function Logo({ light = false }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
      <svg width="36" height="36" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect
          width="40"
          height="40"
          rx="11"
          fill={light ? '#FFFFFF' : '#1677D2'}
        />
        <path
          d="M20 9.5C15.8 9.5 11.5 11.4 11.5 11.4V20.5C11.5 25.8 15.2 29.8 20 31.2C24.8 29.8 28.5 25.8 28.5 20.5V11.4C28.5 11.4 24.2 9.5 20 9.5Z"
          fill={light ? '#1677D2' : '#FFFFFF'}
          fillOpacity={light ? '0.12' : '0.18'}
        />
        <rect
          x="17.5"
          y="12.5"
          width="5"
          height="15"
          rx="1.8"
          fill={light ? '#1677D2' : '#FFFFFF'}
        />
        <rect
          x="12.5"
          y="17.5"
          width="15"
          height="5"
          rx="1.8"
          fill={light ? '#1677D2' : '#FFFFFF'}
        />
        <circle cx="31" cy="9" r="4" fill="#16A34A" stroke={light ? '#1677D2' : '#FFFFFF'} strokeWidth="1.5" />
      </svg>
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
        <strong
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.22rem',
            letterSpacing: '-0.02em',
            color: light ? '#FFFFFF' : '#172B4D',
          }}
        >
          Medi<span style={{ color: light ? '#93C5FD' : '#1677D2' }}>Rescue</span>
        </strong>
        <span
          style={{
            fontSize: '0.64rem',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: light ? 'rgba(255,255,255,0.72)' : '#6B7C93',
          }}
        >
          Healthcare Network
        </span>
      </span>
    </span>
  );
}
