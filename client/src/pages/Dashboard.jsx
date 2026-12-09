import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import {
  Plus,
  ArrowRight,
  Sunrise,
  Coffee,
  Sun,
  Moon,
  Check,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLoad } from '../hooks/useLoad';
import { reportService } from '../services/reportService';
import { readingService } from '../services/readingService';
import {
  slots,
  today,
  formatDate,
  shiftDate,
  calendarDays,
  isCalendarDate,
} from '../utils/dates';
import Stats from '../components/reports/Stats';
import TrendChart from '../components/reports/TrendChart';
import ReadingTable from '../components/readings/ReadingTable';
import LoadState from '../components/common/LoadState';
import SyncStatus from '../components/common/SyncStatus';
const icons = [Sunrise, Coffee, Sun, Moon];
export default function Dashboard() {
  const { user } = useAuth();
  const { revision, openReading } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('date');
  const date =
    isCalendarDate(requested) && requested <= today() ? requested : today();
  const setDate = (value) =>
    setSearchParams(value === today() ? {} : { date: value }, {
      replace: true,
    });
  const isToday = date === today();
  const { data, loading, error, updatedAt } = useLoad(
    () =>
      Promise.all([
        reportService.get('daily', date),
        reportService.get('month-to-date', date),
        reportService.get('monthly', date),
        readingService.list({ limit: 5 }),
      ]),
    [revision, date],
    date,
  );
  const timeline = data ? [...data[2].readings, ...data[1].readings] : [];
  const days = calendarDays(date);
  const dayCounts = Object.fromEntries(
    days.map((day) => [
      day,
      timeline.filter((reading) => reading.reading_date === day).length,
    ]),
  );
  const loggedDays = days.filter((day) => dayCounts[day] > 0).length;
  const nextSlot = data
    ? Object.keys(slots).find(
        (slot) =>
          !data[0].readings.some((reading) => reading.time_slot === slot),
      )
    : undefined;
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">A LITTLE PROGRESS, EVERY DAY</span>
          <h1>
            Hello, {user.name.split(' ')[0]}{' '}
            <span className="greeting-dot">✦</span>
          </h1>
          <p className="muted">Here’s your glucose journal at a glance.</p>
        </div>
        <button
          className="btn primary"
          onClick={() =>
            openReading({
              reading_date: date,
              ...(nextSlot ? { time_slot: nextSlot } : {}),
            })
          }
          title="Add reading (N)"
        >
          <Plus size={18} />
          Add reading
        </button>
      </div>
      <div className="day-browser">
        <div className="day-browser-heading">
          <div>
            <h2>Your daily journal</h2>
            <p>Choose a day to see and update its readings.</p>
          </div>
          <div className="day-navigation">
            <button
              className="icon-button"
              aria-label="Previous day"
              disabled={date <= '1900-01-01'}
              onClick={() => setDate(shiftDate(date, -1))}
            >
              <ChevronLeft size={18} />
            </button>
            <label className="sr-only" htmlFor="dashboard-date">
              Dashboard date
            </label>
            <input
              id="dashboard-date"
              type="date"
              min="1900-01-01"
              max={today()}
              value={date}
              onChange={(event) => {
                if (
                  isCalendarDate(event.target.value) &&
                  event.target.value <= today()
                )
                  setDate(event.target.value);
              }}
            />
            <button
              className="icon-button"
              aria-label="Next day"
              disabled={isToday}
              onClick={() => setDate(shiftDate(date, 1))}
            >
              <ChevronRight size={18} />
            </button>
            {!isToday && (
              <button className="text-link" onClick={() => setDate(today())}>
                Today
              </button>
            )}
          </div>
        </div>
        <div className="day-strip" aria-label="Choose a recent day">
          {days.map((day) => (
            <button
              key={day}
              className={date === day ? 'selected' : ''}
              aria-pressed={date === day}
              aria-label={`View ${formatDate(day)}`}
              disabled={day < '1900-01-01'}
              onClick={() => setDate(day)}
            >
              <span>
                {formatDate(day, {
                  day: undefined,
                  month: undefined,
                  year: undefined,
                  weekday: 'short',
                })}
              </span>
              <strong>{Number(day.slice(-2))}</strong>
              <span
                className="day-dots"
                aria-label={
                  data ? `${dayCounts[day]} of 4 readings` : 'Loading readings'
                }
              >
                {[0, 1, 2, 3].map((index) => (
                  <i
                    key={index}
                    className={index < dayCounts[day] ? 'filled' : ''}
                  />
                ))}
              </span>
            </button>
          ))}
        </div>
      </div>
      <SyncStatus updatedAt={updatedAt} loading={loading} error={error} />
      <LoadState loading={loading && !data} error={error} />
      {data && (
        <>
          <section className="journal-hero">
            <div>
              <span className="eyebrow">
                <Sparkles size={13} />
                {isToday
                  ? 'ONE SMALL CHECK-IN AT A TIME'
                  : 'YOUR RECORD, ONE DAY AT A TIME'}
              </span>
              <h2>
                {!isToday
                  ? 'A look back at your day.'
                  : data[0].count === 4
                    ? 'Your day is fully recorded.'
                    : data[0].count
                      ? 'Keep your daily rhythm going.'
                      : 'Start with one small check-in.'}
              </h2>
              <p>
                {nextSlot
                  ? `${slots[nextSlot]} is the next available slot for ${isToday ? 'today' : formatDate(date)}.`
                  : 'All four slots are recorded. Review your entries whenever you need.'}
              </p>
              {nextSlot ? (
                <button
                  className="hero-action"
                  onClick={() =>
                    openReading({ reading_date: date, time_slot: nextSlot })
                  }
                >
                  Record next slot
                  <Plus size={15} />
                </button>
              ) : (
                <Link className="hero-action" to={`/reports?date=${date}`}>
                  Review daily report
                  <CalendarDays size={15} />
                </Link>
              )}
            </div>
            <div
              className="completion-ring"
              role="progressbar"
              aria-label="Selected day completion"
              aria-valuemin={0}
              aria-valuemax={4}
              aria-valuenow={data[0].count}
            >
              <svg viewBox="0 0 88 88" aria-hidden="true">
                <circle
                  cx="44"
                  cy="44"
                  r="33"
                  fill="none"
                  stroke="#ffffff24"
                  strokeWidth="5"
                />
                <circle
                  className="ring-progress"
                  cx="44"
                  cy="44"
                  r="33"
                  fill="none"
                  stroke="#99e4c6"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={Math.PI * 66}
                  strokeDashoffset={Math.PI * 66 * (1 - data[0].count / 4)}
                />
              </svg>
              <div>
                <strong>
                  {data[0].count}
                  <small>/4</small>
                </strong>
                <span>recorded</span>
              </div>
            </div>
          </section>
          <section className="daily-section">
            <div className="section-heading">
              <div>
                <h2>{isToday ? 'Today’s check-in' : 'Daily check-in'}</h2>
                <p className="muted text-sm">
                  {formatDate(date, { weekday: 'long' })} · Asia/Kolkata
                </p>
              </div>
              <div className="completion">
                <span>
                  <strong>{data[0].count} of 4</strong> readings recorded
                </span>
                <div className="progress-track">
                  <i style={{ width: `${data[0].count * 25}%` }} />
                </div>
              </div>
            </div>
            <div className="slot-grid">
              {Object.entries(slots).map(([key, label], i) => {
                const reading = data[0].readings.find(
                  (item) => item.time_slot === key,
                );
                const Icon = icons[i];
                return (
                  <article
                    className={`slot-card ${reading ? 'recorded' : ''}`}
                    key={key}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`slot-icon slot-color-${i}`}>
                        <Icon size={21} />
                      </span>
                      <span className={`badge ${reading ? 'complete' : ''}`}>
                        {reading ? (
                          <>
                            <Check size={11} />
                            Recorded
                          </>
                        ) : (
                          'Pending'
                        )}
                      </span>
                    </div>
                    <h3>{label}</h3>
                    <div className="slot-value">
                      {reading?.glucose_value ?? '—'}
                      <small>mg/dL</small>
                    </div>
                    <button
                      className="slot-action"
                      onClick={() =>
                        openReading(
                          reading || { time_slot: key, reading_date: date },
                        )
                      }
                    >
                      {reading ? 'Edit reading' : 'Add reading'}
                      <ArrowRight size={14} />
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
          <div className="section-heading summary-heading">
            <h2>{isToday ? 'Today’s summary' : 'Day summary'}</h2>
            <span className="muted text-xs">
              Calculated from your recorded readings
            </span>
          </div>
          <Stats report={data[0]} onEdit={openReading} />
          <div className="dashboard-middle">
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Your glucose, over time</h2>
                  <p className="muted text-sm">
                    Explore your actual readings through {formatDate(date)}.
                  </p>
                </div>
                <span className="chart-key">
                  <i />
                  Glucose <small>mg/dL</small>
                </span>
              </div>
              <TrendChart
                readings={timeline}
                anchorDate={date}
                showRanges
                onInspect={openReading}
                onCreate={() => openReading({ reading_date: date })}
              />
            </section>
            <aside className="rhythm-card">
              <span className="eyebrow">
                {formatDate(days[0])} — {formatDate(date)}
              </span>
              <h2>
                {loggedDays
                  ? `${loggedDays} recorded ${loggedDays === 1 ? 'day' : 'days'}`
                  : 'No readings in these 7 days'}
              </h2>
              <div className="rhythm-total">
                <strong>{loggedDays}</strong>
                <span>
                  of 7 days
                  <br />
                  with a reading
                </span>
              </div>
              <div className="rhythm-bars">
                {days.map((day) => (
                  <button
                    key={day}
                    aria-label={`Review ${formatDate(day)}: ${dayCounts[day]} readings`}
                    disabled={day < '1900-01-01'}
                    onClick={() => setDate(day)}
                  >
                    <span>
                      <i style={{ height: `${dayCounts[day] * 25}%` }} />
                    </span>
                    <small>
                      {formatDate(day, {
                        day: undefined,
                        month: undefined,
                        year: undefined,
                        weekday: 'narrow',
                      })}
                    </small>
                  </button>
                ))}
              </div>
              <p>
                {days.filter((day) => dayCounts[day] === 4).length} complete
                days · {days.reduce((total, day) => total + dayCounts[day], 0)}{' '}
                recorded readings
              </p>
              <Link to={`/reports?date=${date}`}>
                Explore this day’s report
                <ArrowRight size={15} />
              </Link>
            </aside>
          </div>
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Recent readings</h2>
                <p className="muted text-sm">
                  Your latest entries, all in one place.
                </p>
              </div>
              <Link className="text-link" to="/readings">
                View all
                <ArrowRight size={15} />
              </Link>
            </div>
            <ReadingTable
              readings={data[3].readings}
              onEdit={openReading}
              onAdd={() => openReading({ reading_date: date })}
            />
          </section>
        </>
      )}
    </>
  );
}
