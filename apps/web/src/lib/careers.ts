import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { CareersSearch, JobApplicationInput } from '../data/schemas'
import { api, getApiErrorStatus } from './api'

export interface JobSummary {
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
  isOpen: boolean
  isClosed: boolean
  publishedAt: string | null
  closesAt: string | null
}

export interface JobDetail extends JobSummary {
  description: string
  responsibilities: string[]
  requirements: string[]
  niceToHave: string[]
}

export interface MyJobApplication {
  id: number
  reference: string
  status: string
  createdAt: string | null
  job: { slug: string | null; title: string | null; location: string | null }
}

interface JobListResponse {
  data: JobSummary[]
  meta: { total: number; page: number; lastPage: number }
  options: { departments: string[]; locations: string[] }
}

export const workModeLabels: Record<string, string> = {
  onsite: 'On-site',
  hybrid: 'Hybrid',
  remote: 'Remote',
}

export const employmentTypeLabels: Record<string, string> = {
  full_time: 'Full-time',
  part_time: 'Part-time',
  contract: 'Contract',
  internship: 'Internship',
}

export const applicationStatusLabels: Record<string, string> = {
  new: 'Received',
  reviewing: 'In review',
  interview: 'Interview',
  offer: 'Offer',
  hired: 'Hired',
  rejected: 'Not selected',
  withdrawn: 'Withdrawn',
}

export function canWithdraw(status: string): boolean {
  return !['hired', 'rejected', 'withdrawn'].includes(status)
}

export function experienceLabel(job: JobSummary): string {
  const { experienceMin: min, experienceMax: max } = job
  if (min === null && max === null) return ''
  if (min !== null && max !== null) {
    if (min === max) return min === 0 ? 'No experience needed' : `${min} years`
    return `${min}–${max} years`
  }
  if (min !== null) return min === 0 ? 'No experience needed' : `${min}+ years`
  return `Up to ${max} years`
}

export function salaryLabel(job: JobSummary): string {
  if (!job.salary) return ''
  const { min, max, period } = job.salary
  const rupees = (value: number) => `₹${value.toLocaleString('en-IN')}`
  const amount =
    min !== null && max !== null
      ? min === max
        ? rupees(min)
        : `${rupees(min)} – ${rupees(max)}`
      : min !== null
        ? `From ${rupees(min)}`
        : `Up to ${rupees(max ?? 0)}`
  return `${amount} a ${period}`
}

export function formatJobDate(value: string | null): string {
  if (!value) return ''
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function useJobs(search: CareersSearch) {
  const params = {
    q: search.q?.trim() || undefined,
    department: search.department,
    location: search.location,
    work_mode: search.mode,
    employment_type: search.type,
    page: search.page,
  }
  return useQuery({
    queryKey: ['careers', 'jobs', params],
    queryFn: async () =>
      (await api.get<JobListResponse>('/careers/jobs', { params })).data,
    placeholderData: keepPreviousData,
  })
}

export function useJob(slug: string) {
  return useQuery({
    queryKey: ['careers', 'job', slug],
    queryFn: async () =>
      (
        await api.get<{ data: JobDetail }>(
          `/careers/jobs/${encodeURIComponent(slug)}`,
        )
      ).data.data,
    retry: (count, error) => getApiErrorStatus(error) !== 404 && count < 2,
  })
}

export function useApplyForJob(slug: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      values,
      website,
    }: {
      values: JobApplicationInput
      website: string
    }) => {
      const form = new FormData()
      for (const [key, value] of Object.entries(values)) {
        if (key === 'consent') form.append(key, '1')
        else if (value instanceof File) form.append(key, value)
        else if (value !== '') form.append(key, String(value))
      }
      if (website) form.append('website', website)
      const response = await api.post<{ data: MyJobApplication }>(
        `/careers/jobs/${encodeURIComponent(slug)}/applications`,
        form,
        // A resume can take a while on a slow mobile connection.
        { timeout: 90000 },
      )
      return response.data.data
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['careers', 'mine'] }),
  })
}

export function useMyJobApplications(enabled: boolean) {
  return useQuery({
    queryKey: ['careers', 'mine'],
    queryFn: async () =>
      (
        await api.get<{ data: MyJobApplication[] }>(
          '/careers/applications/mine',
          { params: { per_page: 50 } },
        )
      ).data.data,
    enabled,
  })
}

export function useWithdrawApplication() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (reference: string) =>
      api.post(
        `/careers/applications/${encodeURIComponent(reference)}/withdraw`,
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['careers', 'mine'] }),
  })
}
