import { ArrowUpRight, ArrowDownRight, Activity, Hash } from 'lucide-react';
import { useState } from 'react';
import Modal from '../common/Modal';
import ReadingTable from '../readings/ReadingTable';

export default function Stats({ report, onEdit }) {
  const [detail, setDetail] = useState(null);
  const readings = report.readings || [];
  const selected =
    detail === 'Highest reading'
      ? readings.filter((reading) => reading.glucose_value === report.highest)
      : detail === 'Lowest reading'
        ? readings.filter((reading) => reading.glucose_value === report.lowest)
        : readings;
  return (
    <>
      <div className="stats-grid">
        {[
          ['Highest reading', report.highest, ArrowUpRight, 'peach'],
          ['Lowest reading', report.lowest, ArrowDownRight, 'blue'],
          [
            'Average reading',
            report.average == null ? null : Number(report.average).toFixed(1),
            Activity,
            'teal',
          ],
          ['Total readings', report.count, Hash, 'purple'],
        ].map(([label, value, Icon, color]) => (
          <button
            type="button"
            className="stat-card stat-card-action"
            key={label}
            aria-label={`Inspect ${label.toLowerCase()}`}
            disabled={!readings.length}
            onClick={() => setDetail(label)}
          >
            <div className="flex justify-between items-center">
              <span>{label}</span>
              <span className={`stat-icon ${color}`}>
                <Icon size={18} />
              </span>
            </div>
            <div className="stat-value">
              <span className="value-enter" key={`${label}-${value}`}>
                {value ?? '—'}
              </span>
              <small>{label === 'Total readings' ? 'readings' : 'mg/dL'}</small>
            </div>
            <span className="stat-detail-hint">
              {readings.length
                ? 'View recorded entries →'
                : 'No recorded entries'}
            </span>
          </button>
        ))}
      </div>
      {detail && (
        <Modal title={`${detail} details`} onClose={() => setDetail(null)} wide>
          <p className="muted my-5">
            {!readings.length
              ? 'No saved readings remain in this selected period.'
              : detail === 'Average reading'
                ? `${readings.reduce((sum, reading) => sum + reading.glucose_value, 0)} ÷ ${readings.length} recorded readings = ${Number(report.average).toFixed(1)} mg/dL (rounded to one decimal). Missing slots are excluded.`
                : detail === 'Total readings'
                  ? `${readings.length} saved readings in this selected period. Missing slots are excluded.`
                  : `${selected.length} ${selected.length === 1 ? 'entry matches' : 'entries match'} the ${detail === 'Highest reading' ? 'highest' : 'lowest'} saved value in this period.`}
          </p>
          <ReadingTable
            readings={selected}
            onEdit={
              onEdit
                ? (reading) => {
                    setDetail(null);
                    onEdit(reading);
                  }
                : undefined
            }
          />
          <div className="modal-actions">
            <button className="btn secondary" onClick={() => setDetail(null)}>
              Close details
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
