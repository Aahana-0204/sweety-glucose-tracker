import { useState } from 'react';
import { readingService } from '../../services/readingService';
import { slots, today } from '../../utils/dates';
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
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (
      !date ||
      date < '1900-01-01' ||
      Number.isNaN(new Date(`${date}T00:00:00Z`).getTime()) ||
      new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date
    )
      return setError('Please select a valid date.');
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
          onChange={(e) => setDate(e.target.value)}
          min="1900-01-01"
          max={today()}
          required
        />
      </label>
      <label>
        Time slot
        <select value={slot} onChange={(e) => setSlot(e.target.value)}>
          {Object.entries(slots).map(([key, label]) => (
            <option value={key} key={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <div className="glucose-field">
        <label htmlFor="glucose-value">Glucose value</label>
        <div className="unit-input">
          <input
            id="glucose-value"
            type="number"
            inputMode="numeric"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            min="40"
            max="600"
            step="1"
            placeholder="e.g. 110"
            aria-describedby="value-help"
            required
          />
          <span aria-hidden="true">mg/dL</span>
        </div>
      </div>
      <p id="value-help" className="muted text-xs mb-5">
        Enter a whole number between 40 and 600 mg/dL.
      </p>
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
        <button className="btn primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save reading'}
        </button>
      </div>
    </form>
  );
}
