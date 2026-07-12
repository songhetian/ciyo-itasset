import type { StatsRepository } from './repository.js'
import type { StatsResponse } from './schema.js'
import { DeviceStatus } from '@ciyo/shared'

export class StatsService {
  constructor(private repository: StatsRepository) {}

  async getStats(): Promise<StatsResponse> {
    const [
      deviceTotal,
      inStock,
      inUse,
      repairing,
      scrapped,
      accessoryTotal,
      accessoryLowStock,
      pendingFailures,
      processingMaintenance,
      recentUpgrades7Days,
      recentUpgrades30Days
    ] = await Promise.all([
      this.repository.getDeviceTotal(),
      this.repository.getDeviceCountByStatus(DeviceStatus.IN_STOCK),
      this.repository.getDeviceCountByStatus(DeviceStatus.USING),
      this.repository.getDeviceCountByStatus(DeviceStatus.REPAIRING),
      this.repository.getDeviceCountByStatus(DeviceStatus.SCRAPPED),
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
        [DeviceStatus.IN_STOCK]: inStock,
        [DeviceStatus.USING]: inUse,
        [DeviceStatus.REPAIRING]: repairing,
        [DeviceStatus.SCRAPPED]: scrapped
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
