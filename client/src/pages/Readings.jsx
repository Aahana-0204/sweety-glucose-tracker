import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { readingService } from '../services/readingService';
import { useLoad } from '../hooks/useLoad';
import { today, formatDate, slots } from '../utils/dates';
import { downloadReadings } from '../utils/export';
import ReadingTable from '../components/readings/ReadingTable';
import Modal from '../components/common/Modal';
import LoadState from '../components/common/LoadState';
import SyncStatus from '../components/common/SyncStatus';
export default function Readings() {
  const { revision, openReading, refresh, notify } = useOutletContext();
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [slot, setSlot] = useState('');
  const [draftValue, setDraftValue] = useState('');
  const [value, setValue] = useState('');
  const [filterError, setFilterError] = useState('');
  const { data, loading, error, updatedAt } = useLoad(
    () =>
      readingService.list({
        ...(date ? { date } : {}),
        ...(slot ? { slot } : {}),
        ...(value ? { value } : {}),
        page,
        limit: 10,
      }),
    [date, slot, value, page, revision],
    `${date}:${slot}:${value}:${page}`,
  );
  const filtered = Boolean(date || slot || value);
  function clearFilters() {
    setDate('');
    setSlot('');
    setDraftValue('');
    setValue('');
    setPage(1);
    setFilterError('');
  }
  function searchValue(event) {
    event.preventDefault();
    const next = draftValue.trim();
    if (
      next &&
      (!/^\d+$/.test(next) || Number(next) < 40 || Number(next) > 600)
    )
      return setFilterError('Search using a whole number from 40 to 600.');
    setFilterError('');
    setValue(next);
    setPage(1);
  }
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
        <div className="heading-actions">
          <button
            className="btn secondary"
            disabled={!data?.readings.length}
            onClick={() => {
              try {
                downloadReadings(
                  data.readings,
                  `sweety-readings-page-${page}.csv`,
                );
                notify('This page’s CSV download has started.');
              } catch {
                notify(
                  'The CSV download could not start. Please try again.',
                  'error',
                );
              }
            }}
          >
            <Download size={16} />
            Export page
          </button>
          <button className="btn primary" onClick={() => openReading()}>
            <Plus size={18} />
            Add reading
          </button>
        </div>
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
        <div className="history-filter-bar">
          <div className="slot-filter">
            <label htmlFor="history-slot">Filter by slot</label>
            <select
              id="history-slot"
              value={slot}
              onChange={(event) => {
                setSlot(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All time slots</option>
              {Object.entries(slots).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <form className="glucose-search" onSubmit={searchValue} noValidate>
            <label htmlFor="history-value">Find a glucose value</label>
            <div>
              <Search size={15} aria-hidden="true" />
              <input
                id="history-value"
                type="text"
                inputMode="numeric"
                placeholder="e.g. 120 mg/dL"
                value={draftValue}
                onChange={(event) => {
                  setDraftValue(event.target.value);
                  setFilterError('');
                }}
              />
              <button className="btn secondary small" type="submit">
                Search
              </button>
            </div>
          </form>
          {filtered && (
            <button className="text-link clear-filter" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
        {filterError && (
          <div className="filter-error" role="alert">
            {filterError}
          </div>
        )}
        {filtered && (
          <div className="active-filters">
            <SlidersHorizontal size={13} />
            <span>Filtering your entire history</span>
            {date && <span className="filter-chip">{formatDate(date)}</span>}
            {slot && <span className="filter-chip">{slots[slot]}</span>}
            {value && <span className="filter-chip">{value} mg/dL</span>}
          </div>
        )}
        <SyncStatus updatedAt={updatedAt} loading={loading} error={error} />
        <LoadState loading={loading && !data} error={error} />
        {data && (
          <>
            <ReadingTable
              readings={data.readings}
              onEdit={openReading}
              onAdd={() =>
                openReading({
                  reading_date: date || today(),
                  ...(slot ? { time_slot: slot } : {}),
                })
              }
              onDelete={(reading) => {
                setDeleting(reading);
                setDeleteError('');
              }}
              emptyTitle={filtered ? 'No matching readings' : undefined}
              emptyMessage={
                filtered
                  ? 'Try another date, time slot or glucose value, or clear your filters.'
                  : undefined
              }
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
          busy={busy}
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
