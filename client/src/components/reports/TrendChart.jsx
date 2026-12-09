import { useId, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  AreaChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Activity, Layers } from 'lucide-react';
import { formatDate, slots, today } from '../../utils/dates';
import { filterChartReadings } from '../../utils/charts';
import { useReducedMotion } from '../../hooks/useReducedMotion';

function ReadingDot({ cx, cy, payload, radius = 3.5, onInspect }) {
  if (cx == null || cy == null || !payload) return null;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={radius}
      stroke="#0d9488"
      strokeWidth={2}
      fill="white"
      className={onInspect ? 'chart-reading-dot' : undefined}
      role={onInspect ? 'button' : undefined}
      tabIndex={onInspect ? 0 : undefined}
      aria-label={
        onInspect
          ? `Edit chart reading: ${slots[payload.time_slot]}, ${formatDate(payload.reading_date)}, ${payload.glucose_value} mg/dL`
          : undefined
      }
      onClick={onInspect ? () => onInspect(payload) : undefined}
      onKeyDown={
        onInspect
          ? (event) => {
              if (['Enter', ' '].includes(event.key)) {
                event.preventDefault();
                onInspect(payload);
              }
            }
          : undefined
      }
    />
  );
}

export default function TrendChart({
  readings,
  anchorDate = today(),
  showRanges = false,
  onInspect,
  onCreate,
}) {
  const [range, setRange] = useState(showRanges ? '7' : 'all');
  const [slot, setSlot] = useState('all');
  const [view, setView] = useState('line');
  const reducedMotion = useReducedMotion();
  const gradientId = useId().replaceAll(':', '');
  const visible = filterChartReadings(readings, anchorDate, range, slot);
  const chartData = visible.map((reading) => ({
    ...reading,
    pointKey: `${reading.reading_date}:${reading.time_slot}`,
  }));
  const dayTicks = chartData
    .filter(
      (reading, index) =>
        !index || reading.reading_date !== chartData[index - 1].reading_date,
    )
    .map((reading) => reading.pointKey);
  const Chart = view === 'area' ? AreaChart : LineChart;
  const Series = view === 'area' ? Area : Line;
  const dot = ({ cx, cy, payload }) => (
    <ReadingDot
      key={payload?.id}
      cx={cx}
      cy={cy}
      payload={payload}
      onInspect={onInspect}
    />
  );
  return (
    <div className="interactive-chart">
      <div className="chart-toolbar">
        {showRanges && (
          <div className="segmented" role="group" aria-label="Chart range">
            {[
              ['7', '7 days'],
              ['30', '30 days'],
              ['month', 'This month'],
              ['all', '2 months'],
            ].map(([key, label]) => (
              <button
                key={key}
                aria-pressed={range === key}
                onClick={() => setRange(key)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <div className="chart-tools">
          <label className="sr-only" htmlFor={`slot-${gradientId}`}>
            Chart slot filter
          </label>
          <select
            id={`slot-${gradientId}`}
            value={slot}
            onChange={(event) => setSlot(event.target.value)}
          >
            <option value="all">All time slots</option>
            {Object.entries(slots).map(([key, label]) => (
              <option value={key} key={key}>
                {label}
              </option>
            ))}
          </select>
          <div
            className="segmented chart-view"
            role="group"
            aria-label="Chart view"
          >
            <button
              aria-label="Line chart"
              title="Line chart"
              aria-pressed={view === 'line'}
              onClick={() => setView('line')}
            >
              <Activity size={16} />
            </button>
            <button
              aria-label="Area chart"
              title="Area chart"
              aria-pressed={view === 'area'}
              onClick={() => setView('area')}
            >
              <Layers size={16} />
            </button>
          </div>
        </div>
      </div>
      {!visible.length ? (
        <div className="empty-state compact">
          <Activity size={28} />
          <p>
            {readings.length
              ? 'No readings match this chart selection.'
              : 'No glucose readings recorded for this period yet.'}
          </p>
          {!readings.length && onCreate && (
            <button className="btn primary small" onClick={onCreate}>
              Record a reading
            </button>
          )}
          {readings.length > 0 && (
            <button
              className="text-link"
              onClick={() => {
                setRange('all');
                setSlot('all');
              }}
            >
              Show all available readings
            </button>
          )}
        </div>
      ) : (
        <div
          className="trend-chart"
          role="group"
          aria-label="Interactive glucose trend in milligrams per deciliter"
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <Chart
              data={chartData}
              margin={{ top: 12, right: 20, left: -15, bottom: 5 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0d9488" stopOpacity={0.23} />
                  <stop offset="100%" stopColor="#0d9488" stopOpacity={0.015} />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="#e8eeed"
                strokeDasharray="4 5"
              />
              <XAxis
                dataKey="pointKey"
                ticks={dayTicks}
                tickFormatter={(value) =>
                  formatDate(value.slice(0, 10), { year: undefined })
                }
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
                      <strong>
                        {formatDate(payload[0].payload.reading_date)}
                      </strong>
                      <span>{slots[payload[0].payload.time_slot]}</span>
                      <b>{payload[0].value} mg/dL</b>
                      {onInspect && (
                        <small>Select a point to edit its reading</small>
                      )}
                    </div>
                  ) : null
                }
              />
              <Series
                key={`${view}-${range}-${slot}`}
                type="linear"
                dataKey="glucose_value"
                stroke="#0d9488"
                strokeWidth={2.5}
                fill={view === 'area' ? `url(#${gradientId})` : undefined}
                dot={dot}
                activeDot={false}
                isAnimationActive={!reducedMotion}
                animationDuration={450}
              />
            </Chart>
          </ResponsiveContainer>
        </div>
      )}
      <div className="chart-caption" aria-live="polite">
        <span>
          <strong>{visible.length}</strong> actual{' '}
          {visible.length === 1 ? 'reading' : 'readings'}
          {slot !== 'all' ? ` · ${slots[slot]}` : ''}
        </span>
        <span>
          {onInspect && visible.length
            ? 'Select a point to edit'
            : 'Missing readings are left empty'}
        </span>
      </div>
    </div>
  );
}
