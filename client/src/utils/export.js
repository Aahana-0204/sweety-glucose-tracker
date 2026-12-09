import { slots } from './dates';

function csvCell(value) {
  const text = String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function buildReadingsCsv(readings) {
  const rows = [
    ['Date', 'Time slot', 'Glucose (mg/dL)'],
    ...readings.map((reading) => [
      reading.reading_date,
      slots[reading.time_slot],
      reading.glucose_value,
    ]),
  ];
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

export function downloadReadings(readings, filename) {
  const url = URL.createObjectURL(
    new Blob(['\uFEFF', buildReadingsCsv(readings)], {
      type: 'text/csv;charset=utf-8;',
    }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
