import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { api } from './api'
import type {
  AnswersOverview,
  AnswersQuery,
  BusinessDetail,
  BusinessListMeta,
  BusinessQuery,
  BusinessSummary,
  DemoProgressData,
  DemoProject,
  EffortMode,
  EffortQuiz,
  EffortRecommendation,
  IdeaQuery,
  IdeaSectionDetail,
  IdeaSectionSummary,
  ListMeta,
  OperationsPlaybook,
  Package,
  PlanBuilderData,
  ProductDetail,
  ProductQuery,
  ProductSummary,
  RoadmapPhase,
  RoadmapProgressData,
  SupportChannel,
  SupportRequestPayload,
  SupportRequestResponse,
} from './types'

type DataEnvelope<T> = { data: T }
type ListEnvelope<T, M> = { data: T[]; meta: M }

async function getData<T>(url: string, params?: object): Promise<T> {
  const response = await api.get<DataEnvelope<T>>(url, { params })
  return response.data.data
}

async function getList<T, M = ListMeta>(
  url: string,
  params?: object,
): Promise<{ items: T[]; meta: M }> {
  const response = await api.get<ListEnvelope<T, M>>(url, { params })
  return { items: response.data.data, meta: response.data.meta }
}

export const queryKeys = {
  ideas: (params?: IdeaQuery) => ['ideas', params ?? {}] as const,
  idea: (sectionId: string) => ['ideas', 'detail', sectionId] as const,
  products: (params?: ProductQuery) => ['products', params ?? {}] as const,
  product: (productId: string) => ['products', 'detail', productId] as const,
  businesses: (params?: BusinessQuery) => ['businesses', params ?? {}] as const,
  business: (businessId: string) => ['businesses', 'detail', businessId] as const,
  packages: () => ['packages'] as const,
  effortModes: () => ['effort-modes'] as const,
  planBuilder: () => ['plan-builder'] as const,
  recommend: (quiz: EffortQuiz) => ['packages', 'recommend', quiz] as const,
  operations: () => ['how-we-work'] as const,
  roadmap: () => ['roadmap'] as const,
  demo: () => ['demo'] as const,
  answers: (params?: AnswersQuery) => ['answers', params ?? {}] as const,
  supportChannels: () => ['support-channels'] as const,
}

export function useIdeas(params: IdeaQuery = {}) {
  return useQuery({
    queryKey: queryKeys.ideas(params),
    queryFn: () => getList<IdeaSectionSummary>( '/ideas', params),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  })
}

export function useIdea(sectionId: string) {
  return useQuery({
    queryKey: queryKeys.idea(sectionId),
    queryFn: () => getData<IdeaSectionDetail>(`/ideas/${encodeURIComponent(sectionId)}`),
    enabled: Boolean(sectionId),
    staleTime: 10 * 60 * 1000,
  })
}

export function useProducts(params: ProductQuery = {}) {
  return useQuery({
    queryKey: queryKeys.products(params),
    queryFn: () => getList<ProductSummary>('/products', params),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  })
}

export function useProduct(productId: string) {
  return useQuery({
    queryKey: queryKeys.product(productId),
    queryFn: () => getData<ProductDetail>(`/products/${encodeURIComponent(productId)}`),
    enabled: Boolean(productId),
    staleTime: 10 * 60 * 1000,
    retry: false,
  })
}

export function useBusinesses(params: BusinessQuery = {}) {
  return useQuery({
    queryKey: queryKeys.businesses(params),
    queryFn: () => getList<BusinessSummary, BusinessListMeta>('/businesses', params),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  })
}

export function useBusiness(businessId: string) {
  return useQuery({
    queryKey: queryKeys.business(businessId),
    queryFn: () => getData<BusinessDetail>(`/businesses/${encodeURIComponent(businessId)}`),
    enabled: Boolean(businessId),
    staleTime: 10 * 60 * 1000,
    retry: false,
  })
}

export function usePackages() {
  return useQuery({
    queryKey: queryKeys.packages(),
    queryFn: () => getData<Package[]>('/packages'),
    staleTime: 10 * 60 * 1000,
  })
}

export function useEffortModes() {
  return useQuery({
    queryKey: queryKeys.effortModes(),
    queryFn: () => getData<EffortMode[]>('/packages/effort-modes'),
    staleTime: 10 * 60 * 1000,
  })
}

export function usePlanBuilder() {
  return useQuery({
    queryKey: queryKeys.planBuilder(),
    queryFn: () => getData<PlanBuilderData>('/packages/plan-builder'),
    staleTime: 10 * 60 * 1000,
  })
}

export function useRecommendEffort(quiz: EffortQuiz) {
  return useQuery({
    queryKey: queryKeys.recommend(quiz),
    queryFn: async () => {
      const response = await api.post<DataEnvelope<EffortRecommendation>>(
        '/packages/recommend',
        quiz,
      )
      return response.data.data
    },
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  })
}

export function useOperationsPlaybook() {
  return useQuery({
    queryKey: queryKeys.operations(),
    queryFn: () => getData<OperationsPlaybook>('/how-we-work'),
    staleTime: 10 * 60 * 1000,
  })
}

export function useRoadmapPhases() {
  return useQuery({
    queryKey: queryKeys.roadmap(),
    queryFn: async () => {
      const response = await api.get<DataEnvelope<RoadmapPhase[]>>('/roadmap')
      return response.data.data
    },
    staleTime: 10 * 60 * 1000,
  })
}

export function useDemoProject() {
  return useQuery({
    queryKey: queryKeys.demo(),
    queryFn: () => getData<DemoProject>('/demo'),
    staleTime: 10 * 60 * 1000,
  })
}

export function useAnswers(params: AnswersQuery = {}) {
  return useQuery({
    queryKey: queryKeys.answers(params),
    queryFn: () => getData<AnswersOverview>('/answers', params),
    staleTime: 5 * 60 * 1000,
  })
}

export function useSupportChannels() {
  return useQuery({
    queryKey: queryKeys.supportChannels(),
    queryFn: () => getData<SupportChannel[]>('/support/channels'),
    staleTime: 10 * 60 * 1000,
  })
}

export function useRoadmapProgress(enabled: boolean) {
  return useQuery({
    queryKey: ['roadmap', 'progress'] as const,
    queryFn: () => getData<RoadmapProgressData>('/roadmap/progress'),
    enabled,
    staleTime: 0,
  })
}

export function useSaveRoadmapProgress() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (done: string[]) => {
      const response = await api.put<DataEnvelope<RoadmapProgressData>>(
        '/roadmap/progress',
        { done },
      )
      return response.data.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['roadmap', 'progress'], data)
    },
  })
}

export function useDemoProgress(enabled: boolean) {
  return useQuery({
    queryKey: ['demo', 'progress'] as const,
    queryFn: () => getData<DemoProgressData>('/demo/progress'),
    enabled,
    staleTime: 0,
  })
}

export function useSaveDemoProgress() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: DemoProgressData) => {
      const response = await api.put<DataEnvelope<DemoProgressData>>(
        '/demo/progress',
        payload,
      )
      return response.data.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['demo', 'progress'], data)
    },
  })
}

export function useSubmitSupportRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: SupportRequestPayload) => {
      const response = await api.post<SupportRequestResponse>('/support/requests', payload)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['support-requests'] })
    },
  })
}
