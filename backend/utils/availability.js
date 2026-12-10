const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

function minutes(value) {
  const [hours, mins] = value.split(':').map(Number);
  return hours * 60 + mins;
}

export function validateAvailabilityWindows(windows) {
  if (!Array.isArray(windows) || windows.length === 0 || windows.length > 28) {
    return 'Provide between 1 and 28 availability windows.';
  }

  const byDay = new Map();
  for (const [index, window] of windows.entries()) {
    if (!window || !Number.isInteger(window.dayOfWeek) || window.dayOfWeek < 0 || window.dayOfWeek > 6) {
      return `Window ${index + 1} must use a dayOfWeek value from 0 to 6.`;
    }
    if (!TIME_PATTERN.test(String(window.startTime)) || !TIME_PATTERN.test(String(window.endTime))) {
      return `Window ${index + 1} must use 24-hour HH:MM times.`;
    }
    if (minutes(window.startTime) >= minutes(window.endTime)) {
      return `Window ${index + 1} must end after it starts.`;
    }
    const duration = Number(window.slotDurationMinutes ?? 30);
    if (!Number.isInteger(duration) || duration < 10 || duration > 120) {
      return `Window ${index + 1} slot duration must be between 10 and 120 minutes.`;
    }
    const entries = byDay.get(window.dayOfWeek) || [];
    const nextStart = minutes(window.startTime);
    const nextEnd = minutes(window.endTime);
    if (entries.some((entry) => nextStart < entry.end && nextEnd > entry.start)) {
      return `Availability windows overlap on day ${window.dayOfWeek}.`;
    }
    entries.push({ start: nextStart, end: nextEnd });
    byDay.set(window.dayOfWeek, entries);
  }
  return null;
}
