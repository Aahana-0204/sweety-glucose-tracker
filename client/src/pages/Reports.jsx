import { useOutletContext, useSearchParams } from 'react-router-dom';
import { CalendarDays, Download } from 'lucide-react';
import { useLoad } from '../hooks/useLoad';
import { reportService } from '../services/reportService';
import { today, formatDate, shiftDate, isCalendarDate } from '../utils/dates';
import { downloadReadings } from '../utils/export';
import Stats from '../components/reports/Stats';
import TrendChart from '../components/reports/TrendChart';
import ReadingTable from '../components/readings/ReadingTable';
import LoadState from '../components/common/LoadState';
import SyncStatus from '../components/common/SyncStatus';
const tabs = [
  ['daily', 'Daily'],
  ['month-to-date', 'Month to date'],
  ['monthly', 'Previous month'],
];
export default function Reports() {
  const { revision, openReading, notify } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('date');
  const date =
    isCalendarDate(requested) && requested <= today() ? requested : today();
  const requestedType = searchParams.get('period');
  const type = tabs.some(([key]) => key === requestedType)
    ? requestedType
    : 'daily';
  const updateSelection = (updates) =>
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        Object.entries(updates).forEach(([key, value]) => next.set(key, value));
        return next;
      },
      { replace: true },
    );
  const setDate = (value) => updateSelection({ date: value });
  const setType = (value) => updateSelection({ period: value });
  const { data, loading, error, updatedAt } = useLoad(
    () => reportService.get(type, date),
    [type, date, revision],
    `${type}:${date}`,
  );
  return (
    <>
      <div className="page-heading report-heading">
        <div>
          <span className="eyebrow">LOOK BACK. SEE YOUR PATTERNS.</span>
          <h1>Your reports</h1>
          <p className="muted">
            A clearer view of the readings you’ve recorded.
          </p>
        </div>
        <div className="report-heading-actions">
          <button
            className="btn secondary"
            disabled={!data?.count}
            onClick={() => {
              try {
                downloadReadings(data.readings, `sweety-${type}-${date}.csv`);
                notify('Your report CSV download has started.');
              } catch {
                notify(
                  'The CSV download could not start. Please try again.',
                  'error',
                );
              }
            }}
          >
            <Download size={16} />
            Export CSV
          </button>
          <label className="report-date">
            Reference date
            <input
              aria-label="Reference date"
              type="date"
              value={date}
              min="1900-01-01"
              max={today()}
              onChange={(e) => {
                if (isCalendarDate(e.target.value) && e.target.value <= today())
                  setDate(e.target.value);
              }}
            />
          </label>
        </div>
      </div>
      <div
        className="quick-report-dates"
        role="group"
        aria-label="Report date shortcuts"
      >
        <span>Jump to</span>
        <button
          aria-pressed={date === today()}
          onClick={() => setDate(today())}
        >
          Today
        </button>
        <button
          aria-pressed={date === shiftDate(today(), -1)}
          onClick={() => setDate(shiftDate(today(), -1))}
        >
          Yesterday
        </button>
      </div>
      <div className="tabs" role="tablist" aria-label="Report period">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            id={`tab-${key}`}
            role="tab"
            aria-controls="report-content"
            aria-selected={type === key}
            className={type === key ? 'active' : ''}
            onClick={() => setType(key)}
            onKeyDown={(event) => {
              if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
                event.preventDefault();
                const index =
                  (tabs.findIndex(([value]) => value === key) +
                    (event.key === 'ArrowRight' ? 1 : 2)) %
                  3;
                setType(tabs[index][0]);
                document.getElementById(`tab-${tabs[index][0]}`).focus();
              }
            }}
            tabIndex={type === key ? 0 : -1}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="report-content" aria-labelledby={`tab-${type}`}>
        <SyncStatus updatedAt={updatedAt} loading={loading} error={error} />
        <LoadState loading={loading && !data} error={error} />
        {data && (
          <>
            <div className="report-period">
              <CalendarDays size={18} />
              <strong>
                {formatDate(data.period.start)}
                {data.period.start !== data.period.end &&
                  ` — ${formatDate(data.period.end)}`}
              </strong>
              <span>
                {type === 'daily'
                  ? 'One day at a time'
                  : type === 'monthly'
                    ? 'Entire previous calendar month'
                    : 'First of the month through your selected date'}
              </span>
            </div>
            <Stats report={data} onEdit={openReading} />
            <section className="panel mt-6">
              <div className="panel-heading">
                <div>
                  <h2>Glucose trend</h2>
                  <p className="muted text-sm">
                    Each point is an actual reading · mg/dL
                  </p>
                </div>
                <span className="chart-key">
                  <i />
                  Glucose
                </span>
              </div>
              <TrendChart
                readings={data.readings}
                anchorDate={date}
                onInspect={openReading}
                onCreate={() =>
                  openReading({
                    reading_date: type === 'monthly' ? data.period.end : date,
                  })
                }
              />
            </section>
            <section className="panel mt-6">
              <div className="panel-heading">
                <div>
                  <h2>
                    {type === 'daily'
                      ? 'Daily slot breakdown'
                      : 'Readings in this period'}
                  </h2>
                  <p className="muted text-sm">
                    {data.count} recorded{' '}
                    {data.count === 1 ? 'reading' : 'readings'}
                  </p>
                </div>
              </div>
              <ReadingTable
                readings={data.readings}
                onEdit={openReading}
                onAdd={() =>
                  openReading({
                    reading_date: type === 'monthly' ? data.period.end : date,
                  })
                }
              />
            </section>
          </>
        )}
      </div>
    </>
  );
}
