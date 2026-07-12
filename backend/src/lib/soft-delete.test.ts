import { describe, it, expect } from 'vitest'
import { withSoftDelete, withSystemSoftDelete } from './soft-delete.js'

describe('lib/soft-delete', () => {
  describe('withSoftDelete', () => {
    it('should add deleted=false to existing where clause', () => {
      const result = withSoftDelete({ status: 'active' })
      expect(result).toEqual({ status: 'active', deleted: false })
    })

    it('should work with empty where clause', () => {
      const result = withSoftDelete({})
      expect(result).toEqual({ deleted: false })
    })

    it('should override existing deleted field', () => {
      const result = withSoftDelete({ deleted: true, name: 'test' })
      expect(result).toEqual({ deleted: false, name: 'test' })
    })

    it('should preserve all other fields', () => {
      const where = { id: 1, name: '设备A', status: 'in_stock', category: '笔记本' }
      const result = withSoftDelete(where)
      expect(result).toEqual({ ...where, deleted: false })
    })
  })

  describe('withSystemSoftDelete', () => {
    it('should add delFlag=0 to existing where clause', () => {
      const result = withSystemSoftDelete({ status: '0' })
      expect(result).toEqual({ status: '0', delFlag: '0' })
    })

    it('should work with empty where clause', () => {
      const result = withSystemSoftDelete({})
      expect(result).toEqual({ delFlag: '0' })
    })

    it('should override existing delFlag field', () => {
      const result = withSystemSoftDelete({ delFlag: '2', name: 'test' })
      expect(result).toEqual({ delFlag: '0', name: 'test' })
    })

    it('should preserve all other fields', () => {
      const where = { userId: 1, roleKey: 'admin' }
      const result = withSystemSoftDelete(where)
      expect(result).toEqual({ ...where, delFlag: '0' })
    })
  })
})
