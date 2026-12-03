export type Status = 'todo' | 'in_progress' | 'done'
export type Priority = 'low' | 'medium' | 'high'

export interface User {
  id: number
  username: string
  first_name: string
  last_name: string
  role: 'manager' | 'staff'
}

export interface Task {
  id: number
  title: string
  description: string
  status: Status
  priority: Priority
  assignee: number | null
  assignee_detail: User | null
  due_date: string | null
  is_overdue: boolean
}

export interface Stats {
  total: number
  done: number
  overdue: number
  by_status: Partial<Record<Status, number>>
  by_assignee: { assignee__username: string; open: number; done: number }[]
}

export interface Page<T> {
  count: number
  results: T[]
}

export const STATUS_LABELS: Record<Status, string> = { todo: 'To do', in_progress: 'In progress', done: 'Done' }
