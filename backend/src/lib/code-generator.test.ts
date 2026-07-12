import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateCode, getNextSequence } from './code-generator.js';
import { prisma } from './prisma.js';

vi.mock('./prisma.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    device: { findFirst: vi.fn(), count: vi.fn() },
    apply: { findFirst: vi.fn(), count: vi.fn() },
    category: { findFirst: vi.fn(), count: vi.fn() },
    model: { findFirst: vi.fn(), count: vi.fn() },
    post: { findFirst: vi.fn(), count: vi.fn() },
    customField: { findFirst: vi.fn(), count: vi.fn() },
    customForm: { findFirst: vi.fn(), count: vi.fn() },
    msgTemplate: { findFirst: vi.fn(), count: vi.fn() },
  },
}));

describe('Code Generator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('generateCode', () => {
    it('should generate code with prefix, date and sequence number', async () => {
      const mockDate = new Date('2026-07-12T10:00:00Z');
      vi.setSystemTime(mockDate);

      vi.mocked(prisma.device.findFirst).mockResolvedValue(null as any);

      const code = await generateCode('device', 'DEV');
      expect(code).toBe('DEV-20260712-0001');
      vi.useRealTimers();
    });

    it('should increment sequence number when same day codes exist', async () => {
      const mockDate = new Date('2026-07-12T10:00:00Z');
      vi.setSystemTime(mockDate);

      vi.mocked(prisma.device.findFirst).mockResolvedValue({
        deviceNo: 'DEV-20260712-0005',
      } as any);

      const code = await generateCode('device', 'DEV');
      expect(code).toBe('DEV-20260712-0006');
      vi.useRealTimers();
    });

    it('should reset sequence number on new day', async () => {
      const mockDate = new Date('2026-07-13T10:00:00Z');
      vi.setSystemTime(mockDate);

      vi.mocked(prisma.device.findFirst).mockResolvedValue(null as any);

      const code = await generateCode('device', 'DEV');
      expect(code).toBe('DEV-20260713-0001');
      vi.useRealTimers();
    });

    it('should handle 4-digit sequence padding', async () => {
      const mockDate = new Date('2026-07-12T10:00:00Z');
      vi.setSystemTime(mockDate);

      vi.mocked(prisma.device.findFirst).mockResolvedValue({
        deviceNo: 'DEV-20260712-0099',
      } as any);

      const code = await generateCode('device', 'DEV');
      expect(code).toBe('DEV-20260712-0100');
      vi.useRealTimers();
    });

    it('should support different entity types', async () => {
      const mockDate = new Date('2026-07-12T10:00:00Z');
      vi.setSystemTime(mockDate);

      vi.mocked(prisma.apply.findFirst).mockResolvedValue(null as any);

      const code = await generateCode('apply', 'APL');
      expect(code).toBe('APL-20260712-0001');
      vi.useRealTimers();
    });

    it('should extract max sequence from existing codes', async () => {
      const mockDate = new Date('2026-07-12T10:00:00Z');
      vi.setSystemTime(mockDate);

      vi.mocked(prisma.device.findFirst).mockResolvedValue({
        deviceNo: 'DEV-20260712-0123',
      } as any);

      const code = await generateCode('device', 'DEV');
      expect(code).toBe('DEV-20260712-0124');
      vi.useRealTimers();
    });

    it('should start from 0001 if existing code has invalid format', async () => {
      const mockDate = new Date('2026-07-12T10:00:00Z');
      vi.setSystemTime(mockDate);

      vi.mocked(prisma.device.findFirst).mockResolvedValue({
        deviceNo: 'INVALID-CODE',
      } as any);

      const code = await generateCode('device', 'DEV');
      expect(code).toBe('DEV-20260712-0001');
      vi.useRealTimers();
    });
  });

  describe('getNextSequence', () => {
    it('should return 1 when no last code', () => {
      const seq = getNextSequence(null, 'DEV');
      expect(seq).toBe(1);
    });

    it('should return 1 when last code has different prefix', () => {
      const seq = getNextSequence('ABC-20260712-0005', 'DEV');
      expect(seq).toBe(1);
    });

    it('should increment sequence from valid code', () => {
      const seq = getNextSequence('DEV-20260712-0005', 'DEV');
      expect(seq).toBe(6);
    });

    it('should handle large sequence numbers', () => {
      const seq = getNextSequence('DEV-20260712-9999', 'DEV');
      expect(seq).toBe(10000);
    });
  });
});
