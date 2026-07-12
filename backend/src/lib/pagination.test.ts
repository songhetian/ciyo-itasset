import { describe, it, expect } from 'vitest'
import { getOffsetPagination, shouldUseCursor } from './pagination.js'

describe('lib/pagination', () => {
  describe('getOffsetPagination', () => {
    it('should return skip=0 and take=pageSize for first page', () => {
      const result = getOffsetPagination({ pageNum: 1, pageSize: 20 })
      expect(result).toEqual({ skip: 0, take: 20 })
    })

    it('should calculate correct skip for second page', () => {
      const result = getOffsetPagination({ pageNum: 2, pageSize: 10 })
      expect(result).toEqual({ skip: 10, take: 10 })
    })

    it('should calculate correct skip for large page numbers', () => {
      const result = getOffsetPagination({ pageNum: 50, pageSize: 20 })
      expect(result).toEqual({ skip: 980, take: 20 })
    })

    it('should handle pageSize of 1', () => {
      const result = getOffsetPagination({ pageNum: 5, pageSize: 1 })
      expect(result).toEqual({ skip: 4, take: 1 })
    })

    it('should handle large pageSize', () => {
      const result = getOffsetPagination({ pageNum: 1, pageSize: 100 })
      expect(result).toEqual({ skip: 0, take: 100 })
    })
  })

  describe('shouldUseCursor', () => {
    it('should return false for small datasets within threshold', () => {
      expect(shouldUseCursor(1, 20)).toBe(false)
      expect(shouldUseCursor(10, 10)).toBe(false)
      expect(shouldUseCursor(50, 20)).toBe(false)
    })

    it('should return true when dataset exceeds 1000 records threshold', () => {
      expect(shouldUseCursor(51, 20)).toBe(true)
      expect(shouldUseCursor(101, 10)).toBe(true)
      expect(shouldUseCursor(1001, 1)).toBe(true)
    })

    it('should return false at exact boundary of 1000', () => {
      expect(shouldUseCursor(50, 20)).toBe(false)
    })

    it('should return true just past boundary', () => {
      expect(shouldUseCursor(51, 20)).toBe(true)
    })
  })
})
