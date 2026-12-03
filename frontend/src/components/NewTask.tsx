import { useState, type FormEvent } from 'react'
import { useCreateTask } from '../hooks'
import type { Priority, User } from '../types'

const EMPTY = { title: '', assignee: '', priority: 'medium' as Priority, due_date: '' }

export default function NewTask({ users }: { users: User[] }) {
  const create = useCreateTask()
  const [form, setForm] = useState(EMPTY)
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value })

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    create.mutate(
      { ...form, assignee: form.assignee ? Number(form.assignee) : null, due_date: form.due_date || null },
      { onSuccess: () => setForm(EMPTY) },
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
      <input className="field min-w-48 flex-1" required placeholder="New task" value={form.title} onChange={set('title')} />
      <select className="field w-auto" value={form.assignee} onChange={set('assignee')} aria-label="Assignee">
        <option value="">Unassigned</option>
        {users.map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}
      </select>
      <select className="field w-auto" value={form.priority} onChange={set('priority')} aria-label="Priority">
        <option value="low">Low priority</option>
        <option value="medium">Medium priority</option>
        <option value="high">High priority</option>
      </select>
      <input className="field w-auto" type="date" value={form.due_date} onChange={set('due_date')} aria-label="Due date" />
      <button className="btn" disabled={create.isPending || !form.title}>Add task</button>
    </form>
  )
}
