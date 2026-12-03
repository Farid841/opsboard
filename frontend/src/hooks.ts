import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './api'
import type { Page, Stats, Task, User } from './types'

export type Filters = Record<string, string>

const clean = (f: Filters) => Object.fromEntries(Object.entries(f).filter(([, v]) => v))

export const useMe = () =>
  useQuery({ queryKey: ['me'], queryFn: async () => (await api.get<User>('/me/')).data, retry: false })

export const useUsers = (enabled: boolean) =>
  useQuery({ queryKey: ['users'], queryFn: async () => (await api.get<User[]>('/users/')).data, enabled })

export const useTasks = (filters: Filters) =>
  useQuery({
    queryKey: ['tasks', filters],
    queryFn: async () => (await api.get<Page<Task>>('/tasks/', { params: clean(filters) })).data,
  })

export const useStats = (filters: Filters) =>
  useQuery({
    queryKey: ['stats', filters],
    queryFn: async () => (await api.get<Stats>('/tasks/stats/', { params: clean(filters) })).data,
  })

function useTaskMutation<T>(fn: (arg: T) => Promise<unknown>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
      qc.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

export const useUpdateTask = () =>
  useTaskMutation(({ id, ...data }: Partial<Task> & { id: number }) => api.patch(`/tasks/${id}/`, data))

export const useCreateTask = () => useTaskMutation((data: Partial<Task>) => api.post('/tasks/', data))

export const useDeleteTask = () => useTaskMutation((id: number) => api.delete(`/tasks/${id}/`))
