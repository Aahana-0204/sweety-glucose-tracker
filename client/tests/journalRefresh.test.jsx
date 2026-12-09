import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { useJournalRefresh } from '../src/hooks/useJournalRefresh';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  localStorage.clear();
});

test('refreshes on focus, external changes and visible polling, and cleans up', () => {
  vi.useFakeTimers();
  const { result, unmount } = renderHook(useJournalRefresh);
  act(() => window.dispatchEvent(new Event('focus')));
  expect(result.current.revision).toBe(1);
  act(() =>
    window.dispatchEvent(new StorageEvent('storage', { key: 'unrelated' })),
  );
  expect(result.current.revision).toBe(1);
  act(() =>
    window.dispatchEvent(
      new StorageEvent('storage', { key: 'sweety-journal-changed' }),
    ),
  );
  expect(result.current.revision).toBe(2);
  act(() => vi.advanceTimersByTime(60000));
  expect(result.current.revision).toBe(3);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

test('does not poll hidden tabs and broadcasts only a change signal', () => {
  vi.useFakeTimers();
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  const { result } = renderHook(useJournalRefresh);
  act(() => vi.advanceTimersByTime(60000));
  expect(result.current.revision).toBe(0);
  act(() => result.current.refresh());
  expect(result.current.revision).toBe(1);
  expect(localStorage.getItem('sweety-journal-changed')).toMatch(/^\d+-0\./);
  expect(localStorage.length).toBe(1);
});

test('refresh remains usable when the browser blocks local storage', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  const { result } = renderHook(useJournalRefresh);
  act(() => result.current.refresh());
  expect(result.current.revision).toBe(1);
});
