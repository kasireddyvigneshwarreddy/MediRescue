export default function SectionHeader({ eyebrow, title, subtitle, align = 'center' }) {
  const isLeft = align === 'left';
  return (
    <div
      className="section-header"
      style={
        isLeft
          ? { textAlign: 'left', margin: '0 0 2rem', maxWidth: '720px' }
          : undefined
      }
    >
      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
      <h2 className="section-title">{title}</h2>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </div>
  );
}
