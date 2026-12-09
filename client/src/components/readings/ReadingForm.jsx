import { useEffect, useState } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import { readingService } from '../../services/readingService';
import {
  slots,
  today,
  shiftDate,
  isCalendarDate,
  formatDate,
} from '../../utils/dates';
export default function ReadingForm({
  reading,
  onSaved,
  onCancel,
  onBusyChange,
}) {
  const [date, setDate] = useState(reading?.reading_date || today());
  const [slot, setSlot] = useState(reading?.time_slot || 'morning_fasting');
  const [value, setValue] = useState(reading?.glucose_value ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [availability, setAvailability] = useState({
    date: '',
    readings: [],
    loading: false,
    error: '',
  });
  const dayReadings = availability.date === date ? availability.readings : [];
  const otherReadings = dayReadings.filter((item) => item.id !== reading?.id);
  const fullDay = otherReadings.length >= 4;
  const checkingAvailability =
    availability.date === date && availability.loading;
  const validValue =
    /^\d+$/.test(String(value)) && Number(value) >= 40 && Number(value) <= 600;
  useEffect(() => {
    let active = true;
    if (!isCalendarDate(date) || date > today()) return;
    setAvailability({ date, readings: [], loading: true, error: '' });
    readingService
      .list({ date, limit: 4 })
      .then(({ readings }) => {
        if (!active) return;
        setAvailability({ date, readings, loading: false, error: '' });
        const occupied = readings
          .filter((item) => item.id !== reading?.id)
          .map((item) => item.time_slot);
        setSlot((current) =>
          occupied.includes(current)
            ? Object.keys(slots).find((key) => !occupied.includes(key)) ||
              current
            : current,
        );
      })
      .catch(() => {
        if (active)
          setAvailability({
            date,
            readings: [],
            loading: false,
            error:
              'Slot availability could not be loaded. Saving will check again.',
          });
      });
    return () => {
      active = false;
    };
  }, [date, reading?.id]);
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!isCalendarDate(date)) return setError('Please select a valid date.');
    if (date > today()) return setError('Date cannot be in the future.');
    if (!Object.hasOwn(slots, slot))
      return setError('Please select a valid time slot.');
    if (value === '') return setError('Please enter a glucose value.');
    if (
      !/^\d+$/.test(String(value)) ||
      Number(value) < 40 ||
      Number(value) > 600
    )
      return setError('Value must be between 40 and 600 mg/dl.');
    setBusy(true);
    onBusyChange?.(true);
    try {
      const { readings } = await readingService.list({ date, limit: 4 });
      const other = readings.filter((item) => item.id !== reading?.id);
      if (other.length >= 4)
        throw new Error('You can add only 4 readings per day.');
      if (other.some((item) => item.time_slot === slot))
        throw new Error(
          `You already have ${slot === 'morning_fasting' ? 'a' : 'an'} ${slots[slot]} reading for this date.`,
        );
      await readingService.save(
        { reading_date: date, time_slot: slot, glucose_value: Number(value) },
        reading?.id,
      );
      onSaved(
        reading?.id
          ? 'Reading updated successfully.'
          : 'Reading added successfully.',
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }
  return (
    <form onSubmit={submit} noValidate>
      <p className="muted mb-6">
        A small check-in for your daily health journal.
      </p>
      <label>
        Date
        <input
          type="date"
          value={date}
          disabled={busy}
          onChange={(e) => {
            setDate(e.target.value);
            setError('');
          }}
          min="1900-01-01"
          max={today()}
          required
        />
      </label>
      <div
        className="date-shortcuts"
        role="group"
        aria-label="Reading date shortcuts"
      >
        <button
          type="button"
          aria-pressed={date === today()}
          disabled={busy}
          onClick={() => {
            setDate(today());
            setError('');
          }}
        >
          Today
        </button>
        <button
          type="button"
          aria-pressed={date === shiftDate(today(), -1)}
          disabled={busy}
          onClick={() => {
            setDate(shiftDate(today(), -1));
            setError('');
          }}
        >
          Yesterday
        </button>
      </div>
      <div className="slot-field">
        <label htmlFor="reading-slot">Time slot</label>
        <select
          id="reading-slot"
          value={slot}
          disabled={busy}
          onChange={(e) => {
            setSlot(e.target.value);
            setError('');
          }}
        >
          {Object.entries(slots).map(([key, label]) => (
            <option
              value={key}
              key={key}
              disabled={otherReadings.some((item) => item.time_slot === key)}
            >
              {label}
              {otherReadings.some((item) => item.time_slot === key)
                ? ' · recorded'
                : ''}
            </option>
          ))}
        </select>
      </div>
      <div
        className={`availability-note ${fullDay ? 'day-complete' : ''}`}
        role="status"
      >
        {!isCalendarDate(date) || date > today()
          ? 'Choose a valid date on or before today to check slots.'
          : checkingAvailability
            ? 'Checking available time slots…'
            : (availability.date === date ? availability.error : '') ||
              (fullDay
                ? 'All 4 slots are recorded. Choose another date or edit an existing reading.'
                : `${otherReadings.length} ${reading?.id ? 'other slots' : 'of 4 slots'} recorded. Available slots are ready to select.`)}
        {isCalendarDate(date) &&
          date <= today() &&
          !checkingAvailability &&
          !availability.error && (
            <div className="availability-dots" aria-hidden="true">
              {Object.keys(slots).map((key) => (
                <span
                  className={
                    otherReadings.some((item) => item.time_slot === key)
                      ? 'used'
                      : ''
                  }
                  key={key}
                >
                  {otherReadings.some((item) => item.time_slot === key) ? (
                    <Check size={10} />
                  ) : (
                    <i />
                  )}
                </span>
              ))}
            </div>
          )}
      </div>
      <div className="glucose-field">
        <label htmlFor="glucose-value">Glucose value</label>
        <div className="glucose-stepper">
          <button
            type="button"
            className="stepper-button"
            aria-label="Decrease glucose value"
            disabled={!validValue || Number(value) <= 40 || busy}
            onClick={() => {
              setValue(Number(value) - 1);
              setError('');
            }}
          >
            <Minus size={17} />
          </button>
          <div className="unit-input">
            <input
              id="glucose-value"
              type="number"
              inputMode="numeric"
              value={value}
              disabled={busy}
              onChange={(e) => {
                setValue(e.target.value);
                setError('');
              }}
              min="40"
              max="600"
              step="1"
              placeholder="e.g. 110"
              aria-describedby="value-help"
              aria-invalid={value !== '' && !validValue}
              required
            />
            <span aria-hidden="true">mg/dL</span>
          </div>
          <button
            type="button"
            className="stepper-button"
            aria-label="Increase glucose value"
            disabled={!validValue || Number(value) >= 600 || busy}
            onClick={() => {
              setValue(Number(value) + 1);
              setError('');
            }}
          >
            <Plus size={17} />
          </button>
        </div>
      </div>
      <p id="value-help" className="muted text-xs mb-5">
        Enter a whole number between 40 and 600 mg/dL.
      </p>
      <div className="reading-preview">
        <div>
          <span>YOUR ENTRY PREVIEW</span>
          <strong>{slots[slot]}</strong>
          <small>
            {isCalendarDate(date) ? formatDate(date) : 'Select a date'}
          </small>
        </div>
        <div className="preview-value">
          {validValue ? value : '—'}
          <small>mg/dL</small>
        </div>
      </div>
      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}
      <div className="modal-actions">
        <button
          type="button"
          className="btn secondary"
          onClick={onCancel}
          disabled={busy}
        >
          Cancel
        </button>
        <button
          className="btn primary"
          disabled={busy || fullDay || checkingAvailability}
        >
          {busy ? 'Saving…' : 'Save reading'}
        </button>
      </div>
    </form>
  );
}
