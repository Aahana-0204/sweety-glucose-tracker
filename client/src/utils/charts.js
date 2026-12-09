import { shiftDate, slots } from './dates';

export function filterChartReadings(
  readings,
  anchorDate,
  range = 'all',
  slot = 'all',
) {
  const start =
    range === '7'
      ? shiftDate(anchorDate, -6)
      : range === '30'
        ? shiftDate(anchorDate, -29)
        : range === 'month'
          ? `${anchorDate.slice(0, 7)}-01`
          : '1900-01-01';
  const order = Object.keys(slots);
  return readings
    .filter(
      (reading) =>
        reading.reading_date >= start &&
        reading.reading_date <= anchorDate &&
        (slot === 'all' || reading.time_slot === slot),
    )
    .sort(
      (a, b) =>
        a.reading_date.localeCompare(b.reading_date) ||
        order.indexOf(a.time_slot) - order.indexOf(b.time_slot),
    );
}
