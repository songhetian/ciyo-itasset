import type { PrismaClient } from '@prisma/client'

export class StatsRepository {
  constructor(private prisma: PrismaClient) {}

  async getDeviceTotal(): Promise<number> {
    return this.prisma.device.count({ where: { deleted: false } })
  }

  async getDeviceCountByStatus(status: string): Promise<number> {
    return this.prisma.device.count({
      where: { deleted: false, assetsStatus: status }
    })
  }

  async getAccessoryTotal(): Promise<number> {
    return this.prisma.accessory.count({ where: { deleted: false } })
  }

  async getAccessoryLowStockCount(): Promise<number> {
    return this.prisma.accessory.count({
      where: { deleted: false, quantity: { lt: this.prisma.accessory.fields.minQuantity } }
    })
  }

  async getPendingFailuresCount(): Promise<number> {
    return this.prisma.failure.count({
      where: { deleted: false, status: 'pending' }
    })
  }

  async getProcessingMaintenanceCount(): Promise<number> {
    return this.prisma.maintenance.count({
      where: { deleted: false, status: 'in_progress' }
    })
  }

  async getRecentUpgradesCount(days: number): Promise<number> {
    const since = new Date()
    since.setDate(since.getDate() - days)
    return this.prisma.deviceUpgrade.count({
      where: { deleted: false, createTime: { gte: since } }
    })
  }
}
