import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { formatDate, slots } from '../../utils/dates';
export default function TrendChart({ readings }) {
  if (!readings.length)
    return (
      <div className="empty-state compact">
        <p>No glucose readings recorded for this period yet.</p>
      </div>
    );
  return (
    <div
      className="trend-chart"
      role="img"
      aria-label="Glucose trend in milligrams per deciliter. Exact values are available in the readings table."
    >
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart
          data={readings}
          margin={{ top: 12, right: 20, left: -15, bottom: 5 }}
        >
          <CartesianGrid
            vertical={false}
            stroke="#e8eeed"
            strokeDasharray="4 5"
          />
          <XAxis
            dataKey="reading_date"
            tickFormatter={(value) => formatDate(value, { year: undefined })}
            axisLine={false}
            tickLine={false}
            minTickGap={45}
            tick={{ fill: '#64748b', fontSize: 11 }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 11 }}
            domain={['auto', 'auto']}
          />
          <Tooltip
            content={({ active, payload }) =>
              active && payload?.length ? (
                <div className="chart-tooltip">
                  <strong>{formatDate(payload[0].payload.reading_date)}</strong>
                  <span>{slots[payload[0].payload.time_slot]}</span>
                  <b>{payload[0].value} mg/dL</b>
                </div>
              ) : null
            }
          />
          <Line
            type="linear"
            dataKey="glucose_value"
            stroke="#0d9488"
            strokeWidth={2.5}
            dot={{ r: 3, strokeWidth: 2, fill: '#fff' }}
            activeDot={{ r: 6 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
