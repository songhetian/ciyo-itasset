import { describe, it, expect, beforeAll, vi } from 'vitest'
import { buildApp } from '../../app.js'

vi.mock('./repository.js', () => ({
  StatsRepository: vi.fn().mockImplementation(() => ({
    getDeviceTotal: vi.fn(async () => 1286),
    getDeviceCountByStatus: vi.fn(async (status: string) => {
      const counts: Record<string, number> = {
        in_stock: 500,
        in_use: 600,
        maintenance: 86,
        scrapped: 100
      }
      return counts[status] || 0
    }),
    getAccessoryTotal: vi.fn(async () => 350),
    getAccessoryLowStockCount: vi.fn(async () => 15),
    getPendingFailuresCount: vi.fn(async () => 12),
    getProcessingMaintenanceCount: vi.fn(async () => 5),
    getRecentUpgradesCount: vi.fn(async (days: number) => {
      return days === 7 ? 8 : 25
    })
  }))
}))

describe('数据中控', () => {
  let app: Awaited<ReturnType<typeof buildApp>>
  let token: string

  beforeAll(async () => {
    app = await buildApp()
    const t = await app.jwt.sign({ userId: 1, username: 'admin' })
    token = t
  })

  it('获取统计数据', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/stats',
      headers: { Authorization: `Bearer ${token}` }
    })

    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.code).toBe(200)
    expect(body.data.deviceTotal).toBe(1286)
    expect(body.data.deviceByStatus.in_stock).toBe(500)
    expect(body.data.deviceByStatus.in_use).toBe(600)
    expect(body.data.deviceByStatus.maintenance).toBe(86)
    expect(body.data.deviceByStatus.scrapped).toBe(100)
    expect(body.data.accessoryTotal).toBe(350)
    expect(body.data.accessoryLowStock).toBe(15)
    expect(body.data.pendingFailures).toBe(12)
    expect(body.data.processingMaintenance).toBe(5)
    expect(body.data.recentUpgrades7Days).toBe(8)
    expect(body.data.recentUpgrades30Days).toBe(25)
  })

  it('未认证返回401', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/stats'
    })

    expect(response.statusCode).toBe(401)
  })
})
