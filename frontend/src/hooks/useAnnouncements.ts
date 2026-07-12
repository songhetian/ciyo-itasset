import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { announcementApi } from '../api/announcement';
import type {
  AnnouncementQueryParams,
  CreateAnnouncementRequest,
  UpdateAnnouncementRequest,
} from '../api/announcement';

const ANNOUNCEMENT_QUERY_KEY = 'announcements';

export function useAnnouncements(params?: AnnouncementQueryParams) {
  return useQuery({
    queryKey: [ANNOUNCEMENT_QUERY_KEY, params],
    queryFn: () => announcementApi.getAnnouncements(params),
  });
}

export function useAnnouncementById(id: number | null) {
  return useQuery({
    queryKey: [ANNOUNCEMENT_QUERY_KEY, id],
    queryFn: () => announcementApi.getAnnouncementById(id!),
    enabled: id !== null && id !== undefined,
  });
}

export function useCreateAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAnnouncementRequest) => announcementApi.createAnnouncement(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ANNOUNCEMENT_QUERY_KEY] });
    },
  });
}

export function useUpdateAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateAnnouncementRequest }) =>
      announcementApi.updateAnnouncement(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [ANNOUNCEMENT_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ANNOUNCEMENT_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => announcementApi.deleteAnnouncement(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ANNOUNCEMENT_QUERY_KEY] });
    },
  });
}
