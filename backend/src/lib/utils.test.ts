import { describe, it, expect } from 'vitest'
import { serialize, parseId, formatDate } from './utils.js'

describe('lib/utils', () => {
  describe('serialize', () => {
    it('should convert BigInt to string', () => {
      expect(serialize(BigInt(123))).toBe('123')
    })

    it('should recursively serialize objects with BigInt', () => {
      const input = { id: BigInt(1), name: 'test', count: BigInt(2) }
      const result = serialize(input) as Record<string, unknown>
      expect(result.id).toBe('1')
      expect(result.name).toBe('test')
      expect(result.count).toBe('2')
    })

    it('should handle arrays', () => {
      const input = [BigInt(1), BigInt(2), 'three']
      const result = serialize(input) as unknown[]
      expect(result).toEqual(['1', '2', 'three'])
    })

    it('should pass through null, undefined, and primitives', () => {
      expect(serialize(null)).toBeNull()
      expect(serialize(undefined)).toBeUndefined()
      expect(serialize(42)).toBe(42)
      expect(serialize('hello')).toBe('hello')
    })
  })

  describe('parseId', () => {
    it('should parse numeric string to number', () => {
      expect(parseId('42')).toBe(42)
    })

    it('should pass through number input', () => {
      expect(parseId(42)).toBe(42)
    })

    it('should throw on non-numeric string', () => {
      expect(() => parseId('abc')).toThrow()
    })

    it('should throw on zero or negative', () => {
      expect(() => parseId(0)).toThrow()
      expect(() => parseId(-1)).toThrow()
    })
  })

  describe('formatDate', () => {
    it('should format Date object to YYYY-MM-DD', () => {
      const date = new Date('2024-06-15T10:30:00.000Z')
      expect(formatDate(date)).toBe('2024-06-15')
    })

    it('should format date string to YYYY-MM-DD', () => {
      expect(formatDate('2024-06-15T10:30:00.000Z')).toBe('2024-06-15')
    })
  })
})
