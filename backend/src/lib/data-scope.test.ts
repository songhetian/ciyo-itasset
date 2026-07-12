import { describe, it, expect } from 'vitest'
import { hasAllDataScope, getDataScopeWhere, mergeDataScopeWhere } from './data-scope.js'
import type { DataScopeContext } from './data-scope.js'

describe('lib/data-scope', () => {
  describe('hasAllDataScope', () => {
    it('should return true when dataScope is "1" (all data)', () => {
      expect(hasAllDataScope({ userId: 1, dataScope: '1' })).toBe(true)
    })

    it('should return true when dataScope is null', () => {
      expect(hasAllDataScope({ userId: 1, dataScope: null })).toBe(true)
    })

    it('should return true when dataScope is undefined', () => {
      expect(hasAllDataScope({ userId: 1, dataScope: undefined })).toBe(true)
    })

    it('should return false when dataScope is "2" (custom)', () => {
      expect(hasAllDataScope({ userId: 1, dataScope: '2' })).toBe(false)
    })

    it('should return false when dataScope is "3" (own dept)', () => {
      expect(hasAllDataScope({ userId: 1, dataScope: '3' })).toBe(false)
    })

    it('should return false when dataScope is "4" (own dept and below)', () => {
      expect(hasAllDataScope({ userId: 1, dataScope: '4' })).toBe(false)
    })

    it('should return false when dataScope is "5" (self only)', () => {
      expect(hasAllDataScope({ userId: 1, dataScope: '5' })).toBe(false)
    })
  })

  describe('getDataScopeWhere', () => {
    it('should return empty object when user has all data scope', () => {
      const ctx: DataScopeContext = { userId: 1, dataScope: '1' }
      expect(getDataScopeWhere(ctx)).toEqual({})
    })

    it('should return empty object when dataScope is null', () => {
      const ctx: DataScopeContext = { userId: 1, dataScope: null }
      expect(getDataScopeWhere(ctx)).toEqual({})
    })

    it('should return deptId filter for scope "3" (own dept)', () => {
      const ctx: DataScopeContext = { userId: 1, deptId: 5, dataScope: '3' }
      expect(getDataScopeWhere(ctx)).toEqual({ deptId: 5 })
    })

    it('should return deptId filter for scope "4" (own dept and below, simplified)', () => {
      const ctx: DataScopeContext = { userId: 1, deptId: 10, dataScope: '4' }
      expect(getDataScopeWhere(ctx)).toEqual({ deptId: 10 })
    })

    it('should return deptId filter for scope "2" (custom, simplified)', () => {
      const ctx: DataScopeContext = { userId: 1, deptId: 3, dataScope: '2' }
      expect(getDataScopeWhere(ctx)).toEqual({ deptId: 3 })
    })

    it('should return empty object when deptId is null', () => {
      const ctx: DataScopeContext = { userId: 1, deptId: null, dataScope: '3' }
      expect(getDataScopeWhere(ctx)).toEqual({})
    })

    it('should return empty object when deptId is undefined', () => {
      const ctx: DataScopeContext = { userId: 1, deptId: undefined, dataScope: '3' }
      expect(getDataScopeWhere(ctx)).toEqual({})
    })

    it('should use custom deptIdField name', () => {
      const ctx: DataScopeContext = { userId: 1, deptId: 5, dataScope: '3' }
      expect(getDataScopeWhere(ctx, 'departmentId')).toEqual({ departmentId: 5 })
    })

    it('should return empty object for unknown scope with no deptId', () => {
      const ctx: DataScopeContext = { userId: 1, dataScope: '99' }
      expect(getDataScopeWhere(ctx)).toEqual({})
    })
  })

  describe('mergeDataScopeWhere', () => {
    it('should return original where when user has all data scope', () => {
      const ctx: DataScopeContext = { userId: 1, dataScope: '1' }
      const existing = { status: 'active', name: 'test' }
      expect(mergeDataScopeWhere(existing, ctx)).toEqual(existing)
    })

    it('should merge deptId filter into existing where', () => {
      const ctx: DataScopeContext = { userId: 1, deptId: 5, dataScope: '3' }
      const existing = { status: 'active' }
      expect(mergeDataScopeWhere(existing, ctx)).toEqual({ status: 'active', deptId: 5 })
    })

    it('should not modify the original where object', () => {
      const ctx: DataScopeContext = { userId: 1, deptId: 5, dataScope: '3' }
      const existing = { status: 'active' }
      const result = mergeDataScopeWhere(existing, ctx)
      expect(existing).toEqual({ status: 'active' })
      expect(result).not.toBe(existing)
    })

    it('should use custom deptIdField', () => {
      const ctx: DataScopeContext = { userId: 1, deptId: 5, dataScope: '3' }
      const existing = { type: 'device' }
      expect(mergeDataScopeWhere(existing, ctx, 'deptId')).toEqual({ type: 'device', deptId: 5 })
    })
  })
})
