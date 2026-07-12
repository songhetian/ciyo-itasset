import { request } from '@/lib/request'
import type { StatsData } from '@/types'

export async function getStats(): Promise<StatsData> {
  return request.get('/stats')
}