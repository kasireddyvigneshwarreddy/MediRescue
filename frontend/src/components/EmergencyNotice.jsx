import { PhoneCall, ShieldAlert } from 'lucide-react';

export default function EmergencyNotice() {
  return (
    <aside className="alert alert-error" role="note" aria-label="Medical emergency guidance"
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        <ShieldAlert size={20} aria-hidden="true" />
        <span>
          <strong>Medical emergency?</strong> Call India's national emergency number 112 now. Do not wait for an online response.
        </span>
      </div>
      <a href="tel:112" className="btn btn-danger btn-sm" aria-label="Call emergency number 112">
        <PhoneCall size={14} /> Call 112
      </a>
    </aside>
  );
}
