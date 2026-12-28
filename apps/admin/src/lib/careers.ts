import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { api } from './api'

export type JobStatus = 'draft' | 'published' | 'closed'

export interface AdminJobSummary {
  id: number
  slug: string
  title: string
  department: string
  location: string
  workMode: string
  employmentType: string
  experienceMin: number | null
  experienceMax: number | null
  salary: { min: number | null; max: number | null; period: string } | null
  summary: string
  openingsCount: number
  status: JobStatus
  isOpen: boolean
  closesAt: string | null
  applicantCount?: number
}

export interface AdminJob extends AdminJobSummary {
  description: string
  responsibilities: string[]
  requirements: string[]
  niceToHave: string[]
}

export interface JobPayload {
  title: string
  department: string
  location: string
  work_mode: string
  employment_type: string
  experience_min: number | null
  experience_max: number | null
  salary_min: number | null
  salary_max: number | null
  salary_period: string
  summary: string
  description: string
  responsibilities: string[]
  requirements: string[]
  nice_to_have: string[]
  openings_count: number
  status: JobStatus
  closes_at: string | null
}

export interface Applicant {
  id: number
  reference: string
  status: string
  createdAt: string | null
  job: { id: number; title: string | null; location: string | null }
  name: string
  email: string
  phone: string
  city: string
  experienceYears: number
  noticePeriodDays: number | null
  portfolioUrl: string | null
  coverNote: string | null
  resume: { originalName: string; size: number }
  events: Array<{
    id: number
    type: 'status_changed' | 'note'
    oldStatus: string | null
    newStatus: string | null
    note: string | null
    by: string | null
    createdAt: string | null
  }>
}

interface PageMeta {
  total: number
  page: number
  lastPage: number
}

export const applicantStatuses = [
  'new',
  'reviewing',
  'interview',
  'offer',
  'hired',
  'rejected',
  'withdrawn',
]

/** Mirrors the steps the API allows, so the panel only offers valid ones. */
export const nextStatuses: Record<string, string[]> = {
  new: ['reviewing', 'rejected'],
  reviewing: ['interview', 'rejected'],
  interview: ['offer', 'rejected'],
  offer: ['hired', 'rejected'],
}

export function useAdminJobs(status: string, q: string, page: number) {
  return useQuery({
    queryKey: ['admin', 'careers', 'jobs', status, q, page],
    queryFn: async () =>
      (
        await api.get<{ data: AdminJobSummary[]; meta: PageMeta }>(
          '/admin/careers/jobs',
          { params: { status: status || undefined, q: q || undefined, page } },
        )
      ).data,
    placeholderData: keepPreviousData,
  })
}

export async function fetchAdminJob(id: number): Promise<AdminJob> {
  return (await api.get<{ data: AdminJob }>(`/admin/careers/jobs/${id}`)).data
    .data
}

function useCareersMutation<T, R>(mutationFn: (input: T) => Promise<R>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['admin', 'careers'] }),
  })
}

export function useSaveJob() {
  return useCareersMutation(
    ({ id, data }: { id?: number; data: Partial<JobPayload> }) =>
      id
        ? api.patch(`/admin/careers/jobs/${id}`, data)
        : api.post('/admin/careers/jobs', data),
  )
}

export function useDeleteJob() {
  return useCareersMutation((id: number) =>
    api.delete(`/admin/careers/jobs/${id}`),
  )
}

export function useApplicants(
  jobId: string,
  status: string,
  q: string,
  page: number,
) {
  return useQuery({
    queryKey: ['admin', 'careers', 'applicants', jobId, status, q, page],
    queryFn: async () =>
      (
        await api.get<{
          data: Applicant[]
          meta: PageMeta
          options: {
            jobs: Array<{ id: number; title: string; location: string }>
          }
        }>('/admin/careers/applications', {
          params: {
            job_opening_id: jobId || undefined,
            status: status || undefined,
            q: q || undefined,
            page,
          },
        })
      ).data,
    placeholderData: keepPreviousData,
  })
}

export function useApplicant(id: number | null) {
  return useQuery({
    queryKey: ['admin', 'careers', 'applicant', id],
    queryFn: async () =>
      (await api.get<{ data: Applicant }>(`/admin/careers/applications/${id}`))
        .data.data,
    enabled: id !== null,
  })
}

export function useUpdateApplicantStatus() {
  return useCareersMutation(({ id, status }: { id: number; status: string }) =>
    api.patch(`/admin/careers/applications/${id}`, { status }),
  )
}

export function useAddApplicantNote() {
  return useCareersMutation(({ id, note }: { id: number; note: string }) =>
    api.post(`/admin/careers/applications/${id}/notes`, { note }),
  )
}

export function useEraseApplicant() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/admin/careers/applications/${id}`),
    // Refresh the lists only: the open application no longer exists.
    onSuccess: () => {
      for (const key of ['applicants', 'jobs'])
        void queryClient.invalidateQueries({
          queryKey: ['admin', 'careers', key],
        })
    },
  })
}

export async function downloadResume(applicant: Applicant): Promise<void> {
  const response = await api.get<Blob>(
    `/admin/careers/applications/${applicant.id}/resume`,
    { responseType: 'blob', timeout: 60000 },
  )
  const url = URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.download = applicant.resume.originalName
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
