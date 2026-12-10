import { getLocalIsoDate } from '../utils/date';

export function getDateRangePreset(preset, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (preset === 'all') return { dateFrom: '', dateTo: '' };
  const days = preset === 'today' ? 0 : preset === 'week' ? 6 : 29;
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + days);
  return { dateFrom: getLocalIsoDate(start), dateTo: getLocalIsoDate(end) };
}

export default function DateRangePresets({ onChange }) {
  const presets = [
    ['today', 'Today'],
    ['week', 'Next 7 days'],
    ['month', 'Next 30 days'],
    ['all', 'All dates'],
  ];
  return (
    <div aria-label="Appointment date presets" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', margin: '0.5rem 0 0.85rem' }}>
      {presets.map(([value, label]) => (
        <button key={value} type="button" className="btn btn-outline btn-sm"
          onClick={() => onChange(getDateRangePreset(value))}>
          {label}
        </button>
      ))}
    </div>
  );
}
