import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { useLoad } from '../src/hooks/useLoad';

test('keeps the last saved result during a refresh but never shows another date as current', async () => {
  let resolve;
  const loader = vi
    .fn()
    .mockResolvedValueOnce({ count: 2 })
    .mockImplementation(
      () =>
        new Promise((done) => {
          resolve = done;
        }),
    );
  const { result, rerender } = renderHook(
    ({ revision, key }) => useLoad(loader, [revision, key], key),
    { initialProps: { revision: 0, key: '2026-12-09' } },
  );
  await waitFor(() => expect(result.current.data).toEqual({ count: 2 }));
  expect(result.current.updatedAt).toBeInstanceOf(Date);
  rerender({ revision: 1, key: '2026-12-09' });
  expect(result.current.data).toEqual({ count: 2 });
  expect(result.current.loading).toBe(true);
  rerender({ revision: 1, key: '2026-12-08' });
  expect(result.current.data).toBeNull();
  await act(async () => resolve({ count: 4 }));
  expect(result.current.data).toEqual({ count: 4 });
});

test('ignores a late response from the previous selection', async () => {
  const complete = [];
  const loader = () => new Promise((resolve) => complete.push(resolve));
  const { result, rerender } = renderHook(
    ({ key }) => useLoad(loader, [key], key),
    { initialProps: { key: 'first' } },
  );
  rerender({ key: 'second' });
  await act(async () => complete[1]({ value: 120 }));
  await act(async () => complete[0]({ value: 999 }));
  expect(result.current.data).toEqual({ value: 120 });
});
