import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { postApi } from '../api/post';
import type { PostQueryParams, CreatePostRequest, UpdatePostRequest } from '../api/post';

const POST_QUERY_KEY = 'posts';

export function usePosts(params?: PostQueryParams) {
  return useQuery({
    queryKey: [POST_QUERY_KEY, params],
    queryFn: () => postApi.getPosts(params),
  });
}

export function usePostById(id: number | null) {
  return useQuery({
    queryKey: [POST_QUERY_KEY, id],
    queryFn: () => postApi.getPostById(id!),
    enabled: id !== null && id !== undefined,
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePostRequest) => postApi.createPost(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [POST_QUERY_KEY] });
    },
  });
}

export function useUpdatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdatePostRequest }) =>
      postApi.updatePost(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [POST_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [POST_QUERY_KEY, variables.id] });
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => postApi.deletePost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [POST_QUERY_KEY] });
    },
  });
}
