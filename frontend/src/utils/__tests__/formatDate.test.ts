import { describe, expect, it, vi } from 'vitest';
import { formatDate, formatDateTime, formatRelativeTime } from '../formatDate';

describe('formatDate', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-11T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should format date to YYYY-MM-DD', () => {
    expect(formatDate('2026-07-11T12:00:00Z')).toBe('2026-07-11');
  });

  it('should format date with custom format', () => {
    expect(formatDate('2026-07-11T12:00:00Z', 'YYYY/MM/DD')).toBe('2026/07/11');
  });

  it('should return "-" for null/undefined/empty input', () => {
    expect(formatDate(null)).toBe('-');
    expect(formatDate(undefined)).toBe('-');
    expect(formatDate('')).toBe('-');
  });

  it('should handle Date object input', () => {
    expect(formatDate(new Date('2026-07-11T12:00:00Z'))).toBe('2026-07-11');
  });
});

describe('formatDateTime', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-11T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should format datetime to YYYY-MM-DD HH:mm', () => {
    expect(formatDateTime('2026-07-11T12:30:45Z')).toBe('2026-07-11 20:30');
  });

  it('should format datetime with seconds', () => {
    expect(formatDateTime('2026-07-11T12:30:45Z', true)).toBe('2026-07-11 20:30:45');
  });

  it('should return "-" for null/undefined/empty input', () => {
    expect(formatDateTime(null)).toBe('-');
    expect(formatDateTime(undefined)).toBe('-');
    expect(formatDateTime('')).toBe('-');
  });
});

describe('formatRelativeTime', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-11T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should show "刚刚" for less than 1 minute', () => {
    expect(formatRelativeTime(new Date(Date.now() - 30 * 1000).toISOString())).toBe('刚刚');
  });

  it('should show minutes for less than 1 hour', () => {
    expect(formatRelativeTime(new Date(Date.now() - 25 * 60 * 1000).toISOString())).toBe('25分钟前');
  });

  it('should show hours for less than 1 day', () => {
    expect(formatRelativeTime(new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString())).toBe('5小时前');
  });

  it('should show days for less than 7 days', () => {
    expect(formatRelativeTime(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString())).toBe('3天前');
  });

  it('should show date for older than 7 days', () => {
    expect(formatRelativeTime(new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString())).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('should return "-" for null/undefined/empty input', () => {
    expect(formatRelativeTime(null)).toBe('-');
    expect(formatRelativeTime(undefined)).toBe('-');
    expect(formatRelativeTime('')).toBe('-');
  });
});
