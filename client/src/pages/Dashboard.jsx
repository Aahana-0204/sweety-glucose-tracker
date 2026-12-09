import { Link, useOutletContext } from 'react-router-dom';
import {
  Plus,
  ArrowRight,
  Sunrise,
  Coffee,
  Sun,
  Moon,
  Check,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLoad } from '../hooks/useLoad';
import { reportService } from '../services/reportService';
import { readingService } from '../services/readingService';
import { slots, today, formatDate } from '../utils/dates';
import Stats from '../components/reports/Stats';
import TrendChart from '../components/reports/TrendChart';
import ReadingTable from '../components/readings/ReadingTable';
import LoadState from '../components/common/LoadState';
const icons = [Sunrise, Coffee, Sun, Moon];
export default function Dashboard() {
  const { user } = useAuth();
  const { revision, openReading } = useOutletContext();
  const date = today();
  const { data, loading, error } = useLoad(
    () =>
      Promise.all([
        reportService.get('daily', date),
        reportService.get('month-to-date', date),
        readingService.list({ limit: 5 }),
      ]),
    [revision, date],
  );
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
        <button className="btn primary" onClick={() => openReading()}>
          <Plus size={18} />
          Add reading
        </button>
      </div>
      <LoadState loading={loading} error={error} />
      {data && (
        <>
          <section className="daily-section">
            <div className="section-heading">
              <div>
                <h2>Today’s check-in</h2>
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
                      onClick={() => openReading(reading || { time_slot: key })}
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
            <h2>Today’s summary</h2>
            <span className="muted text-xs">
              Calculated from your recorded readings
            </span>
          </div>
          <Stats report={data[0]} />
          <div className="dashboard-middle">
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Your glucose, over time</h2>
                  <p className="muted text-sm">
                    Month to date · {formatDate(date, { day: undefined })}
                  </p>
                </div>
                <span className="chart-key">
                  <i />
                  Glucose <small>mg/dL</small>
                </span>
              </div>
              <TrendChart readings={data[1].readings} />
            </section>
            <aside className="journal-note">
              <div className="note-icon">
                <BookOpen size={23} />
              </div>
              <span className="eyebrow">A MOMENT FOR YOU</span>
              <h2>
                Small habits.
                <br />A clearer picture.
              </h2>
              <p>
                Every reading adds to your story. Keep a consistent record to
                share with your healthcare professional.
              </p>
              <Link to="/reports">
                Explore your reports
                <ArrowRight size={16} />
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
            <ReadingTable readings={data[2].readings} onEdit={openReading} />
          </section>
        </>
      )}
    </>
  );
}
