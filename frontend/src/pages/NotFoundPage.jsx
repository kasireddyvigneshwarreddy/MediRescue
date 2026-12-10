import { Link } from 'react-router-dom';
import { FileQuestion, Home, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 680, textAlign: 'center' }}>
        <div className="card">
          <div className="card-body" style={{ padding: '3rem 1.5rem' }}>
            <FileQuestion size={44} color="var(--color-primary)" aria-hidden="true" style={{ marginBottom: '0.9rem' }} />
            <p className="section-eyebrow">Error 404</p>
            <h1>We couldn't find that page</h1>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
              The link may be outdated or the page may have moved. You can return home or browse healthcare services.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <Link to="/" className="btn btn-primary"><Home size={15} /> Go home</Link>
              <Link to="/services" className="btn btn-outline"><Search size={15} /> Browse services</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
