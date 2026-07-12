import type { StatsRepository } from './repository.js'
import type { StatsResponse } from './schema.js'

export class StatsService {
  constructor(private repository: StatsRepository) {}

  async getStats(): Promise<StatsResponse> {
    const [
      deviceTotal,
      inStock,
      inUse,
      maintenance,
      scrapped,
      accessoryTotal,
      accessoryLowStock,
      pendingFailures,
      processingMaintenance,
      recentUpgrades7Days,
      recentUpgrades30Days
    ] = await Promise.all([
      this.repository.getDeviceTotal(),
      this.repository.getDeviceCountByStatus('in_stock'),
      this.repository.getDeviceCountByStatus('in_use'),
      this.repository.getDeviceCountByStatus('maintenance'),
      this.repository.getDeviceCountByStatus('scrapped'),
      this.repository.getAccessoryTotal(),
      this.repository.getAccessoryLowStockCount(),
      this.repository.getPendingFailuresCount(),
      this.repository.getProcessingMaintenanceCount(),
      this.repository.getRecentUpgradesCount(7),
      this.repository.getRecentUpgradesCount(30)
    ])

    return {
      deviceTotal,
      deviceByStatus: {
        in_stock: inStock,
        in_use: inUse,
        maintenance,
        scrapped
      },
      accessoryTotal,
      accessoryLowStock,
      pendingFailures,
      processingMaintenance,
      recentUpgrades7Days,
      recentUpgrades30Days
    }
  }
}
