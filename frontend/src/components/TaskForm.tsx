import { useState, type FormEvent } from 'react'
import { useCreateTask } from '../hooks'
import type { Priority, User } from '../types'

export default function TaskForm({ users }: { users: User[] }) {
  const create = useCreateTask()
  const [form, setForm] = useState({ title: '', assignee: '', priority: 'medium' as Priority, due_date: '' })
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value })

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    create.mutate(
      { ...form, assignee: form.assignee ? Number(form.assignee) : null, due_date: form.due_date || null },
      { onSuccess: () => setForm({ ...form, title: '' }) },
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap gap-2 rounded-xl bg-white p-4 shadow-sm">
      <input className="input flex-1" required placeholder="New task…" value={form.title} onChange={set('title')} />
      <select className="input w-auto" value={form.assignee} onChange={set('assignee')}>
        <option value="">Unassigned</option>
        {users.map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}
      </select>
      <select className="input w-auto" value={form.priority} onChange={set('priority')}>
        {['low', 'medium', 'high'].map((p) => <option key={p}>{p}</option>)}
      </select>
      <input className="input w-auto" type="date" value={form.due_date} onChange={set('due_date')} />
      <button className="btn" disabled={create.isPending}>Add</button>
    </form>
  )
}
