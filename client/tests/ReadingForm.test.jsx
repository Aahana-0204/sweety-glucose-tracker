import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import ReadingForm from '../src/components/readings/ReadingForm';
import { readingService } from '../src/services/readingService';
import { today } from '../src/utils/dates';
vi.mock('../src/services/readingService', () => ({
  readingService: { list: vi.fn(), save: vi.fn() },
}));
beforeEach(() => {
  vi.clearAllMocks();
  readingService.list.mockResolvedValue({ readings: [] });
  readingService.save.mockResolvedValue({});
});
const setup = (reading) => {
  const saved = vi.fn(),
    cancel = vi.fn();
  render(<ReadingForm reading={reading} onSaved={saved} onCancel={cancel} />);
  return { saved, cancel };
};
describe('reading form', () => {
  test('renders labeled date, four slots and glucose field', () => {
    setup();
    expect(screen.getByLabelText('Date')).toHaveValue(today());
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(screen.getByLabelText('Glucose value')).toBeInTheDocument();
  });
  test('requires a glucose value', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Save reading' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a glucose value.',
    );
    expect(readingService.save).not.toHaveBeenCalled();
  });
  test.each(['39', '601', '100.5', '-1'])(
    'rejects invalid value %s',
    async (value) => {
      setup();
      fireEvent.change(screen.getByLabelText('Glucose value'), {
        target: { value },
      });
      await userEvent.click(screen.getByText('Save reading'));
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Value must be between 40 and 600 mg/dl.',
      );
      expect(readingService.save).not.toHaveBeenCalled();
    },
  );
  test.each(['40', '600'])('submits valid boundary %s', async (value) => {
    const { saved } = setup();
    fireEvent.change(screen.getByLabelText('Glucose value'), {
      target: { value },
    });
    await userEvent.click(screen.getByText('Save reading'));
    await waitFor(() =>
      expect(saved).toHaveBeenCalledWith('Reading added successfully.'),
    );
    expect(readingService.save).toHaveBeenCalledWith(
      {
        reading_date: today(),
        time_slot: 'morning_fasting',
        glucose_value: Number(value),
      },
      undefined,
    );
  });
  test('rejects future date before calling API', async () => {
    setup();
    fireEvent.change(screen.getByLabelText('Date'), {
      target: { value: '2999-01-01' },
    });
    fireEvent.change(screen.getByLabelText('Glucose value'), {
      target: { value: '110' },
    });
    await userEvent.click(screen.getByText('Save reading'));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Date cannot be in the future.',
    );
    expect(readingService.save).not.toHaveBeenCalled();
    expect(
      readingService.list.mock.calls.every(
        ([params]) => params.date !== '2999-01-01',
      ),
    ).toBe(true);
  });
  test('shows backend validation errors', async () => {
    setup();
    readingService.save.mockRejectedValue(
      new Error('You can add only 4 readings per day.'),
    );
    fireEvent.change(screen.getByLabelText('Glucose value'), {
      target: { value: '110' },
    });
    await userEvent.click(screen.getByText('Save reading'));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'You can add only 4 readings per day.',
    );
  });
  test('prevents duplicate slots on the frontend', async () => {
    setup();
    readingService.list.mockResolvedValue({
      readings: [{ id: 7, time_slot: 'morning_fasting' }],
    });
    fireEvent.change(screen.getByLabelText('Glucose value'), {
      target: { value: '110' },
    });
    await userEvent.click(screen.getByText('Save reading'));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Morning (fasting)',
    );
    expect(readingService.save).not.toHaveBeenCalled();
  });
  test('prevents fifth daily reading on the frontend', async () => {
    setup();
    readingService.list.mockResolvedValue({
      readings: [
        'morning_fasting',
        'after_breakfast',
        'after_lunch',
        'after_dinner',
      ].map((time_slot, id) => ({ id, time_slot })),
    });
    fireEvent.change(screen.getByLabelText('Glucose value'), {
      target: { value: '110' },
    });
    await userEvent.click(screen.getByText('Save reading'));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'You can add only 4 readings per day.',
    );
  });
  test('allows editing its own slot and sends the reading ID', async () => {
    const reading = {
      id: 8,
      reading_date: '2024-03-15',
      time_slot: 'after_lunch',
      glucose_value: 120,
    };
    const { saved } = setup(reading);
    readingService.list.mockResolvedValue({ readings: [reading] });
    fireEvent.change(screen.getByLabelText('Glucose value'), {
      target: { value: '130' },
    });
    await userEvent.click(screen.getByText('Save reading'));
    await waitFor(() =>
      expect(saved).toHaveBeenCalledWith('Reading updated successfully.'),
    );
    expect(readingService.save).toHaveBeenCalledWith(
      {
        reading_date: '2024-03-15',
        time_slot: 'after_lunch',
        glucose_value: 130,
      },
      8,
    );
  });
  test('supports cancel without mutation', async () => {
    const { cancel } = setup();
    await userEvent.click(screen.getByText('Cancel'));
    expect(cancel).toHaveBeenCalledOnce();
    expect(readingService.save).not.toHaveBeenCalled();
  });
  test('marks occupied slots and automatically selects an available one', async () => {
    readingService.list.mockResolvedValue({
      readings: [{ id: 1, time_slot: 'morning_fasting' }],
    });
    setup();
    await waitFor(() =>
      expect(
        screen.getByRole('option', { name: 'Morning (fasting) · recorded' }),
      ).toBeDisabled(),
    );
    expect(screen.getByLabelText('Time slot')).toHaveValue('after_breakfast');
  });
  test('clearly disables adding when the selected day is complete', async () => {
    readingService.list.mockResolvedValue({
      readings: [
        'morning_fasting',
        'after_breakfast',
        'after_lunch',
        'after_dinner',
      ].map((time_slot, id) => ({ id, time_slot })),
    });
    setup();
    await screen.findByText(/All 4 slots are recorded/);
    expect(screen.getByRole('button', { name: 'Save reading' })).toBeDisabled();
  });
  test('value controls respect the assignment boundaries', async () => {
    setup();
    fireEvent.change(screen.getByLabelText('Glucose value'), {
      target: { value: '40' },
    });
    expect(
      screen.getByRole('button', { name: 'Decrease glucose value' }),
    ).toBeDisabled();
    await userEvent.click(
      screen.getByRole('button', { name: 'Increase glucose value' }),
    );
    expect(screen.getByLabelText('Glucose value')).toHaveValue(41);
    fireEvent.change(screen.getByLabelText('Glucose value'), {
      target: { value: '600' },
    });
    expect(
      screen.getByRole('button', { name: 'Increase glucose value' }),
    ).toBeDisabled();
  });
});
