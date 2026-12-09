import { describe, expect, test } from 'vitest';
import { calendarDays, isCalendarDate, shiftDate } from '../src/utils/dates';
import { buildReadingsCsv } from '../src/utils/export';
import { filterChartReadings } from '../src/utils/charts';

describe('calendar navigation', () => {
  test('crosses year and leap-day boundaries without shifting the selected day', () => {
    expect(shiftDate('2025-01-01', -1)).toBe('2024-12-31');
    expect(shiftDate('2024-03-01', -1)).toBe('2024-02-29');
    expect(calendarDays('2024-03-03', 4)).toEqual([
      '2024-02-29',
      '2024-03-01',
      '2024-03-02',
      '2024-03-03',
    ]);
  });
  test('rejects impossible or unsupported calendar dates', () => {
    expect(isCalendarDate('2024-02-29')).toBe(true);
    for (const value of [
      '2023-02-29',
      '2024-02-30',
      '',
      '2024-2-1',
      '1800-01-01',
    ])
      expect(isCalendarDate(value)).toBe(false);
  });
});

describe('reading CSV export', () => {
  test('exports actual date-only values, readable slots and exact glucose numbers', () => {
    expect(
      buildReadingsCsv([
        {
          reading_date: '2024-02-29',
          time_slot: 'after_lunch',
          glucose_value: 125,
        },
      ]),
    ).toBe(
      '"Date","Time slot","Glucose (mg/dL)"\r\n"2024-02-29","After lunch","125"\r\n',
    );
  });
  test('exports headers for an empty result and guards spreadsheet formulas', () => {
    expect(buildReadingsCsv([]).split('\r\n')).toHaveLength(2);
    expect(
      buildReadingsCsv([
        {
          reading_date: '=unsafe',
          time_slot: 'morning_fasting',
          glucose_value: 100,
        },
      ]),
    ).toContain('"\'=unsafe"');
  });
});

describe('chart selections', () => {
  const readings = [
    {
      id: 1,
      reading_date: '2024-02-29',
      time_slot: 'after_lunch',
      glucose_value: 120,
    },
    {
      id: 2,
      reading_date: '2024-03-01',
      time_slot: 'after_dinner',
      glucose_value: 130,
    },
    {
      id: 3,
      reading_date: '2024-03-01',
      time_slot: 'morning_fasting',
      glucose_value: 100,
    },
    {
      id: 4,
      reading_date: '2024-03-07',
      time_slot: 'morning_fasting',
      glucose_value: 110,
    },
    {
      id: 5,
      reading_date: '2024-03-08',
      time_slot: 'morning_fasting',
      glucose_value: 115,
    },
  ];
  test('uses inclusive seven-day windows and chronological slot order', () => {
    expect(
      filterChartReadings(readings, '2024-03-07', '7').map(({ id }) => id),
    ).toEqual([3, 2, 4]);
    expect(readings[1].id).toBe(2);
  });
  test('filters months and slots without fabricating missing readings', () => {
    expect(
      filterChartReadings(
        readings,
        '2024-03-07',
        'month',
        'morning_fasting',
      ).map(({ id }) => id),
    ).toEqual([3, 4]);
    expect(filterChartReadings(readings, '2024-03-07', '30')).toHaveLength(4);
    expect(
      filterChartReadings(readings, '2024-03-07', '7', 'after_breakfast'),
    ).toEqual([]);
  });
});
