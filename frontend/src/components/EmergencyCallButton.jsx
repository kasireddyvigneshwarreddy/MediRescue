import { PhoneCall } from 'lucide-react';

export function getTelephoneHref(phone) {
  if (typeof phone !== 'string') return null;
  const normalized = phone.trim().replace(/[\s().-]/g, '');
  if (!/^\+?\d{7,15}$/.test(normalized)) return null;
  return `tel:${normalized}`;
}

export default function EmergencyCallButton({ phone, label = 'Call hospital', className = 'btn btn-outline btn-sm' }) {
  const href = getTelephoneHref(phone);
  if (!href) return null;

  return (
    <a href={href} className={className} aria-label={label}>
      <PhoneCall size={14} /> {label}
    </a>
  );
}
