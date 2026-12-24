import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'
import type { z } from 'zod'
import { api, getApiErrorStatus } from './api'
import {
  communityCommentSchema,
  communityHelpfulSchema,
  communityPostPageSchema,
  communityPostSchema,
  type CommunityComment,
  type CommunityGroupId,
  type CommunityPost,
  type CommunityPostPage,
  type CommunitySearch,
} from '../data/schemas'

/**
 * Sample data for local design work only. `import.meta.env.DEV` is a build-time
 * constant, so the import below is removed from production bundles.
 */
export const communitySamplesOn =
  import.meta.env.DEV && import.meta.env.VITE_COMMUNITY_MOCK === 'true'

function samples() {
  return import('../data/communitySamples.dev')
}

export interface CommunityFeedFilters extends CommunitySearch {
  group?: CommunityGroupId
}

const postsKey = ['community', 'posts'] as const
export const communityPostKeys = {
  lists: () => [...postsKey, 'list'] as const,
  list: (filters: CommunityFeedFilters) =>
    [...postsKey, 'list', filters] as const,
  detail: (id: number) => [...postsKey, 'detail', id] as const,
  comments: (id: number) => [...postsKey, 'comments', id] as const,
}

async function getParsed<T>(
  schema: z.ZodType<T>,
  url: string,
  params?: object,
): Promise<T> {
  const response = await api.get<unknown>(url, { params })
  return schema.parse(response.data)
}

function unwrap(value: unknown): unknown {
  return (value as { data?: unknown } | null)?.data
}

/** A 4xx answer will not change on a second try. */
function retry(count: number, error: unknown): boolean {
  const status = getApiErrorStatus(error)
  return count < 1 && (status === undefined || status >= 500)
}

export function useCommunityPosts(filters: CommunityFeedFilters) {
  return useQuery({
    queryKey: communityPostKeys.list(filters),
    queryFn: async (): Promise<CommunityPostPage> => {
      if (import.meta.env.DEV && communitySamplesOn) {
        return (await samples()).listSamplePosts(filters)
      }
      return getParsed(communityPostPageSchema, '/community/posts', {
        group: filters.group,
        sort: filters.sort ?? 'new',
        q: filters.q,
        city: filters.city,
        page: filters.page ?? 1,
      })
    },
    retry,
    // Keep the old list on screen while sorting or filtering the same group.
    placeholderData: (previous, previousQuery) => {
      const last = previousQuery?.queryKey[3] as
        | CommunityFeedFilters
        | undefined
      return last && last.group === filters.group ? previous : undefined
    },
  })
}

export function useCommunityPost(id: number) {
  return useQuery({
    queryKey: communityPostKeys.detail(id),
    queryFn: async (): Promise<CommunityPost> => {
      if (import.meta.env.DEV && communitySamplesOn) {
        return (await samples()).getSamplePost(id)
      }
      const response = await api.get<unknown>(`/community/posts/${id}`)
      return communityPostSchema.parse(unwrap(response.data))
    },
    retry,
  })
}

export function useCommunityComments(postId: number, enabled: boolean) {
  return useQuery({
    queryKey: communityPostKeys.comments(postId),
    queryFn: async (): Promise<CommunityComment[]> => {
      if (import.meta.env.DEV && communitySamplesOn) {
        return (await samples()).listSampleComments(postId)
      }
      const response = await api.get<unknown>(
        `/community/posts/${postId}/comments`,
      )
      return communityCommentSchema.array().parse(unwrap(response.data))
    },
    enabled,
    retry,
  })
}

export function useAddCommunityComment(postId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { body: string; parentId?: number }) => {
      if (import.meta.env.DEV && communitySamplesOn) {
        return (await samples()).addSampleComment(postId, payload)
      }
      await api.post(`/community/posts/${postId}/comments`, {
        body: payload.body,
        ...(payload.parentId ? { parent_id: payload.parentId } : {}),
      })
    },
    onSuccess: () => refreshPost(queryClient, postId),
  })
}

export type HelpfulTarget =
  | { type: 'post'; id: number }
  | { type: 'comment'; id: number; postId: number }

/** Marks or unmarks a post or comment as helpful. */
export function useSetHelpful(target: HelpfulTarget) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (helpful: boolean) => {
      if (import.meta.env.DEV && communitySamplesOn) {
        return (await samples()).setSampleHelpful(target, helpful)
      }
      const url =
        target.type === 'post'
          ? `/community/posts/${target.id}/helpful`
          : `/community/comments/${target.id}/helpful`
      const response = helpful ? await api.post(url) : await api.delete(url)
      return communityHelpfulSchema.parse(unwrap(response.data))
    },
    onSuccess: () =>
      refreshPost(
        queryClient,
        target.type === 'post' ? target.id : target.postId,
      ),
  })
}

function refreshPost(queryClient: QueryClient, postId: number) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: communityPostKeys.lists() }),
    queryClient.invalidateQueries({
      queryKey: communityPostKeys.detail(postId),
    }),
    queryClient.invalidateQueries({
      queryKey: communityPostKeys.comments(postId),
    }),
  ])
}
