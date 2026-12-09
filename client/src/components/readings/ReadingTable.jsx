import { Pencil, Trash2, Droplets } from 'lucide-react';
import { slots, formatDate } from '../../utils/dates';
export default function ReadingTable({
  readings,
  onEdit,
  onDelete,
  onAdd,
  emptyTitle = 'Your journal starts here',
  emptyMessage = 'No glucose readings recorded for this period yet.',
}) {
  if (!readings.length)
    return (
      <div className="empty-state">
        <Droplets size={30} />
        <h3>{emptyTitle}</h3>
        <p>{emptyMessage}</p>
        {onAdd && (
          <button className="btn primary small" onClick={onAdd}>
            Record a reading
          </button>
        )}
      </div>
    );
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Time slot</th>
            <th>Glucose value</th>
            {onEdit && <th className="text-right">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {readings.map((reading) => (
            <tr key={reading.id}>
              <td>{formatDate(reading.reading_date)}</td>
              <td>
                <span className={`slot-dot slot-${reading.time_slot}`} />
                {slots[reading.time_slot]}
              </td>
              <td>
                <strong className="reading-value">
                  {reading.glucose_value}
                </strong>
                <span className="muted text-xs ml-2">mg/dL</span>
              </td>
              {onEdit && (
                <td>
                  <div className="table-actions">
                    <button
                      className="icon-button"
                      aria-label={`Edit ${slots[reading.time_slot]} on ${reading.reading_date}`}
                      onClick={() => onEdit(reading)}
                    >
                      <Pencil size={16} />
                    </button>
                    {onDelete && (
                      <button
                        className="icon-button danger"
                        aria-label={`Delete ${slots[reading.time_slot]} on ${reading.reading_date}`}
                        onClick={() => onDelete(reading)}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
