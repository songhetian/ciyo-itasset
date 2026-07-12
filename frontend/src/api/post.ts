import request from '../lib/request';
import type { Result } from '../lib/request';

export interface Post {
  id: number;
  postCode: string;
  postName: string;
  postSort: number;
  level: number;
  leaderPost: number;
  status: string;
  createTime: string;
  updateTime: string;
  remark: string | null;
}

export interface CreatePostRequest {
  postCode: string;
  postName: string;
  postSort: number;
  level: number;
  leaderPost: number;
  status: string;
  remark?: string;
}

export interface UpdatePostRequest {
  postCode?: string;
  postName?: string;
  postSort?: number;
  level?: number;
  leaderPost?: number;
  status?: string;
  remark?: string;
}

export interface PostQueryParams {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  status?: string;
}

export interface PostListResult {
  list: Post[];
  total: number;
}

export const POST_API_ENDPOINTS = {
  list: '/posts',
  detail: '/posts',
  create: '/posts',
  update: '/posts',
  delete: '/posts',
} as const;

export const postApi = {
  getPosts(params?: PostQueryParams): Promise<Result<PostListResult>> {
    return request.get<PostListResult>(POST_API_ENDPOINTS.list, { params });
  },

  getPostById(id: number): Promise<Result<Post>> {
    return request.get<Post>(`${POST_API_ENDPOINTS.detail}/${id}`);
  },

  createPost(data: CreatePostRequest): Promise<Result<Post>> {
    return request.post<Post>(POST_API_ENDPOINTS.create, data);
  },

  updatePost(id: number, data: UpdatePostRequest): Promise<Result<Post>> {
    return request.put<Post>(`${POST_API_ENDPOINTS.update}/${id}`, data);
  },

  deletePost(id: number): Promise<Result<void>> {
    return request.delete<void>(`${POST_API_ENDPOINTS.delete}/${id}`);
  },
};
