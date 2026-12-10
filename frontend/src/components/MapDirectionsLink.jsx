import { MapPin } from 'lucide-react';

export function buildMapsUrl(address) {
  const query = String(address ?? '').trim();
  if (!query) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export default function MapDirectionsLink({ address, label = 'Directions', className = 'btn btn-outline btn-sm' }) {
  const url = buildMapsUrl(address);
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={className}>
      <MapPin size={14} /> {label}
    </a>
  );
}
