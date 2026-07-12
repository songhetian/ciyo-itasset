import { useQuery } from '@tanstack/react-query';
import { statsApi } from '../api/stats';

const STATS_QUERY_KEY = 'stats';

export function useStats() {
  return useQuery({
    queryKey: [STATS_QUERY_KEY, 'overview'],
    queryFn: () => statsApi.getOverview(),
  });
}
