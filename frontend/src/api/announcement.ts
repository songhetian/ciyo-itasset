import request from '../lib/request';
import type { Result } from '../lib/request';

export interface Announcement {
  id: number;
  title: string;
  content: string | null;
  priority: string | null;
  msgCategory: string | null;
  sendStatus: string | null;
  sender: string | null;
  sendTime: string | null;
  createTime: string;
  updateTime: string;
  remark: string | null;
}

export interface CreateAnnouncementRequest {
  title: string;
  content?: string;
  priority?: string;
  msgCategory?: string;
  sendStatus?: string;
  sender?: string;
  sendTime?: string;
  remark?: string;
}

export interface UpdateAnnouncementRequest {
  title?: string;
  content?: string;
  priority?: string;
  msgCategory?: string;
  sendStatus?: string;
  sender?: string;
  sendTime?: string;
  remark?: string;
}

export interface AnnouncementQueryParams {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  sendStatus?: string;
  msgCategory?: string;
}

export interface AnnouncementListResult {
  list: Announcement[];
  total: number;
}

export const ANNOUNCEMENT_API_ENDPOINTS = {
  list: '/announcements',
  detail: '/announcements',
  create: '/announcements',
  update: '/announcements',
  delete: '/announcements',
} as const;

export const announcementApi = {
  getAnnouncements(params?: AnnouncementQueryParams): Promise<Result<AnnouncementListResult>> {
    return request.get<AnnouncementListResult>(ANNOUNCEMENT_API_ENDPOINTS.list, { params });
  },

  getAnnouncementById(id: number): Promise<Result<Announcement>> {
    return request.get<Announcement>(`${ANNOUNCEMENT_API_ENDPOINTS.detail}/${id}`);
  },

  createAnnouncement(data: CreateAnnouncementRequest): Promise<Result<Announcement>> {
    return request.post<Announcement>(ANNOUNCEMENT_API_ENDPOINTS.create, data);
  },

  updateAnnouncement(id: number, data: UpdateAnnouncementRequest): Promise<Result<Announcement>> {
    return request.put<Announcement>(`${ANNOUNCEMENT_API_ENDPOINTS.update}/${id}`, data);
  },

  deleteAnnouncement(id: number): Promise<Result<void>> {
    return request.delete<void>(`${ANNOUNCEMENT_API_ENDPOINTS.delete}/${id}`);
  },
};
