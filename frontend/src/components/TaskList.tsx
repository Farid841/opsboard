import { useDeleteTask, useUpdateTask } from '../hooks'
import { STATUS_LABELS, type Status, type Task } from '../types'

const PRIORITY = { low: '', medium: '!', high: '!!' }
const NEXT: Record<Status, Status> = { todo: 'in_progress', in_progress: 'done', done: 'todo' }

function formatDue(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export default function TaskList({ tasks, canManage }: { tasks: Task[]; canManage: boolean }) {
  const update = useUpdateTask()
  const remove = useDeleteTask()

  if (!tasks.length) {
    return <p className="py-16 text-center text-[15px] text-muted">No tasks here. Add one above or pick another list.</p>
  }

  const sorted = tasks.toSorted((a, b) => Number(a.status === 'done') - Number(b.status === 'done'))

  return (
    <ul className="divide-y divide-hairline">
      {sorted.map((t) => (
        <li key={t.id} className="row group flex items-center gap-4 py-3">
          <input
            type="checkbox"
            className="check shrink-0"
            checked={t.status === 'done'}
            onChange={(e) => update.mutate({ id: t.id, status: e.target.checked ? 'done' : 'todo' })}
            aria-label={`Mark "${t.title}" as done`}
          />
          <div className="min-w-0 flex-1">
            <p className={`truncate text-[15px] ${t.status === 'done' ? 'text-muted line-through' : ''}`}>
              {PRIORITY[t.priority] && <span className="mr-1.5 font-semibold text-orange">{PRIORITY[t.priority]}</span>}
              {t.title}
            </p>
            <p className="text-[13px] text-muted">
              {t.assignee_detail?.username ?? 'Unassigned'}
              {t.due_date && (
                <span className={t.is_overdue ? 'text-red' : ''}>, due {formatDue(t.due_date)}</span>
              )}
            </p>
          </div>
          <button
            onClick={() => update.mutate({ id: t.id, status: NEXT[t.status] })}
            className="rounded-full bg-fill px-3 py-1 text-[13px] font-medium hover:bg-hairline"
            title="Move to next status"
          >
            {STATUS_LABELS[t.status]}
          </button>
          {canManage && (
            <button
              onClick={() => remove.mutate(t.id)}
              className="text-[13px] text-red opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
            >
              Delete
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
