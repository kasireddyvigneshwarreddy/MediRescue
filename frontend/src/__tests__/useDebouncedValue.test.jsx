import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import useDebouncedValue from '../hooks/useDebouncedValue';

describe('useDebouncedValue', () => {
  afterEach(() => vi.useRealTimers());

  it('updates only after the configured delay', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 200), {
      initialProps: { value: 'doctor' },
    });
    expect(result.current).toBe('doctor');
    rerender({ value: 'cardiology' });
    expect(result.current).toBe('doctor');
    act(() => vi.advanceTimersByTime(199));
    expect(result.current).toBe('doctor');
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe('cardiology');
  });

  it('cancels a pending update when the value changes again', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 100), {
      initialProps: { value: 'first' },
    });
    rerender({ value: 'second' });
    act(() => vi.advanceTimersByTime(50));
    rerender({ value: 'third' });
    act(() => vi.advanceTimersByTime(100));
    expect(result.current).toBe('third');
  });
});
