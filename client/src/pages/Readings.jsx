import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { readingService } from '../services/readingService';
import { useLoad } from '../hooks/useLoad';
import { today, formatDate, slots } from '../utils/dates';
import ReadingTable from '../components/readings/ReadingTable';
import Modal from '../components/common/Modal';
import LoadState from '../components/common/LoadState';
export default function Readings() {
  const { revision, openReading, refresh } = useOutletContext();
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const { data, loading, error } = useLoad(
    () => readingService.list({ ...(date ? { date } : {}), page, limit: 10 }),
    [date, page, revision],
  );
  async function confirmDelete() {
    setBusy(true);
    setDeleteError('');
    try {
      await readingService.remove(deleting.id);
      setDeleting(null);
      if (data.readings.length === 1 && page > 1) setPage(page - 1);
      refresh('Reading deleted successfully.');
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR PERSONAL RECORD</span>
          <h1>Readings</h1>
          <p className="muted">Little check-ins. All together in one place.</p>
        </div>
        <button className="btn primary" onClick={() => openReading()}>
          <Plus size={18} />
          Add reading
        </button>
      </div>
      <section className="panel">
        <div className="panel-heading readings-toolbar">
          <div>
            <h2>Reading history</h2>
            <p className="muted text-sm">
              Up to four readings a day, in mg/dL.
            </p>
          </div>
          <div className="date-filter">
            <label htmlFor="reading-date">Filter by date</label>
            <input
              id="reading-date"
              type="date"
              value={date}
              min="1900-01-01"
              max={today()}
              onChange={(e) => {
                setDate(e.target.value);
                setPage(1);
              }}
            />
            {date && (
              <button
                className="text-link"
                onClick={() => {
                  setDate('');
                  setPage(1);
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
        <LoadState loading={loading} error={error} />
        {data && (
          <>
            <ReadingTable
              readings={data.readings}
              onEdit={openReading}
              onDelete={(reading) => {
                setDeleting(reading);
                setDeleteError('');
              }}
            />
            <div className="pagination">
              <span>
                {data.pagination.total} readings · Page {page} of{' '}
                {Math.max(1, data.pagination.totalPages)}
              </span>
              <div className="flex gap-2">
                <button
                  className="btn secondary small"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>
                <button
                  className="btn secondary small"
                  disabled={page >= data.pagination.totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
      {deleting && (
        <Modal
          title="Delete this reading?"
          onClose={() => {
            if (!busy) setDeleting(null);
          }}
        >
          <p className="muted my-5">
            This will remove your {slots[deleting.time_slot]} reading of{' '}
            {deleting.glucose_value} mg/dL on{' '}
            {formatDate(deleting.reading_date)}. This action cannot be undone.
          </p>
          {deleteError && (
            <div role="alert" className="alert error">
              {deleteError}
            </div>
          )}
          <div className="modal-actions">
            <button
              className="btn secondary"
              disabled={busy}
              onClick={() => setDeleting(null)}
            >
              Keep reading
            </button>
            <button
              className="btn destructive"
              disabled={busy}
              onClick={confirmDelete}
            >
              {busy ? 'Deleting…' : 'Delete reading'}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
