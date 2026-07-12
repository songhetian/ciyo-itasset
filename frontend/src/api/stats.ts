import request from '../lib/request';
import type { Result } from '../lib/request';

export interface Stats {
  deviceTotal: number;
  deviceByStatus: {
    in_stock: number;
    in_use: number;
    maintenance: number;
    scrapped: number;
  };
  accessoryTotal: number;
  accessoryLowStock: number;
  pendingFailures: number;
  processingMaintenance: number;
  recentUpgrades7Days: number;
  recentUpgrades30Days: number;
}

export const STATS_API_ENDPOINTS = {
  overview: '/stats',
} as const;

export const statsApi = {
  getOverview(): Promise<Result<Stats>> {
    return request.get<Stats>(STATS_API_ENDPOINTS.overview);
  },
};

export default statsApi;
