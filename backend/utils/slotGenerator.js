function toMinutes(timeStr) {
  const [hours, minutes] = String(timeStr).split(':').map(Number);
  return hours * 60 + minutes;
}

function formatHHMM(totalMinutes) {
  const hrs = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const mins = String(totalMinutes % 60).padStart(2, '0');
  return `${hrs}:${mins}`;
}

/**
 * Generates discrete appointment time slots from availability windows
 * and marks slots that already exist in bookedSlots.
 */
export function buildSlotsFromWindows(windows, bookedSlots = []) {
  const bookedSet = new Set(bookedSlots);
  const slotsMap = new Map();

  for (const win of windows) {
    if (win.is_active === false) continue;
    const start = toMinutes(win.start_time);
    const end = toMinutes(win.end_time);
    const step = Number(win.slot_duration_minutes) || 30;

    for (let cursor = start; cursor + step <= end; cursor += step) {
      const label = formatHHMM(cursor);
      if (!slotsMap.has(label)) {
        slotsMap.set(label, {
          time: label,
          available: !bookedSet.has(label),
        });
      }
    }
  }

  return Array.from(slotsMap.values()).sort((a, b) => a.time.localeCompare(b.time));
}
